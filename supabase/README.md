# Life RPG server side (Supabase project `life-rpg`, organization "Tino", Free plan)

## What is where
| Path | What |
|---|---|
| `migrations/0001_liferpg.sql` | tables `saves`, `plan`, `health`, `shortcut_keys`, `push_subs`, `sent`; row level security (own rows only); newer save wins; RPCs `post_health`, `set_shortcut_key`, `ping` |
| `migrations/0002_save_safety.sql` | (job 113 tweaks, run 23 Dec) a save with a lower level or a younger hunter is skipped; `saves_history` keeps the replaced save (one copy per 2 hours, 14 days, service key only); Health steps only go up within a day. Safe to run again |
| `functions/remind/index.ts` | every 5 minutes (timer): works out the due reminders from each save and sends each once |
| `functions/remind/due.ts` | the reminder rules, no imports (checked in Node by `tools/test-pretend.cjs`) |
| `functions/_shared/push.ts` | Web Push with `npm:web-push`; removes dead phones (404/410) |
| `../.github/workflows/wake.yml` | daily ping so the free project never sleeps (needs two repository variables) |
| `../docs/health-shortcut.md` | the Apple Shortcut that sends the Health numbers |
| `../CONTRACT.md` | the data contract |

## Keys (names only; values in `../.env.local`, which git leaves out)
`SUPABASE_ACCESS_TOKEN`, `SUPABASE_REF`, `SUPABASE_DB_PASSWORD`, `SUPABASE_URL`, `SUPABASE_ANON_KEY` (public), `SUPABASE_SERVICE_KEY`, `VAPID_PUBLIC_KEY` (public), `VAPID_PRIVATE_KEY`, `CRON_SECRET`.
Function secrets in Supabase: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `CRON_SECRET` (Supabase adds `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` itself). The timer job `lrpg-remind` holds `CRON_SECRET` inside the database, not in any file.

## Morning checklist (with Tino there; from the app folder)
1. Check `.gitignore` has `.env.local`.
2. Access token: the 30-day token made for BETHAL on 18 Dec (in `BETHAL\.env.local`, approved for this job) works for the whole organization. Copy the line `SUPABASE_ACCESS_TOKEN=...` into `app\.env.local`, or set `LRPG_SB_TOKEN` for the session.
3. `node tools/sb.cjs orgs`, then `node tools/sb.cjs create <id of "Tino">`. The Free plan allows 2 active projects: `bethal` and `life-rpg`. Wait until `node tools/sb.cjs status` says `ACTIVE_HEALTHY` (a few minutes).
4. `node tools/sb.cjs keys`: put the printed URL and anon key in `js/config.js`.
5. `node tools/sb.cjs sql supabase/migrations/0001_liferpg.sql`
6. `node tools/sb.cjs auth-setup` (sign-ups off; site and links point at https://tinovil.github.io/life-rpg/)
7. `node tools/sb.cjs vapid` (put the public key in `js/config.js`), `node tools/sb.cjs secrets`, `node tools/sb.cjs deploy`
8. `node tools/test-db.cjs`: one temporary login, removed afterwards and counted. Before Tino's login exists. Later only with `--real-login-ok`
   (it still writes only to the temporary login). With the timer on (step 9), a run that falls on the timer's minute can fail "marked nothing as sent"; the key is removed afterwards.
9. `node tools/sb.cjs cron`, then after 5 minutes check the timer's answers (the command prints how).
10. `node tools/make-link.cjs <Tino's email>`: makes his login and prints a one-time link. On the iPhone, open Life RPG from the home screen and paste the link in the sign-in box. The email stays in Supabase, not in the office.
11. `node tools/seed-plan.cjs "..\plan.json" <Tino's email>` (the plan file next to this app folder, never inside it): prints only counts.
12. GitHub repository variables for the wake-up: `gh variable set SUPABASE_URL --body "https://<ref>.supabase.co"` and `gh variable set SUPABASE_ANON_KEY --body "<anon key>"`, then run the workflow once (`gh workflow run wake.yml`).
13. Tino makes the Shortcut: `docs/health-shortcut.md`.

## Tests
- `node tools/test-pretend.cjs`: the pretend server (what `js/store.js` calls) and the reminder rules, in memory.
- `node tools/test-db.cjs [--real-login-ok]`: the real database and the deployed function (step 8), including the rules of 0002.
