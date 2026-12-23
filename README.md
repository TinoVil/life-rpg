# Life RPG

A private home-screen web app: a Daily Quest each day, EXP, levels, ranks, chests and gear on a 3D hunter.
Built from the locked mockup (blue Solo Leveling look), version 1.

Nothing personal is in this folder: the real quest plan, hidden-quest names, routine names and the PIN stay
on the phone or in the online store under Tino's login. The quests shown before sign-in are made-up examples.

## Open it
- Live: https://tinovil.github.io/life-rpg/ (after the morning set-up). On the iPhone: Safari › Share › Add to Home Screen, then open it from the icon.
- Sign in: press and hold the sign-in link in the email, Copy, and paste it in the app (Settings › Account, or "Played before? Sign in first"
  on the first screen of a new install, so the real game loads before a new hunter is made). Do not open the link: on the iPhone it opens Safari, which uses it up.
- Updates come by themselves: the app looks for a new version each time it comes back to the screen, and loads it once while it is hidden.
- Demo with a made-up hunter (nothing saved): add `?demo=1`. The DEMO tab on the right jumps to every screen.
- Fit check of every gear item: `fit.html`; the last full report: `fitcheck/report.html`.

## Files
See `CONTRACT.md` (files, the data contract, the online store) and `supabase/README.md` (server side and the morning checklist).
`docs/health-shortcut.md`: the Apple Shortcut that sends steps and sleep.

## Tests
- `node tools/test-rules.cjs [plan.json]`: the game rules (days, streak, Hard Mode, penalty at 21:00, ranks, chests).
- `node tools/test-pretend.cjs`: the pretend online store and the reminder rules.
- `electron tools/test-app.cjs <outDir> [plan.json] [mockup.html]`: the whole app in a hidden window: every demo screen and button,
  the Awakening, saving and reload, a new day and the penalty, hidden quests and the PIN, sign-in, sync, Health, no signal,
  a second phone, and side-by-side shots with the mockup. Keep outDir outside this folder.
- `electron tools/fitcheck.cjs`: the fit check of every item (alone and in sets, every pose, front, side and back).
- `electron tools/test-sync.cjs <outDir>`: save safety with several devices on one login: a stale device takes the newer game, a new install
  signs in first, a change made during a sync, a save the server skipped, a login that ended, Screen Time pays once, Hard Mode off, reminder switches.
  Waits for the lock file `%TEMP%\ns-gpu.lock` (one Electron test at a time).
- `node tools/test-db.cjs [--real-login-ok]`: the real database and the deployed function `remind`, with one temporary login that is removed
  afterwards. Once a real login exists it only runs with the flag, and still writes only to the temporary login.

## Credits
- 3D hunter: VRoid AvatarSample_C by pixiv (licence in the file: use by everyone, commercial use allowed).
- three.js (MIT) and @pixiv/three-vrm (MIT), in `vendor/` with their licences.
