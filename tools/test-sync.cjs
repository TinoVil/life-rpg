// Save safety (job 113 tweaks, after System Audit's look-over), in a hidden browser window (Electron) against the pretend
// online store. Each "device" is the app with its own storage name (?ns=...), all signed in to one login.
//   electron tools/test-sync.cjs [outDir]
// outDir gets screenshots and result.json; keep it OUTSIDE the app folder (the app folder is public).
// Waits for and holds the lock file %TEMP%\ns-gpu.lock, so it never runs beside another Electron test.
'use strict';
const { app, BrowserWindow } = require('electron');
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const P = require('./pretend-server.cjs');

const ROOT = path.join(__dirname, '..');
const OUT = path.resolve(process.argv[2] || path.join(os.tmpdir(), 'lrpg-test-sync'));
const LOCK = path.join(os.tmpdir(), 'ns-gpu.lock');
// profile folders of earlier runs: Windows keeps a run's own folder locked until Electron has quit, so each run removes the old ones
for (const d of fs.readdirSync(os.tmpdir())) { if (/^lrpg-profile-/.test(d)) { try { fs.rmSync(path.join(os.tmpdir(), d), { recursive: true, force: true }); } catch (e) { } } }
const PROFILE = fs.mkdtempSync(path.join(os.tmpdir(), 'lrpg-profile-'));
app.setPath('userData', PROFILE);
app.commandLine.appendSwitch('disable-http-cache');
fs.mkdirSync(OUT, { recursive: true });

let pass = 0, fail = 0, errors = [];
const results = [];
function ok(c, msg, extra) { if (c) { pass++; } else { fail++; } results.push({ ok: !!c, msg, extra }); console.log((c ? 'ok   ' : 'FAIL ') + msg + (extra !== undefined && !c ? ' ' + JSON.stringify(extra).slice(0, 500) : '')); }
const wait = ms => new Promise(r => setTimeout(r, ms));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.vrm': 'application/octet-stream' };

const LOCK_ID = 'test-sync ' + process.pid;
async function takeLock() {
  const t0 = Date.now();
  while (fs.existsSync(LOCK)) {
    let old = false;
    try { old = Date.now() - fs.statSync(LOCK).mtimeMs > 30 * 60e3; } catch (e) { }
    if (old) { break; }   // left behind by a run that crashed
    if (Date.now() - t0 > 30 * 60e3) { throw new Error('the lock file stayed for 30 minutes: ' + LOCK); }
    await wait(2000);
  }
  fs.writeFileSync(LOCK, LOCK_ID);
}
function dropLock() { try { if (fs.readFileSync(LOCK, 'utf8') === LOCK_ID) { fs.unlinkSync(LOCK); } } catch (e) { } }

let CONFIG = '';
function serve() {
  return new Promise(res => {
    const s = http.createServer((req, rsp) => {
      const u = new URL(req.url, 'http://x');
      let p = decodeURIComponent(u.pathname);
      if (p === '/') { p = '/index.html'; }
      if (p === '/js/config.js') { rsp.writeHead(200, { 'Content-Type': 'text/javascript' }); rsp.end(CONFIG); return; }
      const f = path.join(ROOT, p);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); rsp.end('no'); return; }
      rsp.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(rsp);
    });
    s.listen(0, '127.0.0.1', () => res({ url: 'http://127.0.0.1:' + s.address().port, close: () => s.close() }));
  });
}

