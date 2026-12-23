# Life RPG data contract

One player (Tino). Dates are `YYYY-MM-DD` and times `HH:MM` in South African time (Africa/Johannesburg, UTC+2, no daylight saving). A **day** starts at 00:00 SA time. This repo is **public**: no personal details in any file here. The real quest plan lives in the database (and in `..\plan.json`, outside this repo).

## Files
| File | What | Owner tonight |
|---|---|---|
| `index.html` | the page: tabs, view, overlays, Awakening host; importmap to `vendor/` | app |
| `css/look.css` | copied from the mockup (`tools/extract-mockup.cjs`) | app |
| `css/app.css` | full-screen phone layout over the mockup look | app |
| `js/rules.js` | pure game rules, no DOM: browser global `Rules`, Node `require` | app |
| `js/store.js` | saving on the phone, outbox, sync, sign-in, Health pull, push | app |
| `js/ui.js` | screens and actions (from the mockup), uses `Rules`, `Store`, `Hero` | app |
| `js/ui.js` (top) | `ITEMS` catalog (ids as in the mockup); it stayed in ui.js, there is no items.js | app |
| `js/rules.js` | game rules without a screen (days, ranks, rollover, penalty, chests); tested by `tools/test-rules.cjs` | app |
| `js/store.js` | saving on the phone, sign-in, sync with the online store, Health, push | app |
| `tools/test-app.cjs` | the whole app in a hidden window against `tools/pretend-server.cjs` | app |
| `js/fit-pass.js` | written by `tools/fitcheck.cjs`: `window.FIT_PASS = { id: true, ... }` | 3D |
| `js/hunter.js` | the 3D hunter (module), `window.Hero` | 3D |
| `js/garments.js` | skinned garments built from the hunter's own meshes (module) | 3D |
| `assets/hunter.vrm` | VRoid AvatarSample_C (licence in the file: Everyone, commercial Allow) | 3D |
| `vendor/` | three 0.170.0, GLTFLoader, BufferGeometryUtils, three-vrm 3.7.0 | - |
| `sw.js`, `manifest.webmanifest`, `icons/` | home-screen app, offline, notifications | app |
| `supabase/` | migration, function `remind`, shared push | server |
| `tools/` | tests and helpers, all `.cjs` | each |

## `window.Hero` (js/hunter.js), used by js/ui.js
- `attach(stageEl, headEl)`: put the full-body canvas in `#hero-stage` (Inventory) and the headshot canvas in `#hero-head` (Status). Either may be null.
- `wear(equip, look)`: `equip` is `{head, chest, hands, legs, feet, back, main, off, neck, ring}` of item ids or null; `look` 0..2 hair style.
- `flash(slot)`: the equip effect on that slot.
- `pickVRM()`: let the player load his own `.vrm`.
- `fitCheck(opts)`: test hook for `tools/fitcheck.cjs` and the Settings test screen (3D decides the details; it must be able to set a pose, an angle and a set of items, and render id-coloured masks).
- When ready it calls `window.heroReady()` if it exists.
- Items not in `window.FIT_PASS` are never shown on the model and never dropped from chests (rule from Tino: every item is fit-checked before release). Starter items `shirt`, `cargo`, `runners` are the model's own clothes.

## Game state `S` (saved on the phone, synced to `saves.data`)
As in the mockup's `initState()`, plus:
- `v`: 1 · `day`: the day `S` is about · `created`: first day (Awakening)
- `log`: `{ 'YYYY-MM-DD': { min: bool, full: bool, exp: n, penalty: bool } }` (last 120 days)
- `proof`: `{ start: {steps, sleep, push, social}, days: { 'YYYY-MM-DD': {steps, sleep, social} } }`
- `quests[i]`: today's quests, made by `Rules.today(plan, S, day)`; each has `def` (plan id) and today's progress (`val`, `done`, `left`, `typed`, `clean`).
- `routines[i]`: `{ id, cover, days:[0..6], time, stat, done, due }` (real names are NOT here)
- `remind`: `{ dq: true, dqAt: '07:00', eve: true, eveAt: '20:00', routines: true }`
- Not saved: `tab, eqSlot, eqItem, hb, pinOpen` and running timers.

