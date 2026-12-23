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
- `proof`: `{ start: {steps, sleep, push, walk, social}, push, walk, days: { 'YYYY-MM-DD': {steps, sleep, social} } }` (`push`, `walk`: the latest typed-in number; `walk` is km in 20 minutes)
- `quests[i]`: today's quests, made by `Rules.today(plan, S, day)`; each has `def` (plan id) and today's progress (`val`, `done`, `left`, `typed`, `clean`).
- `start[i]`: `{ id, name, how, exp, gold, done, doneDay?, ask?, auto? }`, made from the plan; `doneDay` is the day it was done (quests can come `after` it).
- `facts`: `{ <key>: answer }`: what the asks were answered (a date `YYYY-MM-DD`, a text, a list of texts, or a number). A name with `{key}` shows the answer; a date `'@key'` uses it.
- `lines`: `{ <lineId>: { done: { <stepId>: 'YYYY-MM-DD' } } }`: the steps of each quest line done, and on which day.
- `last`: `{ <questId>: 'YYYY-MM-DD' }`: the last day each quest was done, written at rollover (for `every`).
- `custom[i]`: hidden quests made on the phone, cover name only: `{ id, hidden: true, cover, tpl, kind, stat, slot, exp, gold, created, ... }`. A hidden project is `{ id, hidden: true, cover, tpl: 'project', kind: 'line', stat, steps: n, gap: days, exp, gold, created }`: how many steps, never their names.
- `routines[i]`: `{ id, cover, days:[0..6], time, stat, done, due }` (real names are NOT here)
- `remind`: `{ dq: true, dqAt: '07:00', eve: true, eveAt: '20:00', routines: true }`; `dq`, `eve`, `routines` false turns that reminder off (Settings switches)
- `paid`: `{ day, ids: { <questId>: true } }`: typed-in quests (Screen Time) already paid today. They pay once a day; a corrected number over the limit takes the reward back (gold, EXP, today's EXP, stat progress)
- Not saved: `tab, eqSlot, eqItem, hb, pinOpen` and running timers. The open ask sheet is outside `S` (`ASK` in ui.js), so a half-typed answer is never saved.

## On the phone only (never synced, never in this repo)
`localStorage['lrpg.private']` (with `?ns=x`: `lrpg.x.private`; demo: `lrpg.demo.private`): `{ pinHash, names: { <questOrRoutineId>: realName, '<projectId>.<n>': real name of step n }, picks: { <routineId>: { v, d } }, shortcutKey, keySent }`. Never synced. The server and the code only see cover names.

## Plan (table `plan.data`, and `..\plan.json` for seeding)
```
{ v: 1,
  start:   [ { id, name, how, exp, gold,
               ask?,                                         // it asks for what it needs (below); the answer clears it
               auto?: 'health' } ],                          // ticks itself when the first Health numbers arrive
  lines:   [ { id, name, stat, steps: [                      // a quest line: steps open one at a time
               { id, name, how?, exp?: 15, gold?: 5, stat?,
                 gap?: 2,                                    // days after the step before was done (0: the same day)
                 on?: key, offset?: 0,                       // and not before the answered date (plus offset days)
                 ask? } ] } ],                               // a finished line gives a chest of the current rank
  quests:  [ { id, name, kind: 'tap'|'count'|'timer'|'health'|'screen'|'quit',
               stat: 'STR'|'VIT'|'AGI'|'INT'|'SEN', slot: 'am'|'mid'|'pm',
               min: bool, exp, gold,
               src?: 'steps'|'sleep'|'workout'|'mindful',   // health
               unit?, steps?: [n],                           // count buttons
               goal?: { E, D, C, B, A, S },                  // target per rank (count: n, timer: seconds, health: steps or minutes, screen: max minutes)
               days?: [0..6],                                // only on these weekdays (0 = Sunday); default every day
               from?: 'YYYY-MM-DD' | '@key',                 // not shown before this day (quit: clean days count from here); '@key': an answered date, not shown while unanswered
               until?: 'YYYY-MM-DD' | '@key',
               after?: startOrLineId,                        // only from the day after that start quest or quest line was finished
               every?: n,                                    // with after: again n days after it was last done
               ask?,                                         // tap only: answering it clears the quest
               hidden?: bool, cover? } ],                    // hidden: a cover name only, never a name
  // ask: { type: 'date', key, label, min?: days from today, max? }
  //      { type: 'text', key, label, placeholder? } · { type: 'list', key, label, item, max?: 3, need?: 1 }
  //      { type: 'pick', key, label, from: listKey }   (a list asked earlier, or another one typed)
  //      { type: 'number', label, fields: [ { key, label, unit?, dec?, proof?: 'push'|'walk' } ] }  (proof: also the real-life proof row)
  routines:[ { id, cover, days: [0..6], time, stat } ],
  penalty: { name, goals: [ { name, kind, goal } ], exp, gold },
  ranks:   { E: 1, D: 10, C: 20, B: 35, A: 50, S: 70 },     // level at which a rank starts
  exp:     { base: 50, per: 25 } }                          // EXP needed for the next level = base + per * level
```

## Database (Supabase project `life-rpg`)
All tables have row-level security: a row is only readable and writable by its `user_id = auth.uid()`. Sign-ups are off; Tino is invited.
| Table | Columns |
|---|---|
| `saves` | `user_id uuid pk`, `data jsonb`, `updated_at timestamptz` (set by the phone's change time, newer wins; see *Sync* below) |
| `saves_history` | `id`, `user_id`, `data`, `updated_at`, `kept_at`: the replaced save, at most one copy per 2 hours, kept 14 days. No client access (service key only), to put a game back |
| `plan` | `user_id uuid pk`, `data jsonb`, `updated_at timestamptz` |
| `health` | `user_id uuid`, `day date`, `steps int`, `sleep_min int`, `workout_min int`, `mindful_min int`, `at timestamptz`, pk `(user_id, day)` |
| `shortcut_keys` | `user_id uuid pk`, `key_hash text` (sha256 hex of the key) |
| `push_subs` | `endpoint text pk`, `user_id uuid`, `p256dh text`, `auth text`, `ua text`, `created_at` |
| `sent` | `key text pk`, `at timestamptz` (each reminder once) |

- RPC `post_health(key text, day date, steps int, sleep_min int, workout_min int, mindful_min int)` returns `text` ('ok'): `security definer`, callable with the anon key (the Apple Shortcut has no login). Finds the user by `sha256(key)`, upserts `health`. Nulls keep the old value; `steps` only go up within a day (`greatest`, 0002), the others are replaced.
- RPC `set_shortcut_key(key_hash text)`: signed in; upserts `shortcut_keys` for `auth.uid()`.
- Function `remind` (every 5 minutes, header `x-cron-secret`): reads `saves.data.remind` and `saves.data.routines` and `push_subs`. Sends, once each (key in `sent`): the **Daily Quest** at `dqAt` ("[System] The Daily Quest has arrived."); the **evening check** at `eveAt` when `saves.data.log[today].min` is not true, also on a day the app was not opened, never after midnight for the day before ("[System] Minimum quest not cleared. N hours left."); each **routine** due today at its `time`, with its cover name ("[System] Routine: <cover>"). As BETHAL: sent when its time falls in the last 60 minutes; a failed send frees the key; dead subscriptions (404/410) are removed. `remind.dq`, `remind.eve` or `remind.routines` false: that kind is not sent.
- Push message JSON for `sw.js`: `{ title, body, url, tag }`.
- Server rules on `saves` (triggers, run in name order): `saves_newer` (0001) skips an older `updated_at` and cuts a clock more than 5 minutes ahead back; `saves_progress` (0002) skips a save with a lower `data.level` or a later `data.created` (a younger hunter: a new Awakening). A skipped save answers "200, nothing" (`[]` with `return=representation`). To start a game again on purpose, delete the stored save first (service key). `saves_history` (0002, after update) keeps the replaced save.

## Sync, sign-in and updates (js/store.js, sw.js; job 113 tweaks, after System Audit)
- One player, but several copies of the app can exist (the home-screen app, a copy in Safari, a new install). **A copy only uploads over the online save it last saw.**
- `localStorage['lrpg.meta']` (with `?ns=x`: `lrpg.x.meta`): `at` time of the last change on this phone; `n` changes made on this phone (a counter); `dirty` a change not online yet; `base` the `updated_at` of the online save this phone last saw (loaded or uploaded); `sentAt` the stamp of the last upload (if its answer was lost and the online save has that stamp, it counts as seen); `lastSync`; `ended` the login ended (a refused refresh); `pushAt` when the push subscription last reached the server. Phones from before: `base` starts as the old `serverAt`.
- Sync (`Store.sync`): plan, then the save. Online save with another stamp than `base` (and than `sentAt`), or no game on this phone: **take the online game** (event `state`; `Store.lastLoad()` says whether this phone's unsent changes were dropped) and let the normal start-up roll it to today. Otherwise, with a change waiting: upload with `return=representation` and a stamp of at least `base` + 1 ms. An empty answer (the server skipped it): fetch and take the online game, never count it as saved. `dirty` is only cleared when `n` did not change during the upload; a change made during a sync is sent 1.5 s after it.
- Start-up: this phone's own rollover news (streak lost, penalty) waits for the first sync (at most 6 s) when signed in with signal: a newer online game replaces it.
- Sign-in: the link is **copied and pasted** into the app (Settings › Account, or "Played before? Sign in first" on the first Awakening screen, so a new install loads the real game before a hunter is made). Opening the link on the iPhone opens Safari, which uses it up. A login that ended shows the banner "Signed out: sign in again to keep your game online".
- Reminders: after the first sync of each start, with a login and notifications allowed, the phone sends its push subscription again (upsert). `sw.js` re-subscribes on `pushsubscriptionchange` and tells the app, which sends the new one.
- Updates: `sw.js` caches its files with `cache: 'reload'` (not GitHub Pages' 10-minute browser cache). The app checks for a new `sw.js` each time it comes back to the screen (`registration.update()`), and when a new version takes over it reloads once: while hidden, or on the next return, never while something is being typed. The first install does not reload.
