-- Life RPG, job 113 tweaks (23 Dec), after System Audit's look-over: the online save must not be overwritten by a stale copy.
-- The app (js/store.js) now only uploads over the online save it last saw. These rules also protect it against copies of the
-- app that still run older code (a copy in Safari, a phone that has not updated yet). Safe to run again.

-- 1. A save that would set the hunter back is skipped, exactly like an older one (the caller gets "200, nothing"):
--    a lower level (the level never goes down in the game), or a younger hunter (a new Awakening on a new install).
--    To start a game again on purpose, delete the stored save first (service key), then the new one goes in.
create or replace function public.keep_progress() returns trigger
language plpgsql set search_path = public as $$
declare ol int; nl int;
begin
  if tg_op = 'UPDATE' then
    ol := case when (old.data->>'level') ~ '^[0-9]{1,6}$' then (old.data->>'level')::int end;
    nl := case when (new.data->>'level') ~ '^[0-9]{1,6}$' then (new.data->>'level')::int end;
    if ol is not null and nl is not null and nl < ol then
      return null;
    end if;
    if (old.data->>'created') ~ '^\d{4}-\d{2}-\d{2}$' and (new.data->>'created') ~ '^\d{4}-\d{2}-\d{2}$'
       and (new.data->>'created') > (old.data->>'created') then
      return null;
    end if;
  end if;
  return new;
end $$;
-- triggers of one kind run in name order: saves_newer (older stamp skipped) first, then saves_progress
drop trigger if exists saves_progress on public.saves;
create trigger saves_progress before update on public.saves
  for each row execute function public.keep_progress();

-- 2. A copy of the replaced save, at most one every 2 hours, kept 14 days: if a stale copy of the same level still
--    overwrote the game, Night Shift can put it back (service key). No client can read or write this table.
create table if not exists public.saves_history (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null,
  kept_at timestamptz not null default now()
);
create index if not exists saves_history_user on public.saves_history (user_id, kept_at desc);
alter table public.saves_history enable row level security;
revoke all on public.saves_history from anon, authenticated;

create or replace function public.keep_history() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.saves_history h where h.user_id = old.user_id and h.kept_at > now() - interval '2 hours') then
    insert into public.saves_history (user_id, data, updated_at) values (old.user_id, old.data, old.updated_at);
  end if;
  delete from public.saves_history h where h.user_id = old.user_id and h.kept_at < now() - interval '14 days';
  return null;
end $$;
revoke all on function public.keep_history() from public, anon, authenticated;
-- an AFTER trigger only runs when the row really changed (a skipped save never reaches it)
drop trigger if exists saves_history on public.saves;
create trigger saves_history after update on public.saves
  for each row execute function public.keep_history();

-- 3. Health: steps only go up within a day (System Audit: a later run with fewer steps lowered the number).
--    Sleep and the others: a new number replaces the old one; a number left out (null) keeps it.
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
  -- the parameters have the same names as the columns: name them through the function, and the conflict by its constraint.
  -- greatest() skips a null, so a post without steps keeps the stored number.
  insert into public.health as h (user_id, day, steps, sleep_min, workout_min, mindful_min, at)
    values (uid, post_health.day, post_health.steps, post_health.sleep_min, post_health.workout_min, post_health.mindful_min, now())
    on conflict on constraint health_pkey do update set
      steps = greatest(excluded.steps, h.steps),
      sleep_min = coalesce(excluded.sleep_min, h.sleep_min),
      workout_min = coalesce(excluded.workout_min, h.workout_min),
      mindful_min = coalesce(excluded.mindful_min, h.mindful_min),
      at = now();
  return 'ok';
end $$;
revoke all on function public.post_health(text, date, int, int, int, int) from public;
grant execute on function public.post_health(text, date, int, int, int, int) to anon, authenticated;