let win;
const STILL = '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition:none!important}';
// every toast is written down in window.__toasts, from the very start of each page (before the app's own scripts run)
const TOASTS = 'window.__toasts=[];(function(){var last="";new MutationObserver(function(){var t=document.getElementById("sl-toast"),s=t?t.textContent:"";if(s&&s!==last){window.__toasts.push(s)}last=s}).observe(document,{subtree:true,childList:true,characterData:true})})();';
async function open(url) {
  errors = [];
  await win.loadURL(url);
  await win.webContents.insertCSS(STILL);
  await wait(300);
}
const js = code => win.webContents.executeJavaScript(code);
async function until(code, ms, label) {
  const t0 = Date.now();
  while (Date.now() - t0 < (ms || 8000)) { try { if (await js(code)) { return true; } } catch (e) { } await wait(150); }
  ok(false, 'timed out waiting: ' + (label || code));
  return false;
}
async function untilN(fn, ms, label) {
  const t0 = Date.now();
  while (Date.now() - t0 < (ms || 8000)) { try { if (fn()) { return true; } } catch (e) { } await wait(50); }
  ok(false, 'timed out waiting: ' + label);
  return false;
}
async function shot(name) {
  win.webContents.invalidate(); await wait(300);
  fs.writeFileSync(path.join(OUT, name + '.png'), (await win.webContents.capturePage()).toPNG());
}
const toasts = () => js('window.__toasts ? window.__toasts.slice() : ["(no toast recorder)"]');
function noErrors(label) {
  // refused calls are on purpose here; the 3D hunter's texture loading can fail when pages are switched quickly in the
  // hidden window (not part of saving; test-app.cjs checks the 3D hunter)
  const e = errors.filter(x => !/Failed to fetch|ERR_|net::|status of 40[013]|GLTFLoader: Couldn't load texture/.test(x)); errors = [];
  ok(e.length === 0, 'no script errors: ' + label, e.slice(0, 3));
}
// a day plus n, as Rules.addDays
function addDays(day, n) { const t = new Date(String(day) + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }

// a run that hangs still writes its result, frees the lock and quits
let dog = null;
function watchdog(ms) { clearTimeout(dog); dog = setTimeout(() => { ok(false, 'the test hung for ' + Math.round(ms / 1000) + ' s'); fs.writeFileSync(path.join(OUT, 'result.json'), JSON.stringify({ at: new Date().toISOString(), pass, fail, results }, null, 1)); console.log('FAILED (hung) ' + pass + ' passed, ' + fail + ' failed'); dropLock(); process.exit(1); }, ms); }

app.whenReady().then(async () => {
  let srv, web;
  try {
    await takeLock();
    console.log('lock taken');
    watchdog(6 * 60e3);
    srv = await P.start();
    web = await serve();
    CONFIG = 'window.LRPG_CONFIG = ' + JSON.stringify({ url: srv.url, anon: srv.anonKey, vapid: '', shortcut: 'Life RPG Health' }) + ';';
    // off-screen rendering: a plain hidden window does not paint again after a change, so its shots go stale
    win = new BrowserWindow({ show: false, width: 430, height: 900, webPreferences: { backgroundThrottling: false, offscreen: true } });
    win.webContents.setFrameRate(30);
    win.webContents.on('console-message', (e, level, message, line, source) => { if (level >= 3) { errors.push(message + ' @' + String(source).split('/').pop() + ':' + line); } });
    win.webContents.on('render-process-gone', (e, d) => errors.push('renderer gone ' + d.reason));
    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    win.webContents.on('will-navigate', (e, u) => { if (!u.startsWith(web.url)) { e.preventDefault(); } });
    win.webContents.on('dom-ready', () => win.webContents.executeJavaScript('window.confirm=function(){return true};window.alert=function(){};').catch(() => { }));
    await win.loadURL('about:blank');   // the page must exist before the debugger is used
    win.webContents.debugger.attach('1.3');
    const cdp = (m, p) => Promise.race([win.webContents.debugger.sendCommand(m, p || {}), wait(5000).then(() => { throw new Error('the debugger did not answer ' + m); })]);
    await cdp('Page.enable');
    await cdp('Page.addScriptToEvaluateOnNewDocument', { source: TOASTS });
    console.log('window ready');

    const email = 'player@example.com';
    const link = () => srv.makeUser(email).tokenHash;
    const page = (ns, extra) => web.url + '/index.html?ns=' + ns + '&nosw=1' + (extra || '');
    const uid = () => [...srv.db.users.values()].find(x => x.email === email).id;
    const row = () => { const u = [...srv.db.users.values()].find(x => x.email === email); return u ? srv.db.saves.get(u.id) : null; };
    // every save the online store keeps, in order
    const kept = [];
    const setSave = srv.db.saves.set.bind(srv.db.saves);
    srv.db.saves.set = (k, v) => { kept.push(JSON.parse(JSON.stringify(v.data || {}))); return setSave(k, v); };
    srv.db.guard = false;   // first the app alone: the server rules of 0002 are off

    // ================= device A: first sign-in, the Awakening, the game goes online =================
    await open(page('sa', '&token_hash=' + link() + '&type=magiclink'));
    ok(await until('Store.status().signedIn && !!document.querySelector("#sl-awk-host .sl-awk")', 8000, 'A signed in, Awakening'), 'A: signed in, no game online yet, so the Awakening');
    ok((await toasts()).some(t => /SIGNED IN/.test(t)), 'the toast recorder works (it saw "SIGNED IN")', await toasts());
    await js('awk.name="Hunter A"; awk.goal="STR"; awkDone(); true');
    await js('Store.sync()');
    ok(await until('Store.status().pending === false && Store.status().everSynced', 8000, 'A synced'), 'A: the new game is online');
    ok(row() && row().data.name === 'HUNTER A', 'online save is A\'s game', row() && row().data.name);
    noErrors('device A');

    // ================= device B: signs in and takes the game =================
    await open(page('sb', '&token_hash=' + link() + '&type=magiclink'));
    ok(await until('window.S && S.name === "HUNTER A"', 8000, 'B loads A'), 'B: the game comes from the online store');
    const bBase = await js('JSON.parse(localStorage.getItem("lrpg.sb.meta")).base');
    ok(bBase && new Date(bBase).getTime() === new Date(row().updated_at).getTime(), 'B: remembers the stamp of the online save it saw', [bBase, row().updated_at]);
    noErrors('device B');

    // ================= A plays on: level 3, more gold =================
    await open(page('sa'));
    await until('window.S && S.day', 6000, 'A again');
    await js('S.level = 3; S.gold += 100; render(); true');
    ok(await until('Store.sync() && Store.status().pending === false && Store.status().everSynced', 8000, 'A synced 2'), 'A: saved again');
    const goldA = row().data.gold;
    ok(row().data.level === 3 && goldA >= 100, 'A: level 3 and the gold are online', row().data.level);

    // ================= B, last open 3 days ago (Hard Mode, nothing done since) =================
    // its copy is aged here (same web origin, other storage name); it must take A's game, never upload its own
    const d3 = await js('Rules.addDays(Rules.dayKey(), -3)');
    await js('(function(){var st=JSON.parse(localStorage.getItem("lrpg.sb.state")); st.day="' + d3 + '"; st.hard=true; st.minKept=false; st.gold=7; st.level=1; st.quests.forEach(function(q){q.done=false}); localStorage.setItem("lrpg.sb.state", JSON.stringify(st)); var m=JSON.parse(localStorage.getItem("lrpg.sb.meta")); m.base=' + JSON.stringify(bBase) + '; m.dirty=false; localStorage.setItem("lrpg.sb.meta", JSON.stringify(m)); return true})()');
    const k0 = kept.length;
    await open(page('sb'));
    ok(await until('window.S && S.level === 3 && S.gold === ' + goldA, 8000, 'B takes A'), 'stale device: takes the newer online game (level 3, A\'s gold), though its own start-up rolled 3 days over');
    ok(!kept.slice(k0).some(d => d.gold === 7 || d.level === 1), 'stale device: its old copy never went online', kept.slice(k0).map(d => [d.level, d.gold]));
    ok(row().data.level === 3 && row().data.gold === goldA, 'stale device: the online save is A\'s game');
    ok(await js('!S.penalty && !document.querySelector("#sl-ov .is-red")'), 'stale device: no penalty from its old copy');
    let tl = await toasts();
    ok(tl.some(t => /NEWER GAME LOADED/.test(t) && /DROPPED/.test(t)), 'stale device: says the newer game was loaded and its own changes were dropped', tl);
    await shot('sync-01-stale-device');
    await wait(6300);   // the old copy's "streak lost" or penalty, held back at start-up, never comes
    ok(await js('!S.penalty && !document.querySelector("#sl-ov .is-red") && !window.__toasts.some(function(t){return /STREAK LOST/.test(t)})'), 'stale device: no "streak lost" or penalty window afterwards either', await toasts());
    noErrors('stale device');

    // ================= a phone from before this update (its meta has no base): its last upload counts as seen =================
    await open(page('blank'));   // a page without a login, to write another storage name safely
    const r0 = row();
    await js('(function(){var st=' + JSON.stringify(r0.data) + '; st.gold+=3; localStorage.setItem("lrpg.sold.state", JSON.stringify(st)); localStorage.setItem("lrpg.sold.meta", JSON.stringify({at:new Date().toISOString(), dirty:true, lastSync:' + JSON.stringify(r0.updated_at) + ', serverAt:' + JSON.stringify(r0.updated_at) + '})); localStorage.setItem("lrpg.sold.session", localStorage.getItem("lrpg.sb.session")); return true})()');
    await open(page('sold'));
    ok(await until('Store.status().pending === false && Store.status().everSynced', 8000, 'old phone synced'), 'phone from before the update: syncs');
    ok(row().data.gold === r0.data.gold + 3, 'phone from before the update: its change goes online', [row().data.gold, r0.data.gold + 3]);
    const goldNow = row().data.gold;
    noErrors('phone from before the update');

    // ================= device C, a new install: signs in on the first Awakening screen, before a hunter is made =================
    await open(page('sc'));
    ok(await until('!!document.querySelector("#sl-awk-host .sl-awk")', 6000, 'C Awakening'), 'new install: the Awakening');
    ok(await js('Array.prototype.some.call(document.querySelectorAll("#sl-awk-host button"), function(b){return /Sign in first/.test(b.textContent)})'), 'new install: the first screen offers "Played before? Sign in first"');
    await shot('sync-02-awakening');
    await js('Array.prototype.filter.call(document.querySelectorAll("#sl-awk-host button"), function(b){return /Sign in first/.test(b.textContent)})[0].click(); true');
    ok(await js('!!document.getElementById("ap-link") && /Do not open the link/.test(document.getElementById("sl-awk-host").innerText)'), 'new install: the sign-in screen, in the Awakening\'s place, says copy and paste, do not open the link');
    await shot('sync-03-awakening-sign-in');
    await js('Array.prototype.filter.call(document.querySelectorAll("#sl-awk-host button"), function(b){return b.textContent === "Back"})[0].click(); true');
    ok(await js('Array.prototype.some.call(document.querySelectorAll("#sl-awk-host button"), function(b){return /Accept/.test(b.textContent)})'), 'new install: Back returns to the first Awakening screen');
    await js('awkSignIn(); document.getElementById("ap-link").value = location.origin + "/?token_hash=' + link() + '&type=magiclink"; doSignIn(); true');
    ok(await until('window.S && S.level === 3 && !document.querySelector("#sl-awk-host .sl-awk")', 8000, 'C loads game'), 'new install: his game loads and the Awakening is gone');
    await wait(300);
    tl = await toasts();
    ok(tl.some(t => /YOUR GAME IS LOADED/.test(t)) && !tl.some(t => /DROPPED/.test(t)), 'new install: "signed in, your game is loaded", nothing dropped', tl);
    ok(row().data.gold === goldNow && row().data.level === 3, 'new install: the online save is unchanged', row().data.gold);
    noErrors('new install, sign in first');

    // ================= device D, a new install that made a new hunter first, then signs in: the online game wins =================
    await open(page('sd'));
    await until('!!document.querySelector("#sl-awk-host .sl-awk")', 6000, 'D Awakening');
    await js('awk.name="New one"; awkDone(); true');
    ok(await js('S.level === 1 && S.name === "NEW ONE"'), 'new install: a new level-1 hunter made before signing in');
    await js('openSignIn(); document.getElementById("ap-link").value = location.origin + "/?token_hash=' + link() + '&type=magiclink"; doSignIn(); true');
    ok(await until('window.S && S.level === 3 && S.name === "HUNTER A"', 8000, 'D takes game'), 'new install with a new hunter: his real game is loaded');
    ok(!kept.some(d => d.name === 'NEW ONE'), 'new install with a new hunter: the new hunter never went online');
    ok(row().data.level === 3 && row().data.name === 'HUNTER A' && row().data.gold === goldNow, 'new install with a new hunter: the online save was not replaced', { level: row().data.level, name: row().data.name });
    noErrors('new install, Awakening first');

    // ================= the server rules (0002) alone, for copies with older code =================
    srv.db.guard = true;
    const tok = await js('JSON.parse(localStorage.getItem("lrpg.sd.session")).access_token');
    const put = data => fetch(srv.url + '/rest/v1/saves', { method: 'POST', headers: { apikey: srv.anonKey, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=representation' }, body: JSON.stringify({ data, updated_at: new Date(Date.now() + 60e3).toISOString() }) }).then(async r => ({ status: r.status, rows: await r.json() }));
    const lower = await put(Object.assign({}, row().data, { level: 1 }));
    ok(lower.status === 201 && lower.rows.length === 0 && row().data.level === 3, 'server rule: a newer save with a lower level is skipped', lower.status);
    const younger = await put(Object.assign({}, row().data, { created: addDays(row().data.created, 1) }));
    ok(younger.status === 201 && younger.rows.length === 0, 'server rule: a younger hunter (a new Awakening) is skipped', younger.status);

    // ================= a change made while a sync is uploading still goes online (a counter, not a flag) =================
    await open(page('sa'));
    await until('window.S && S.day && Store.status().pending === false', 10000, 'A again 2');
    await wait(4500);   // nothing left over from loading
    await until('Store.status().pending === false', 8000, 'A idle');
    srv.db.delay = 600;
    const g0 = await js('S.gold');
    srv.db.beforeSave = () => { win.webContents.executeJavaScript('S.gold += 5; render(); true').catch(() => { }); };   // during the upload
    await js('S.gold += 1; render(); Store.sync(); true');
    await untilN(() => row().data.gold === g0 + 1, 8000, 'first upload stored');
    const firstAt = new Date(row().updated_at).getTime();
    await until('new Date(JSON.parse(localStorage.getItem("lrpg.sa.meta")).base).getTime() === ' + firstAt, 5000, 'first answer back');
    ok(await js('S.gold === ' + (g0 + 6) + ' && Store.status().pending === true'), 'change during a sync: still waiting to go up after the first upload\'s answer', await js('({gold:S.gold, pending:Store.status().pending})'));
    ok(await until('Store.status().pending === false', 12000, 'second upload'), 'change during a sync: sent soon after, by itself');
    srv.db.delay = 0;
    ok(row().data.gold === g0 + 6, 'change during a sync: the online gold has both changes', [row().data.gold, g0 + 6]);
    noErrors('change during a sync');

    // ================= an upload the online store skips is never counted as saved =================
    await until('Store.status().pending === false', 8000, 'A idle 2');
    const newer = JSON.parse(JSON.stringify(row().data)); newer.gold = 999; newer.level = 4;
    srv.db.beforeSave = (u) => { setSave(u, { user_id: u, data: newer, updated_at: new Date(Date.now() + 60e3).toISOString() }); };   // another device saved just before
    await js('window.__toasts = []; S.gold += 2; render(); Store.sync()');
    ok(await until('window.S && S.gold === 999 && S.level === 4 && Store.status().pending === false', 10000, 'skipped save'), 'skipped save: the newer online game is taken, nothing left waiting');
    ok(row().data.gold === 999 && row().data.level === 4, 'skipped save: the newer online game stays online');
    tl = await toasts();
    ok(tl.some(t => /NEWER GAME LOADED/.test(t)), 'skipped save: says the newer game was loaded', tl);
    noErrors('skipped save');

    // ================= the login ends: the banner says so; signing in again sends the waiting change =================
    srv.db.end(uid());
    await js('S.gold += 1; render(); Store.sync()');
    ok(await until('Store.status().ended === true', 10000, 'login ended'), 'login ended: noticed');
    await js('go("status"); true');
    ok(await js('/Signed out/.test(document.getElementById("sl-view").innerText) && /sign in again/.test(document.getElementById("sl-view").innerText)'), 'login ended: the banner "Signed out: sign in again to keep your game online"');
    await shot('sync-04-signed-out');
    await js('Array.prototype.filter.call(document.querySelectorAll("#sl-view .ap-banner button"), function(b){return /Sign in/.test(b.textContent)})[0].click(); true');
    ok(await js('/Do not open the link/.test(document.getElementById("sl-ov").innerText) && !/Open the sign-in link/.test(document.getElementById("sl-ov").innerText)'), 'banner: Sign in opens the sign-in sheet (copy and paste, do not open the link)');
    await js('document.getElementById("ap-link").value = location.origin + "/?token_hash=' + link() + '&type=magiclink"; doSignIn(); true');
    ok(await until('Store.status().signedIn && !Store.status().ended && Store.status().pending === false', 10000, 'signed in again'), 'signed in again: the waiting change goes online');
    ok(row().data.gold === await js('S.gold'), 'signed in again: the change made while signed out is online', [row().data.gold, await js('S.gold')]);
    ok(await js('closeOv(); go("status"); !/Signed out/.test(document.getElementById("sl-view").innerText)'), 'signed in again: the banner is gone');
    noErrors('login ended');

    // ================= typed quests (Screen Time) pay once a day =================
    await js('closeOv(); S.exp = 0; render(); true');
    const qv = await js('(function(){var q=Q("x-social"); return q ? {goal:q.goal, gold:q.gold, exp:q.exp, stat:q.stat, done:q.done} : null})()');
    ok(qv && !qv.done, 'typed quest: the Screen Time quest is there', qv);
    if (qv) {
      const now = () => js('({gold:S.gold, exp:S.exp, st:S.stats.' + qv.stat + '.v*100+S.stats.' + qv.stat + '.xp, log:(S.log[S.day]||{}).exp||0, done:Q("x-social").done, failed:Q("x-social").failed})');
      const log = v => js('(function(){var q=Q("x-social"); if(q.typed!==null&&q.typed!==undefined){retype("x-social")} q=Q("x-social"); q.draft="' + v + '"; logScreen("x-social"); return true})()').then(now);
      const b0 = await now();
      const pay = (a, n) => a.gold === b0.gold + n * qv.gold && a.exp === b0.exp + n * qv.exp && a.st === b0.st + n * qv.exp * 2 && a.log === b0.log + n * qv.exp;
      const r1 = await log(qv.goal - 30);
      ok(r1.done && pay(r1, 1), 'typed quest: under the limit pays once (EXP, gold, stat progress)', [b0, r1]);
      const r2 = await log(qv.goal - 40);
      ok(r2.done && pay(r2, 1), 'typed quest: Change and log again pays nothing more', r2);
      const r3 = await log(qv.goal + 30);
      ok(r3.failed && !r3.done && pay(r3, 0), 'typed quest: a corrected number over the limit takes the reward back', r3);
      const r4 = await log(qv.goal - 20);
      ok(r4.done && pay(r4, 1), 'typed quest: under again pays once, never twice', r4);
    }
    noErrors('typed quest');

    // ================= Hard Mode off takes a waiting penalty with it; reminder switches =================
    await js('S.hard = true; S.penalty = true; S.penDone = false; S.penFor = S.day; S.pen = Rules.penaltyQuest(PLAN); setHard(false); closeOv(); true');
    ok(await js('!S.hard && !S.penalty && S.pen === null && S.penFor === null'), 'Hard Mode off: the waiting penalty and its deadline are gone');
    await js('openSettings(); true');
    ok(await js('document.querySelectorAll("#sl-ov [role=switch][aria-label$=reminder]").length === 3'), 'Settings: on/off for the three reminders');
    await js('setRemindOn("eve", false); true');
    ok(await js('S.remind.eve === false && /Off/.test(document.querySelector("#sl-ov [aria-label=\\"eve reminder\\"]").textContent)'), 'Settings: the evening check switched off');
    await shot('sync-05-settings');
    await js('setRemindOn("eve", true); true');
    ok(await js('S.remind.eve === true && JSON.parse(localStorage.getItem("lrpg.sa.state")).remind.eve === true'), 'Settings: back on, and saved');
    await js('closeOv(); true');
    noErrors('settings');
    ok(srv.db.log.filter(l => l.status >= 500).length === 0, 'no server errors', srv.db.log.filter(l => l.status >= 500).slice(0, 3));
  } catch (e) {
    ok(false, 'test crashed: ' + (e && e.stack || e));
  }
  clearTimeout(dog);
  fs.writeFileSync(path.join(OUT, 'result.json'), JSON.stringify({ at: new Date().toISOString(), pass, fail, results }, null, 1));
  console.log((fail ? 'FAILED ' : 'ALL PASSED ') + pass + ' passed, ' + fail + ' failed. Shots: ' + OUT);
  try { web && web.close(); srv && await srv.close(); } catch (e) { }
  try { await win.webContents.session.clearStorageData(); } catch (e) { }
  dropLock();
  process.exit(fail ? 1 : 0);   // at once: Electron's own shutdown of the off-screen window can crash (code 139)
});
