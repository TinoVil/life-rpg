-- Life RPG: one player. The phone keeps the game; the database keeps a copy (saves), the quest plan,
-- the Health numbers from the Apple Shortcut, the phone's push subscription and what the reminder sender sent.
-- Data contract: see ../../CONTRACT.md. Sign-ups are off: only invited logins exist.
-- Every table: a row is only readable and writable by its own login (row level security).

create table if not exists public.saves (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.plan (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.health (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  day date not null,
  steps int,
  sleep_min int,
  workout_min int,
  mindful_min int,
  at timestamptz not null default now(),
  primary key (user_id, day)
);

-- the key the Apple Shortcut sends (only its sha256 is kept); reached only through the functions below
create table if not exists public.shortcut_keys (
  user_id uuid primary key references auth.users(id) on delete cascade,
  key_hash text not null unique check (key_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now()
);

create table if not exists public.push_subs (
  endpoint text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  p256dh text not null,
  auth text not null,
  ua text,
  created_at timestamptz not null default now()
);

-- what the reminder sender already sent (no client access)
create table if not exists public.sent (
  key text primary key,
  at timestamptz not null default now()
);

-- saves and plan: the phone sets updated_at to the time of its change, and the newer change wins.
-- An older copy (a phone that was offline) never overwrites a newer one; a clock far ahead is cut back.
create or replace function public.keep_newer() returns trigger
language plpgsql set search_path = public as $$
begin
  new.updated_at := least(coalesce(new.updated_at, now()), now() + interval '5 minutes');
  if tg_op = 'UPDATE' then
    new.user_id := old.user_id;
    if new.updated_at < old.updated_at then
      return null;   -- skip this row: the stored one is newer
    end if;
  end if;
  return new;
end $$;
drop trigger if exists saves_newer on public.saves;
create trigger saves_newer before insert or update on public.saves
  for each row execute function public.keep_newer();
drop trigger if exists plan_newer on public.plan;
create trigger plan_newer before insert or update on public.plan
  for each row execute function public.keep_newer();

alter table public.saves enable row level security;
alter table public.plan enable row level security;
alter table public.health enable row level security;
alter table public.shortcut_keys enable row level security;
alter table public.push_subs enable row level security;
alter table public.sent enable row level security;

drop policy if exists saves_own on public.saves;
create policy saves_own on public.saves for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists plan_own on public.plan;
create policy plan_own on public.plan for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
-- health: the phone only reads; the Shortcut writes through post_health
drop policy if exists health_read on public.health;
create policy health_read on public.health for select to authenticated
  using (user_id = auth.uid());
drop policy if exists subs_own on public.push_subs;
create policy subs_own on public.push_subs for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
-- shortcut_keys and sent: no policies, so no client can read or write them

revoke all on public.saves, public.plan, public.health, public.shortcut_keys, public.push_subs, public.sent from anon;
revoke all on public.shortcut_keys, public.sent from authenticated;

-- the signed-in phone stores the hash of a new Shortcut key (the key itself stays on the phone and in the Shortcut)
create or replace function public.set_shortcut_key(key_hash text) returns text
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in' using errcode = '42501'; end if;
  if key_hash is null or key_hash !~ '^[0-9a-f]{64}$' then raise exception 'bad key hash' using errcode = '22023'; end if;
  insert into public.shortcut_keys (user_id, key_hash) values (auth.uid(), set_shortcut_key.key_hash)
    on conflict on constraint shortcut_keys_pkey do update set key_hash = excluded.key_hash, created_at = now();
  return 'ok';
end $$;
revoke all on function public.set_shortcut_key(text) from public, anon;
grant execute on function public.set_shortcut_key(text) to authenticated;

-- the Apple Shortcut (no login, anon key) sends the day's Health numbers with its key.
-- A number left out (null) keeps the one stored before. Only the last 7 days and tomorrow.
create or replace function public.post_health(key text, day date, steps int default null, sleep_min int default null,
  workout_min int default null, mindful_min int default null) returns text
language plpgsql security definer set search_path = public as $$
declare uid uuid;
begin
  if key is null or length(key) < 16 then raise exception 'unknown key' using errcode = 'P0001'; end if;
  select k.user_id into uid from public.shortcut_keys k
    where k.key_hash = encode(sha256(convert_to(key, 'UTF8')), 'hex');
  if uid is null then raise exception 'unknown key' using errcode = 'P0001'; end if;
  if day is null or day < (now() at time zone 'Africa/Johannesburg')::date - 7
     or day > (now() at time zone 'Africa/Johannesburg')::date + 1 then
    raise exception 'day out of range' using errcode = '22023';
  end if;
  if (steps is not null and (steps < 0 or steps > 200000))
     or (sleep_min is not null and (sleep_min < 0 or sleep_min > 1440))
     or (workout_min is not null and (workout_min < 0 or workout_min > 1440))
     or (mindful_min is not null and (mindful_min < 0 or mindful_min > 1440)) then
    raise exception 'number out of range' using errcode = '22023';
  end if;
  -- the parameters have the same names as the columns: name them through the function, and the conflict by its constraint
  insert into public.health as h (user_id, day, steps, sleep_min, workout_min, mindful_min, at)
    values (uid, post_health.day, post_health.steps, post_health.sleep_min, post_health.workout_min, post_health.mindful_min, now())
    on conflict on constraint health_pkey do update set
      steps = coalesce(excluded.steps, h.steps),
      sleep_min = coalesce(excluded.sleep_min, h.sleep_min),
      workout_min = coalesce(excluded.workout_min, h.workout_min),
      mindful_min = coalesce(excluded.mindful_min, h.mindful_min),
      at = now();
  return 'ok';
end $$;
revoke all on function public.post_health(text, date, int, int, int, int) from public;
grant execute on function public.post_health(text, date, int, int, int, int) to anon, authenticated;

-- the daily wake-up check calls this (anon is allowed; it reads no data)
create or replace function public.ping() returns timestamptz
language sql stable as $$ select now() $$;
grant execute on function public.ping() to anon, authenticated;

-- the reminder timer (pg_cron + pg_net) is set up by `node tools/sb.cjs cron`, so its secret never lands in a file
create extension if not exists pg_cron;
create extension if not exists pg_net;