## On the phone only (never synced, never in this repo)
`localStorage['lrpg.private']` (with `?ns=x`: `lrpg.x.private`; demo: `lrpg.demo.private`): `{ pinHash, names: { <questOrRoutineId>: realName }, picks: { <routineId>: { v, d } }, shortcutKey, keySent }`. Never synced. The server and the code only see cover names.

## Plan (table `plan.data`, and `..\plan.json` for seeding)
```
{ v: 1,
  start:   [ { id, name, how, exp, gold } ],
  quests:  [ { id, name, kind: 'tap'|'count'|'timer'|'health'|'screen'|'quit',
               stat: 'STR'|'VIT'|'AGI'|'INT'|'SEN', slot: 'am'|'mid'|'pm',
               min: bool, exp, gold,
               src?: 'steps'|'sleep'|'workout'|'mindful',   // health
               unit?, steps?: [n],                           // count buttons
               goal?: { E, D, C, B, A, S },                  // target per rank (count: n, timer: seconds, health: steps or minutes, screen: max minutes)
               days?: [0..6],                                // only on these weekdays (0 = Sunday); default every day
               from?: 'YYYY-MM-DD',                          // quit: clean days count from here; before it the quest is not shown
               hidden?: bool, cover? } ],
  routines:[ { id, cover, days: [0..6], time, stat } ],
  penalty: { name, goals: [ { name, kind, goal } ], exp, gold },
  ranks:   { E: 1, D: 10, C: 20, B: 35, A: 50, S: 70 },     // level at which a rank starts
  exp:     { base: 50, per: 25 } }                          // EXP needed for the next level = base + per * level
```

## Database (Supabase project `life-rpg`)
All tables have row-level security: a row is only readable and writable by its `user_id = auth.uid()`. Sign-ups are off; Tino is invited.
| Table | Columns |
|---|---|
| `saves` | `user_id uuid pk`, `data jsonb`, `updated_at timestamptz` (set by the phone's change time, newer wins) |
| `plan` | `user_id uuid pk`, `data jsonb`, `updated_at timestamptz` |
| `health` | `user_id uuid`, `day date`, `steps int`, `sleep_min int`, `workout_min int`, `mindful_min int`, `at timestamptz`, pk `(user_id, day)` |
| `shortcut_keys` | `user_id uuid pk`, `key_hash text` (sha256 hex of the key) |
| `push_subs` | `endpoint text pk`, `user_id uuid`, `p256dh text`, `auth text`, `ua text`, `created_at` |
| `sent` | `key text pk`, `at timestamptz` (each reminder once) |

- RPC `post_health(key text, day date, steps int, sleep_min int, workout_min int, mindful_min int)` returns `text` ('ok'): `security definer`, callable with the anon key (the Apple Shortcut has no login). Finds the user by `sha256(key)`, upserts `health`. Nulls keep the old value.
- RPC `set_shortcut_key(key_hash text)`: signed in; upserts `shortcut_keys` for `auth.uid()`.
- Function `remind` (every 5 minutes, header `x-cron-secret`): reads `saves.data.remind` and `saves.data.routines` and `push_subs`. Sends, once each (key in `sent`): the **Daily Quest** at `dqAt` ("[System] The Daily Quest has arrived."); the **evening check** at `eveAt` when `saves.data.log[today].min` is not true and the save was updated today ("[System] Minimum quest not cleared. N hours left."); each **routine** due today at its `time`, with its cover name ("[System] Routine: <cover>"). As BETHAL: sent when its time falls in the last 60 minutes; a failed send frees the key; dead subscriptions (404/410) are removed.
- Push message JSON for `sw.js`: `{ title, body, url, tag }`.
