// The whole app in a hidden browser window (Electron), against the pretend online store.
//   electron tools/test-app.cjs [outDir] [planFile] [mockupFile]
// outDir gets screenshots and result.json. Keep it OUTSIDE the app folder (the app folder is public).
// planFile (optional): a real plan.json, loaded into a test hunter. mockupFile (optional): the mockup, for side-by-side shots.
'use strict';
const { app, BrowserWindow, session } = require('electron');
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const P = require('./pretend-server.cjs');

const ROOT = path.join(__dirname, '..');
const OUT = path.resolve(process.argv[2] || path.join(os.tmpdir(), 'lrpg-test-out'));
const PLAN_FILE = process.argv[3] && fs.existsSync(process.argv[3]) ? process.argv[3] : null;
const MOCKUP = process.argv[4] && fs.existsSync(process.argv[4]) ? process.argv[4] : null;
// one heavy window test at a time on this computer (the fit check, test-feel, test-garments use the same lock file)
const LOCK = path.join(os.tmpdir(), 'ns-gpu.lock');
function sleepSync(ms) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }
function alive(pid) { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } }
function takeLock() {
  const t0 = Date.now();
  while (Date.now() - t0 < 40 * 60 * 1000) {
    try { fs.writeFileSync(LOCK, process.pid + ' test-app ' + new Date().toISOString(), { flag: 'wx' }); return true; } catch (e) { }
    try {
      const txt = fs.readFileSync(LOCK, 'utf8'), pid = parseInt(txt, 10), age = Date.now() - fs.statSync(LOCK).mtimeMs;
      if ((/^\d+ test-/.test(txt) && !alive(pid)) || age > 60 * 60 * 1000) { fs.rmSync(LOCK, { force: true }); continue; }
    } catch (e) { }
    sleepSync(2000);
  }
  return false;
}
function dropLock() { try { if (parseInt(fs.readFileSync(LOCK, 'utf8'), 10) === process.pid) { fs.rmSync(LOCK, { force: true }); } } catch (e) { } }
if (!takeLock()) { console.log('FAIL no test lock after 40 minutes: ' + LOCK); process.exit(2); }
process.on('exit', dropLock);
// profile folders of earlier runs (Windows keeps a run's own folder locked until Electron has quit): only old ones go
for (const d of fs.readdirSync(os.tmpdir())) {
  if (!/^lrpg-profile-/.test(d)) { continue; }
  const p = path.join(os.tmpdir(), d);
  try { if (Date.now() - fs.statSync(p).mtimeMs > 10 * 60 * 1000) { fs.rmSync(p, { recursive: true, force: true }); } } catch (e) { }
}
const PROFILE = fs.mkdtempSync(path.join(os.tmpdir(), 'lrpg-profile-'));
app.setPath('userData', PROFILE);
app.commandLine.appendSwitch('disable-http-cache');
fs.mkdirSync(OUT, { recursive: true });

const results = [];
let pass = 0, fail = 0, errors = [];
function ok(c, msg, extra) { if (c) { pass++; } else { fail++; } results.push({ ok: !!c, msg, extra }); console.log((c ? 'ok   ' : 'FAIL ') + msg + (extra && !c ? ' ' + JSON.stringify(extra) : '')); }
const wait = ms => new Promise(r => setTimeout(r, ms));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.vrm': 'application/octet-stream' };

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

const STILL = '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition:none!important}';
let win;
async function open(url) {
  errors = [];
  await win.loadURL(url);
  await win.webContents.insertCSS(STILL);
  await wait(400);
}
const js = code => win.webContents.executeJavaScript(code);
async function until(code, ms, label) {
  const t0 = Date.now();
  while (Date.now() - t0 < (ms || 8000)) { try { if (await js(code)) { return true; } } catch (e) { } await wait(150); }
  ok(false, 'timed out waiting: ' + (label || code));
  return false;
}
async function shot(name) {
  win.webContents.invalidate();
  await wait(400);
  const img = await win.webContents.capturePage();
  fs.writeFileSync(path.join(OUT, name + '.png'), img.toPNG());
  const blank = await js('(function(){var v=document.getElementById("sl-view"),o=document.getElementById("sl-ov"),a=document.getElementById("sl-awk-host");return (v?v.innerText.trim().length:0)+(o?o.innerText.trim().length:0)+(a?a.innerText.trim().length:0);})()').catch(() => 1);
  return blank > 0;
}
function noErrors(label) { const e = errors.slice(); errors = []; ok(e.length === 0, 'no errors: ' + label, e.slice(0, 3)); }

app.whenReady().then(async () => {
  const srv = await P.start();
  const web = await serve();
  CONFIG = 'window.LRPG_CONFIG = ' + JSON.stringify({ url: srv.url, anon: srv.anonKey, vapid: '', shortcut: 'Life RPG Health' }) + ';';
  // off-screen rendering: a plain hidden window does not paint again after a change, so its shots go stale
  win = new BrowserWindow({ show: false, width: 430, height: 900, webPreferences: { backgroundThrottling: false, offscreen: true } });
  win.webContents.setFrameRate(30);
  win.webContents.on('console-message', (e, level, message, line, source) => { if (level >= 3) { errors.push(message + ' @' + String(source).split('/').pop() + ':' + line); } });
  win.webContents.on('render-process-gone', (e, d) => errors.push('renderer gone ' + d.reason));
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (e, u) => { if (!u.startsWith(web.url)) { e.preventDefault(); } });
  win.webContents.on('dom-ready', () => win.webContents.executeJavaScript('window.confirm=function(){return true};window.alert=function(){};window.prompt=function(){return "Test name"};').catch(() => { }));

  try {
    // ================= 1. demo: every jump and every button =================
    await open(web.url + '/index.html?demo=1&nosw=1');
    await until('window.S && document.getElementById("sl-view").innerText.length > 50', 8000, 'demo render');
    ok(await js('document.body.classList.contains("is-demo")'), 'demo: DEMO pill on');
    const jumps = await js('JUMPS.map(function(j){return j[0]})');
    ok(jumps.length >= 27, 'demo: ' + jumps.length + ' jumps');
    for (let i = 0; i < jumps.length; i++) {
      if (/Load my own hunter/.test(jumps[i])) { continue; }
      await js('jump(' + i + ')');
      await wait(/Level up|Rank up|Minimum/.test(jumps[i]) ? 2200 : 500);
      const shown = await shot('demo-' + String(i).padStart(2, '0'));
      ok(shown, 'demo jump shows something: ' + jumps[i]);
      noErrors('jump ' + jumps[i]);
    }
    await js('reset(); closeOv(); go("status")');
    // every button on every tab (and every button inside the sheet it opens)
    let clicked = 0;
    for (const tab of ['status', 'quests', 'inv', 'shop']) {
      const n = await js('reset(); go("' + tab + '"); document.querySelectorAll("#sl-view button").length');
      for (let b = 0; b < n; b++) {
        await js('reset(); go("' + tab + '"); var bs=document.querySelectorAll("#sl-view button"); if (bs[' + b + ']) { bs[' + b + '].click(); }');
        await wait(120);
        const inner = await js('Array.prototype.map.call(document.querySelectorAll("#sl-ov button"),function(x){return x.textContent.trim()}).length');
        for (let k = 0; k < Math.min(inner, 12); k++) {
          await js('var o=document.querySelectorAll("#sl-ov button"); if (o[' + k + '] && !/Load file|Open|Ember|Blue|Look/.test(o[' + k + '].textContent)) { o[' + k + '].click(); }').catch(() => { });
          await wait(60);
          await js('closeOv(); reset(); go("' + tab + '"); var bs=document.querySelectorAll("#sl-view button"); if (bs[' + b + ']) { bs[' + b + '].click(); }').catch(() => { });
          await wait(60);
        }
        clicked++;
      }
    }
    await js('closeOv(); reset();');
    ok(clicked > 30, 'demo: clicked ' + clicked + ' buttons on the four tabs, and the buttons in what they open');
    noErrors('every button');
    // demo saves nothing
    ok(await js('localStorage.getItem("lrpg.state") === null'), 'demo: nothing saved as the real game');

    // ================= 2. the real app, first open, no online store sign-in =================
    await open(web.url + '/index.html?ns=t1&nosw=1');
    ok(await until('document.querySelector("#sl-awk-host .sl-awk")', 6000, 'awakening'), 'first open: the Awakening');
    ok(await js('!document.body.classList.contains("is-demo") && getComputedStyle(document.querySelector(".mk-demo-pill")).display === "none"'), 'real app: no DEMO pill');
    ok(await js('document.documentElement.getAttribute("data-th") === "ember" && getComputedStyle(document.documentElement).getPropertyValue("--sys").trim() === "#ff8a3d"'), 'Ember is the look by default');
    await shot('app-01-awakening');
    // walk through it with the buttons, as a person would
    const tap = sel => js('(function(){var b=Array.prototype.slice.call(document.querySelectorAll("#sl-awk-host button")).filter(function(x){return ' + sel + '})[0]; if(b){b.click(); return true} return false})()');
    await tap('/Accept/.test(x.textContent)');
    await js('var i=document.querySelector("#sl-awk-host input.sl-field"); i.value="Tester"; i.dispatchEvent(new Event("input"))');
    await tap('/Next/.test(x.textContent)');
    await tap('/Next/.test(x.textContent)');          // look
    await js('document.querySelectorAll(".sl-goal")[4].click()'); // SEN
    await tap('/Next/.test(x.textContent)');
    await js('var n=document.querySelectorAll("#sl-awk-host .sl-num"); n[0].value="5200"; n[0].dispatchEvent(new Event("input")); n[1].value="7.5"; n[1].dispatchEvent(new Event("input")); n[2].value="180"; n[2].dispatchEvent(new Event("input"));');
    await tap('/Next/.test(x.textContent)');
    await shot('app-02-mode');
    await tap('/Next/.test(x.textContent)');          // Hard Mode is the default
    await tap('/Begin/.test(x.textContent)');
    await wait(400);
    const s1 = await js('({name:S.name, goal:S.goal, sen:S.stats.SEN.v, hard:S.hard, day:S.day, start:S.proof.start, n:S.quests.length})');
    ok(s1.name === 'TESTER' && s1.goal === 'SEN' && s1.sen === 13 && s1.hard === true, 'Awakening made the hunter', s1);
    ok(s1.start.steps === 5200 && s1.start.sleep === 450 && s1.start.social === 180, 'starting numbers kept', s1.start);
    ok(await js('!!localStorage.getItem("lrpg.t1.state")'), 'saved on the phone');
    ok(await js('/example quests/.test(document.getElementById("sl-view").innerText)'), 'banner: example quests until the plan comes');
    await shot('app-03-status');
    noErrors('awakening');

    // do quests, then reload: everything is still there
    await js('go("quests")');
    await shot('app-04-quests');
    const g0 = await js('S.gold');
    await js('var q=S.quests.filter(function(q){return q.kind==="tap"})[0]; tapDone(q.id); var c=S.quests.filter(function(q){return q.kind==="count"})[0]; cnt(c.id, 1000);');
    await wait(300);
    const s2 = await js('({gold:S.gold, exp:S.exp, done:S.quests.filter(function(q){return q.done}).length})');
    ok(s2.gold > g0 && s2.done >= 2, 'quests done give gold', s2);
    // a timer: start, reload, still running from when it started
    await js('var t=S.quests.filter(function(q){return q.kind==="timer"})[0]; timerToggle(t.id); t.runAt -= 20000; Store.save(S);');
    await open(web.url + '/index.html?ns=t1&nosw=1');
    await until('window.S && S.day', 5000, 'reload');
    const s3 = await js('({gold:S.gold, name:S.name, done:S.quests.filter(function(q){return q.done}).length, left: (function(){var t=S.quests.filter(function(q){return q.kind==="timer"})[0]; return timerLeft(t) + "/" + t.goal + (t.runAt?" running":"")})(), tab:S.tab})');
    ok(s3.gold === s2.gold && s3.name === 'TESTER' && s3.done === s2.done, 'reload: the game is kept', s3);
    ok(/running/.test(s3.left) && +s3.left.split('/')[0] <= +s3.left.split('/')[1].split(' ')[0] - 20, 'reload: the timer kept running', s3.left);
    noErrors('reload');

    // the minimum quest clears the streak
    await js('S.quests.forEach(function(q){ if(q.min && !q.done){ complete(q); } })');
    await wait(400);
    ok(await js('S.streak === 1 && S.minKept'), 'minimum quest: streak 1');

    // a new day, kept: no penalty; then a missed day in Hard Mode: penalty the next morning
    const yday = await js('Rules.addDays(Rules.dayKey(), -1)');
    await js('var st=JSON.parse(localStorage.getItem("lrpg.t1.state")); st.day="' + yday + '"; localStorage.setItem("lrpg.t1.state", JSON.stringify(st));');
    await open(web.url + '/index.html?ns=t1&nosw=1');
    await until('window.S && S.day === Rules.dayKey()', 5000, 'rollover');
    ok(await js('!S.penalty && S.streak === 1 && !document.querySelector("#sl-ov .is-red")'), 'kept yesterday: no penalty, streak kept');
    const y2 = await js('Rules.addDays(Rules.dayKey(), -1)');
    await js('var st=JSON.parse(localStorage.getItem("lrpg.t1.state")); st.day="' + y2 + '"; st.minKept=false; st.quests.forEach(function(q){q.done=false}); localStorage.setItem("lrpg.t1.state", JSON.stringify(st));');
    await open(web.url + '/index.html?ns=t1&nosw=1');
    await until('window.S && S.day === Rules.dayKey()', 5000, 'rollover 2');
    ok(await js('S.penalty && !!document.querySelector("#sl-ov .is-red")'), 'missed a day in Hard Mode: the penalty window shows');
    await shot('app-05-penalty');
    await js('closeOv(); go("quests")');
    await shot('app-06-penalty-quest');
    const penN = await js('S.pen.goals.length');
    await js('penDone()');
    ok(await js('!S.penDone'), 'penalty: not done until every goal is ticked');
    await js('for (var i=0;i<S.pen.goals.length;i++){ penGoal(i,true); } penDone();');
    ok(await js('S.penDone && S.streak === 1') && penN > 0, 'penalty done: streak kept');
    // reload the same day: the penalty window does not come again
    await open(web.url + '/index.html?ns=t1&nosw=1');
    await until('window.S && S.day', 5000, 'reload 3');
    ok(await js('!document.querySelector("#sl-ov .is-red")'), 'penalty window only once');
    // midnight while the app is open
    await js('S.day = Rules.addDays(Rules.dayKey(), -1); S.minKept = true;');
    await wait(1600);
    ok(await js('S.day === Rules.dayKey()'), 'midnight while open: a new day starts by itself');
    noErrors('days');

    // hidden quest made on the phone: the real name stays in private, never in the game save
    await js('go("quests"); hbStart(); S.hb.tpl="quit"; S.hb.real="Secret test habit"; S.hb.cover="Cover test"; S.hb.step=4; hbSave();');
    await wait(300);
    const hid = await js('({save: localStorage.getItem("lrpg.t1.state"), priv: localStorage.getItem("lrpg.t1.private")})');
    ok(hid.save.indexOf('Secret test habit') < 0 && hid.save.indexOf('Cover test') >= 0, 'hidden quest: only the cover name in the game save');
    ok(hid.priv.indexOf('Secret test habit') >= 0, 'hidden quest: the real name in the phone-only store');
    noErrors('hidden quest');

    // PIN: set 2580, then the real names show only after the PIN
    await js('togglePin()'); await wait(100);
    for (const k of '25802580') { await js('pinKey("' + k + '")'); await wait(80); }
    await wait(400);
    ok(await js('S.pinOpen === true && /Secret test habit/.test(document.getElementById("sl-view").innerText)'), 'PIN set: real names show');
    await js('togglePin()');
    ok(await js('!/Secret test habit/.test(document.getElementById("sl-view").innerText)'), 'PIN off: cover names again');
    ok(await js('!/2580/.test(localStorage.getItem("lrpg.t1.private"))'), 'PIN kept only as a hash');
    noErrors('PIN');

    // the look: Settings › Look › Blue reloads in blue and stays blue; back to Ember
    await js('go("status"); openSettings()');
    ok(await js('Array.prototype.some.call(document.querySelectorAll("#sl-ov button"), function(b){return b.textContent==="Blue"})'), 'Settings has the Look row');
    await js('Array.prototype.filter.call(document.querySelectorAll("#sl-ov button"), function(b){return b.textContent==="Blue"})[0].click()');
    await wait(1500);
    await until('window.S && S.day && document.documentElement.getAttribute("data-th") === "blue"', 6000, 'blue after the switch');
    await win.webContents.insertCSS(STILL);
    ok(await js('document.documentElement.getAttribute("data-th") === "blue" && SYS2 === "#8fe3ff" && S.name === "TESTER"'), 'Look: blue after the switch, game kept');
    await js('go("quests")'); await shot('app-08-blue');
    await open(web.url + '/index.html?ns=t1&nosw=1');
    await until('window.S && S.day', 5000, 'reload blue');
    ok(await js('document.documentElement.getAttribute("data-th") === "blue"'), 'Look: blue survives a reload');
    await js('setLook("ember")'); await wait(1500);
    await until('window.S && S.day && document.documentElement.getAttribute("data-th") === "ember"', 6000, 'back to ember');
    await win.webContents.insertCSS(STILL);
    ok(await js('document.documentElement.getAttribute("data-th") === "ember"'), 'Look: back to Ember');
    // the switch reloads the page; a reload while the 3D hunter is still loading cuts its texture load short (nothing shows)
    errors = errors.filter(x => !/GLTFLoader: Couldn't load texture blob:/.test(x));
    noErrors('look switch');

    // to-dos: today, tomorrow, a picked date, a late one, remove, and a new day
    await js('go("quests"); closeOv();');
    const td0 = await js('({gold:S.gold, streak:S.streak, exp:(S.log[S.day]||{}).exp||0, level:S.level, n:S.quests.length})');
    await js('tdStart(); S.td.name="Test to-do today"; tdAdd();');
    ok(await js('S.todos.length === 1 && S.todos[0].day === S.day && /Test to-do today/.test(document.getElementById("td-win").innerText)'), 'to-do for today: a side quest on the Daily Quest');
    await shot('app-09-todo-today');
    await js('tdDone(S.todos[0].id)'); await wait(300);
    const td1 = await js('({gold:S.gold, streak:S.streak, exp:(S.log[S.day]||{}).exp||0, n:S.quests.length, done:S.todos[0].done})');
    ok(td1.done && td1.gold === td0.gold + 5 && td1.exp === td0.exp + 10 && td1.streak === td0.streak && td1.n === td0.n, 'to-do done: +10 EXP and +5 Gold, streak and quests unchanged', [td0, td1]);
    await js('tdStart(); tdSet("when","tomorrow"); S.td.name="Test to-do tomorrow"; tdAdd();');
    ok(await js('(function(){var u=document.querySelector("#td-win .qs-later"); return !!u && /Test to-do tomorrow/.test(u.innerText) && /Tomorrow/.test(u.innerText)})()'), 'to-do for tomorrow: under Upcoming');
    await js('tdStart(); tdSet("when","pick");');
    const cal = await js('({off:document.querySelectorAll("#sl-ov .td-day:disabled").length, on:document.querySelectorAll("#sl-ov .td-day:not(:disabled)").length, sel:S.td.day, today:S.day, plus2:Rules.addDays(S.day,2)})');
    ok(cal.on > 0 && cal.sel === cal.plus2, 'calendar: opens on two days ahead', cal);
    await shot('app-10-todo-calendar');
    await js('tdMonth(1); var b=document.querySelectorAll("#sl-ov .td-day:not(:disabled)"); b[b.length-1].click();');
    await js('S.td.name="Test to-do picked"; tdAdd();');
    const picked = await js('S.todos.filter(function(t){return t.name==="Test to-do picked"})[0]');
    ok(picked && picked.day > cal.plus2 && picked.day.slice(0, 7) !== cal.today.slice(0, 7), 'a picked date next month is saved', picked);
    await js('S.todos.push({id:"tlate", name:"Test to-do late", day:Rules.addDays(S.day,-2), stat:"STR", done:false, doneDay:null}); render();');
    ok(await js('/Test to-do late/.test(document.getElementById("td-win").innerText) && /Late\\. It stays here/.test(document.getElementById("td-win").innerText)'), 'a missed to-do shows as late');
    ok(await js('S.gold') === td1.gold && await js('S.streak') === td1.streak, 'a late to-do costs nothing');
    await js('tdDrop("' + picked.id + '")');
    ok(await js('!S.todos.some(function(t){return t.name==="Test to-do picked"}) && !/Test to-do picked/.test(document.getElementById("td-win").innerText)'), 'Remove takes a to-do away');
    ok(await js('localStorage.getItem("lrpg.t1.state").indexOf("Test to-do tomorrow") >= 0 && localStorage.getItem("lrpg.t1.state").indexOf("\\"td\\":") < 0'), 'to-dos are saved, the open sheet is not');
    // a new day: tomorrow's becomes today's side quest, the done one of the old day goes, the late one stays
    const yTd = await js('Rules.addDays(Rules.dayKey(), -1)');
    await js('var st=JSON.parse(localStorage.getItem("lrpg.t1.state")); st.day="' + yTd + '"; st.minKept=true; st.todos.forEach(function(t){ if(t.done){ t.doneDay="' + yTd + '"; t.day="' + yTd + '"; } if(/tomorrow/.test(t.name)){ t.day=Rules.dayKey(); } }); localStorage.setItem("lrpg.t1.state", JSON.stringify(st));');
    await open(web.url + '/index.html?ns=t1&nosw=1');
    await until('window.S && S.day === Rules.dayKey()', 5000, 'to-do rollover');
    await js('closeOv(); go("quests")');
    const tdN = await js('({names:S.todos.map(function(t){return t.name+":"+Rules.todoState(t,S.day)}), win:document.getElementById("td-win").innerText})');
    ok(tdN.names.indexOf('Test to-do tomorrow:today') >= 0 && !tdN.names.some(n => /Test to-do today/.test(n)) && tdN.names.indexOf('Test to-do late:late') >= 0, 'new day: tomorrow\'s to-do is today\'s, the done one went, the late one stayed', tdN.names);
    ok(/Test to-do tomorrow/.test(tdN.win) && !/Upcoming/.test(tdN.win), 'new day: it shows as a side quest');
    await shot('app-11-todo-newday');
    noErrors('to-dos');

    // the real plan (when given): load it, every quest shows, then check the day at each rank
    if (PLAN_FILE) {
      const plan = fs.readFileSync(PLAN_FILE, 'utf8');
      await js('Store.setPlan(' + plan + ')');
      await wait(300);
      const r = await js('({n:S.quests.length, ids:S.quests.map(function(q){return q.id}), banner:/example quests/.test(document.getElementById("sl-view").innerText), routines:S.routines.length})');
      ok(r.n > 5 && r.ids.indexOf('x-push') < 0, 'real plan loaded: ' + r.n + ' quests today', r.ids);
      ok(!r.banner, 'real plan: the example banner is gone');
      await js('go("quests")'); await shot('plan-quests');
      const rl = await js('({lines: document.querySelectorAll("#ql-win .ql-line").length, want: (PLAN.lines||[]).length + S.custom.filter(function(c){return c.kind==="line"}).length})');
      ok(rl.lines === rl.want && rl.want > 0, 'real plan: a block for each quest line', rl);
      await js('var v=document.getElementById("sl-view"), w=document.getElementById("ql-win"); if (w) { v.scrollTop = w.offsetTop - 20; }'); await shot('plan-quest-lines');
      await js('go("status")'); await wait(300);
      ok(await js('!proofAsked("walk") || /20-minute walk/.test(document.getElementById("sl-view").innerText)'), 'real plan: the proof panel has the 20-minute walk row when a measure asks for it');
      await shot('plan-status');
      for (const lv of [10, 20, 35, 50, 70]) {
        await js('S.level=' + lv + '; Rules.refresh(PLAN,S,S.day); go("quests")');
        await wait(150);
      }
      noErrors('real plan at every rank');
      ok(await js('localStorage.getItem("lrpg.t1.state").length < 200000'), 'save stays small');
    }

    // ================= 3. the online store (pretend): sign-in link, sync, Health, a second phone =================
    const email = 'tester@example.com';
    let u = srv.makeUser(email);
    const fakeWin = {};
    new Function('window', fs.readFileSync(path.join(ROOT, 'js', 'plan-example.js'), 'utf8'))(fakeWin);
    const sp = JSON.parse(JSON.stringify(fakeWin.EXAMPLE_PLAN));
    sp.example = false; sp.quests[0].name = 'Server plan quest';
    srv.db.plan.set(u.id, { user_id: u.id, data: sp, updated_at: new Date().toISOString() });
    await open(web.url + '/index.html?ns=t2&nosw=1&token_hash=' + u.tokenHash + '&type=magiclink');
    ok(await until('Store.status().signedIn', 6000, 'sign in'), 'sign-in link: signed in');
    ok(await js('location.search.indexOf("token_hash") < 0'), 'sign-in link removed from the address');
    ok(await until('PLAN.quests[0].name === "Server plan quest"', 6000, 'plan from server'), 'the plan comes from the online store');
    await js('awk.name="Synced"; awk.goal="STR"; awkDone();');
    await wait(5500);
    const row = srv.db.saves.get(u.id);
    ok(row && row.data && row.data.name === 'SYNCED', 'the game is saved online (4 s after a change)', row && row.data && row.data.name);
    ok(row && JSON.stringify(row.data).indexOf('pinHash') < 0 && JSON.stringify(row.data).indexOf('Secret') < 0, 'no private data in the online save');
    // Health: the Shortcut key, then the Shortcut posts today's numbers, the app pulls them
    await js('Store.sendShortcutKey()'); await wait(500);
    const key = await js('Store.shortcutKey()');
    ok(srv.db.keys.size === 1 && srv.db.keys.has(srv.sha(key)), 'Shortcut key: only its hash is online');
    const today = await js('Rules.dayKey()');
    const pr = await fetch(srv.url + '/rest/v1/rpc/post_health', { method: 'POST', headers: { apikey: srv.anonKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ key, day: today, steps: 15000, sleep_min: 480 }) });
    ok(pr.ok, 'the Shortcut call is accepted');
    await js('Store.pullHealth()'); await wait(600);
    const h = await js('({steps:S.health.steps, synced:S.health.synced, done:S.quests.filter(function(q){return q.kind==="health"&&q.done}).length, all:S.quests.filter(function(q){return q.kind==="health"}).length})');
    ok(h.synced && h.steps === 15000 && h.done === h.all && h.all > 0, 'Health numbers clear the Health quests by themselves', h);
    ok(await js('S.start.filter(function(s){return s.auto==="health"}).length > 0 && S.start.filter(function(s){return s.auto==="health"}).every(function(s){return s.done && s.doneDay === S.day})'), 'the first Health numbers tick the Health starting quest by themselves');
    noErrors('sync and Health');
    // no signal: kept on the phone, goes online later
    srv.db.offline = true;
    await js('S.gold += 7; render(); Store.sync()'); await wait(800);
    ok(await js('Store.status().pending === true'), 'no signal: change waits on the phone');
    srv.db.offline = false;
    await js('Store.sync()'); await wait(800);
    ok(await js('Store.status().pending === false') && srv.db.saves.get(u.id).data.gold === (await js('S.gold')), 'signal back: saved online');
    // an expired login renews itself
    srv.db.expire(email);
    await js('S.gold += 1; render(); Store.sync()'); await wait(1000);
    ok(srv.db.saves.get(u.id).data.gold === (await js('S.gold')), 'expired login: renewed and saved');
    errors = errors.filter(e => !/Failed to fetch|ERR_|net::|401/.test(e)); // the dropped connections are on purpose
    noErrors('offline and renew');
    // a second phone: same login, the game comes from the online store
    const gold = await js('S.gold');
    u = srv.makeUser(email);
    await open(web.url + '/index.html?ns=t3&nosw=1&token_hash=' + u.tokenHash + '&type=magiclink');
    ok(await until('window.S && S.name === "SYNCED"', 8000, 'second phone'), 'second phone: the game is loaded from the online store');
    ok(await js('S.gold') === gold && await js('!document.querySelector("#sl-awk-host .sl-awk")'), 'second phone: same gold, no Awakening');
    await shot('app-07-second-phone');
    noErrors('second phone');
    // a link broken on its way to the phone, as Tino's was on 23 Dec (%0A in three places), plus real line breaks,
    // spaces and a zero-width space: pasted into the Sign in box, it still signs in
    u = srv.makeUser(email);
    const th = u.tokenHash, c1 = 9, c2 = 22;
    const broken = 'https://tinovil.github.io/life-rpg/?%0Atoken_hash=' + th.slice(0, c1) + '%0A' + th.slice(c1, c2) + '\n ​' + th.slice(c2) + '%0A&type=magiclink.';
    await open(web.url + '/index.html?ns=t4&nosw=1');
    await until('window.Store && document.querySelector("#sl-awk-host .sl-awk")', 6000, 'phone 3 opens');
    await js('openSignIn(); document.getElementById("ap-link").value = ' + JSON.stringify(broken) + '; doSignIn();');
    ok(await until('Store.status().signedIn', 6000, 'broken link'), 'a pasted link with %0A, line breaks, spaces and a zero-width space still signs in');
    ok(await until('window.S && S.name === "SYNCED"', 8000, 'phone 3 game'), 'and the game comes from the online store');
    noErrors('broken pasted link');
    // the same kind of broken link opened in the address bar
    u = srv.makeUser(email);
    await open(web.url + '/index.html?ns=t5&nosw=1&%0Atoken_hash=' + u.tokenHash.slice(0, 12) + '%0A' + u.tokenHash.slice(12) + '&type=magiclink');
    ok(await until('Store.status().signedIn', 6000, 'broken address'), 'a broken link opened in the address bar still signs in');
    ok(await js('location.search.indexOf("token_hash") < 0 && location.search.indexOf("%0A") < 0 && /ns=t5/.test(location.search)'), 'and the address is tidied, keeping the rest', await js('location.search'));
    noErrors('broken address link');
    // a link without a code is still refused, with the same message
    const nocode = await js('Store.signInWithLink("https://tinovil.github.io/life-rpg/?type=magiclink").then(function(){return "signed in?"}, function(e){return e.message})');
    ok(nocode === 'This link has no sign-in code.', 'a link without a code is refused', nocode);
    // the service worker file and the manifest load
    ok(fs.existsSync(path.join(ROOT, 'sw.js')) && JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8')).name === 'Life RPG', 'manifest and sw.js');
    const swFiles = (fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').match(/FILES = \[([\s\S]*?)\]/) || [])[1] || '';
    const missing = swFiles.match(/'[^']+'/g).map(s => s.slice(1, -1)).filter(f => f !== './' && !fs.existsSync(path.join(ROOT, f)));
    ok(missing.length === 0, 'every file the offline cache needs exists', missing);
    const ref = srv.db.log.filter(l => l.status >= 500);
    ok(ref.length === 0, 'no server errors', ref.slice(0, 3));

    // ================= 5. asks, quest lines and a hidden project (job 113 tweaks, 23 Dec) =================
    // The made-up example plan has them all: a date, a list, a pick and a number to answer, steps a few days apart,
    // and quests that come after a line, from an answered date, or every 14 days.
    // Days pass by moving every saved date back n days, then opening the app again (it rolls over to today).
    const SHIFT = 'function __shift(n){var k="lrpg.t6.state",st=JSON.parse(localStorage.getItem(k)),re=/^\\d{4}-\\d{2}-\\d{2}$/,b=function(d){return typeof d==="string"&&re.test(d)?Rules.addDays(d,-n):d};' +
      'st.day=b(st.day);st.created=b(st.created);st.hard=false;st.minKept=true;Object.keys(st.facts||{}).forEach(function(f){st.facts[f]=b(st.facts[f])});' +
      'Object.keys(st.lines||{}).forEach(function(l){var dn=st.lines[l].done||{};Object.keys(dn).forEach(function(s){dn[s]=b(dn[s])})});Object.keys(st.last||{}).forEach(function(q){st.last[q]=b(st.last[q])});' +
      '(st.start||[]).forEach(function(s){s.doneDay=b(s.doneDay)});(st.custom||[]).forEach(function(c){c.created=b(c.created)});localStorage.setItem(k,JSON.stringify(st));S=JSON.parse(JSON.stringify(st));}';
    const daysPass = async n => {
      await js(SHIFT + '__shift(' + n + ')');
      await open(web.url + '/index.html?ns=t6&nosw=1');
      await until('window.S && S.day === Rules.dayKey()', 6000, n + ' days later');
      await js('closeOv(); go("quests")');
    };
    const qlText = () => js('(function(){var w=document.getElementById("ql-win"); return w ? w.innerText : ""})()');
    const toLines = () => js('var v=document.getElementById("sl-view"), w=document.getElementById("ql-win"); if (w) { v.scrollTop = w.offsetTop - 20; }');
    await open(web.url + '/index.html?ns=t6&nosw=1');
    await until('document.querySelector("#sl-awk-host .sl-awk")', 6000, 'awakening t6');
    await js('awk.name="Quester"; awk.goal="STR"; awkDone();');
    await wait(400);
    await js('S.hard = false; closeOv(); go("quests")');
    const q_v0 = await js('document.getElementById("sl-view").innerText');
    ok(/QUEST LINES/.test(q_v0) && /Find 2 or 3 running clubs nearby/.test(q_v0) && /Pick your reset day/.test(q_v0), 'quest lines: step 1 of each line on the Daily Quest page');
    ok(/First Measure/.test(q_v0) && /Set up/.test(q_v0) && /AUTO/.test(q_v0), 'starting quests: First Measure asks for its number, the Health one sets itself');
    ok(!/Run with|No sweets after dinner|Measure again/.test(q_v0), 'quests that build on others are not there on day 1');
    await shot('q-01-day1');
    noErrors('quest lines, day 1');

    // a date: its own sheet; Set and clear stays off until a day in the allowed range is picked
    await js('askOpen("l:x-l2:pick")');
    const q_a1 = await js('(function(){var ds=Array.prototype.map.call(document.querySelectorAll("#sl-ov .td-day:not(:disabled)"),function(b){return (b.getAttribute("onclick").match(/\\d{4}-\\d{2}-\\d{2}/)||[])[0]}); return {title:document.querySelector("#sl-ov h3").textContent, off:document.getElementById("ask-ok").disabled, first:ds[0], last:ds[ds.length-1], lo:Rules.addDays(S.day,2), hi:Rules.addDays(S.day,14)}})()');
    ok(q_a1.title === 'RESET DAY' && q_a1.off, 'date ask: its own sheet, Set and clear off until a day is picked', q_a1);
    ok(q_a1.first === q_a1.lo && q_a1.last <= q_a1.hi, 'date ask: only days 2 to 14 days ahead can be picked', q_a1);
    await shot('q-02-ask-date');
    const q_g0 = await js('S.gold');
    await js('Array.prototype.filter.call(document.querySelectorAll("#sl-ov .td-chip"),function(b){return /1 week/.test(b.textContent)})[0].click()');
    ok(await js('!document.getElementById("ask-ok").disabled && ASK.v === Rules.addDays(S.day,7)'), 'date ask: In 1 week turns Set and clear on');
    await js('document.getElementById("ask-ok").click()'); await wait(300);
    const q_a2 = await js('({fact:S.facts.resetDay, want:Rules.addDays(S.day,7), done:S.lines["x-l2"].done.pick, day:S.day, gold:S.gold, sweets:!!Q("x-sweets"), open:!!document.querySelector("#sl-ov .sl-sheet")})');
    ok(q_a2.fact === q_a2.want && q_a2.done === q_a2.day && q_a2.gold === q_g0 + 5 && !q_a2.open, 'Set and clear: the answer is kept, the step cleared with its reward, the sheet closed', q_a2);
    ok(!q_a2.sweets, 'the quest that starts on the reset day is not there before it');
    const q_t2 = await qlText();
    ok(/Reset day: /.test(q_t2) && /Change/.test(q_t2) && /Next step tomorrow/.test(q_t2), 'the line shows the answer with Change, and waits calmly for tomorrow', q_t2);
    await toLines(); await shot('q-03-line-waits');

    // a list, then (two days later) a pick from it; a later step shows the answer in its name
    await js('askOpen("l:x-l1:scout")');
    ok(await js('document.querySelectorAll("#sl-ov .ask-in").length === 3 && document.getElementById("ask-ok").disabled'), 'list ask: three fields, Set and clear off while empty');
    await js('var f=document.querySelectorAll("#sl-ov .ask-in"); ["Club North","Club South","Club East"].forEach(function(v,i){ f[i].value=v; f[i].dispatchEvent(new Event("input")); });');
    ok(await js('!document.getElementById("ask-ok").disabled'), 'list ask: on once a name is typed');
    await shot('q-04-ask-list');
    await js('document.getElementById("ask-ok").click()'); await wait(300);
    ok(await js('JSON.stringify(S.facts.clubs) === JSON.stringify(["Club North","Club South","Club East"]) && S.lines["x-l1"].done.scout === S.day'), 'list ask: the names are kept, step 1 cleared');
    noErrors('date and list asks');
    await daysPass(2);
    const q_n1 = await js('(function(){var tab=Array.prototype.filter.call(document.querySelectorAll(".sl-tab"),function(b){return /quests/.test(b.getAttribute("onclick"))})[0]; return {isNew:!!document.querySelector("#ql-win .ql-new"), dot:!!(tab && tab.querySelector(".sl-tab-badge"))}})()');
    const q_t3 = await qlText();
    ok(q_n1.isNew && q_n1.dot && /Compare them/.test(q_t3), '2 days later: step 2 is open, NEW, with a dot on Quests', q_n1);
    await toLines(); await shot('q-05-step-new');
    await js('askOpen("l:x-l1:compare")');
    ok(await js('document.querySelectorAll("#sl-ov .ask-pick .sl-mode").length === 3'), 'pick ask: the three names typed two days ago');
    await js('document.querySelectorAll("#sl-ov .ask-pick .sl-mode")[1].click()');
    await shot('q-06-ask-pick');
    await js('document.getElementById("ask-ok").click()'); await wait(300);
    const q_p1 = await js('({club:S.facts.club, gold:S.gold})');
    const q_t4 = await qlText();
    ok(q_p1.club === 'Club South' && /Your club: Club South/.test(q_t4), 'pick ask: the choice is kept and shown', q_t4);
    ok(/Sign up at Club South/.test(q_t4) && /Next step in 2 days/.test(q_t4), 'the next step has the answer in its name, and waits 2 days', q_t4);
    // Change: the same sheet with the answer, Save instead of Set and clear, no second reward
    await js('Array.prototype.filter.call(document.querySelectorAll("#ql-win .ql-ans"),function(r){return /Your club/.test(r.textContent)})[0].querySelector(".sl-link").click()');
    const q_c1 = await js('({change:!!(ASK && ASK.change), btn:document.getElementById("ask-ok").textContent, on:(document.querySelector("#sl-ov .ask-pick .is-on")||{}).textContent})');
    ok(q_c1.change && q_c1.btn === 'Save' && q_c1.on === 'Club South', 'Change: the sheet opens with the answer, the button says Save', q_c1);
    await js('var o=document.querySelector("#sl-ov .ask-pick").parentNode.querySelector("label.hb-f input"); o.value="My own club"; o.dispatchEvent(new Event("input")); document.getElementById("ask-ok").click();'); await wait(300);
    const q_c2 = await js('({club:S.facts.club, gold:S.gold, step:S.lines["x-l1"].done.compare, day:S.day})');
    ok(q_c2.club === 'My own club' && q_c2.gold === q_p1.gold && q_c2.step === q_c2.day, 'Change: another one typed, no second reward, the step stays done', q_c2);
    ok(/Sign up at My own club/.test(await qlText()), 'Change: the later step follows the new answer');
    noErrors('pick and Change');
    // two days later the step opens; a step left open for days says it costs nothing
    await daysPass(2);
    const q_t5 = await qlText();
    ok(/Sign up at My own club/.test(q_t5) && /NEW/.test(q_t5), '2 days later: step 3 is open', q_t5);
    ok(/a late step costs nothing/.test(q_t5), 'a step open for 3 days or more: a calm note, no penalty', q_t5);
    await toLines(); await shot('q-07-late-step');
    // the kitchen line: its last step waits for the day before the reset day; on the reset day the quest from that date comes
    await js('stepDone("x-l2")'); await wait(200);
    ok(/Next step in 2 days/.test(await qlText()), 'a step on an answered date (the day before): waits for it');
    await daysPass(3);
    ok(await js('!!Q("x-sweets") && /No sweets after dinner/.test(document.getElementById("sl-view").innerText)'), 'on the answered date the quest that starts then is on the Daily Quest');
    ok(!(await js('S.chests.some(function(c){return /quest line/.test(c.from)})')), 'no line chest before the last step');
    await js('stepDone("x-l2")'); await wait(300);
    const q_t6 = await qlText();
    ok(await js('S.chests.filter(function(c){return c.from === "the quest line Kitchen reset"}).length === 1') && /Line complete/.test(q_t6), 'the last step: line complete, a chest', q_t6);
    await toLines(); await shot('q-08-line-complete');
    noErrors('lines over days');

    // the First Measure: the number is the start of the real-life proof; a Change of it moves the start
    await js('askOpen("s:x-s4")');
    await js('var f=document.querySelector("#sl-ov .ask-in"); f.value="18"; f.dispatchEvent(new Event("input"));');
    await shot('q-09-first-measure');
    await js('document.getElementById("ask-ok").click()'); await wait(300);
    const q_m1 = await js('(function(){var s=S.start.filter(function(x){return x.id==="x-s4"})[0]; return {start:S.proof.start.push, now:S.proof.push, done:s.done, doneDay:s.doneDay, day:S.day, fact:S.facts.push}})()');
    ok(q_m1.start === 18 && q_m1.now === 18 && q_m1.done && q_m1.doneDay === q_m1.day && q_m1.fact === 18, 'First Measure: its number starts the real-life proof, the quest is cleared on its day', q_m1);
    await js('go("status")');
    ok(await js('/Push-ups in one set/.test(document.getElementById("sl-view").innerText)'), 'the proof panel has the push-ups row');
    await js('go("quests"); askOpen("s:x-s4"); var f=document.querySelector("#sl-ov .ask-in"); f.value="20"; f.dispatchEvent(new Event("input")); document.getElementById("ask-ok").click();'); await wait(300);
    ok(await js('S.proof.start.push === 20 && S.proof.push === 20'), 'a Change of the First Measure moves the start');
    // the Health starting quest ticks itself when the first numbers arrive
    await js('applyHealth([{ day: S.day, steps: 4321, sleep_min: 420 }])'); await wait(300);
    ok(await js('S.start.filter(function(s){return s.auto==="health"})[0].done'), 'the Health starting quest ticks itself when the first numbers arrive');
    // 14 days after the First Measure: "Measure again" asks for the number; the start stays, "now" moves
    await daysPass(14);
    ok(await js('!!Q("x-again") && /Measure again/.test(document.getElementById("sl-view").innerText)'), '14 days after the First Measure: Measure again is on the Daily Quest');
    const q_gA = await js('S.gold');
    await js('askOpen("q:x-again"); var f=document.querySelector("#sl-ov .ask-in"); f.value="25"; f.dispatchEvent(new Event("input")); document.getElementById("ask-ok").click();'); await wait(300);
    ok(await js('Q("x-again").done && S.proof.start.push === 20 && S.proof.push === 25') && await js('S.gold') === q_gA + 10, 'Measure again: cleared with its reward, the proof moves from 20 to 25');
    await shot('q-10-measure-again');
    ok(await js('!/Run with/.test(document.getElementById("sl-view").innerText) || Rules.lineState(PLAN.lines[0], S, S.day).complete'), 'a quest after a line only comes once the line is finished');
    noErrors('measures and Health');

    // a hidden project: the steps are typed on this phone and stay there; the game only knows how many
    await js('hbStart(); S.hb.tpl="project"; S.hb.real="Secret project name"; S.hb.cover="Cover project"; S.hb.step=3; drawHb(true);');
    await js('hbGo(1)');
    ok(await js('S.hb.step === 3'), 'project: Next waits until a step is typed');
    await js('var f=document.querySelectorAll("#sl-ov .hb-step"); f[0].value="Secret step one"; f[0].dispatchEvent(new Event("input")); f[1].value="Secret step two"; f[1].dispatchEvent(new Event("input"));');
    await js('hbAddStep()');
    await js('var f=document.querySelectorAll("#sl-ov .hb-step"); f[2].value="Secret step three"; f[2].dispatchEvent(new Event("input")); hbSet("gap","1"); Store.save(S);');
    ok(await js('document.querySelectorAll("#sl-ov .hb-step").length === 3 && localStorage.getItem("lrpg.t6.state").indexOf("Secret") < 0'), 'project: a third step field; nothing typed is in the game save');
    await shot('q-11-project-steps');
    await js('hbGo(1)');
    ok(await js('S.hb.step === 4 && /Secret step three/.test(document.getElementById("sl-ov").innerText)'), 'project: the check shows the steps');
    await shot('q-12-project-check');
    await js('hbSave()'); await wait(300);
    const q_pj = await js('({save:localStorage.getItem("lrpg.t6.state"), priv:localStorage.getItem("lrpg.t6.private"), txt:document.getElementById("sl-view").innerText, def:S.custom.filter(function(c){return c.tpl==="project"})[0]})');
    ok(q_pj.save.indexOf('Secret') < 0 && q_pj.save.indexOf('Cover project') >= 0, 'project: no real name or step in the game save, only the cover name');
    ok(q_pj.def && q_pj.def.kind === 'line' && q_pj.def.steps === 3 && q_pj.def.gap === 1 && !q_pj.def.name, 'project: the game knows 3 steps, 1 day apart', q_pj.def);
    ok(['Secret project name', 'Secret step one', 'Secret step two', 'Secret step three'].every(s => q_pj.priv.indexOf(s) >= 0), 'project: the real names are in the phone-only store');
    ok(/Cover project/.test(q_pj.txt) && /Step 1 of 3/.test(q_pj.txt) && !/Secret/.test(q_pj.txt), 'project: the screen shows the cover name and "Step 1 of 3"');
    await js('var v=document.getElementById("sl-view"), w=document.getElementById("ql-win"); if (w) { v.scrollTop = w.offsetTop - 20; }');
    await shot('q-13-project-line');
    // the PIN shows the real step names, and a remove link
    await js('togglePin()'); await wait(100);
    for (const k of '25802580') { await js('pinKey("' + k + '")'); await wait(80); }
    await wait(400);
    const q_pin = await js('({open:S.pinOpen, txt:document.getElementById("ql-win").innerText})');
    ok(q_pin.open && /Secret step one/.test(q_pin.txt) && /Secret project name/.test(q_pin.txt) && /remove/.test(q_pin.txt), 'PIN open: the real names of the project and its step, and remove', q_pin.open);
    await shot('q-14-project-pin');
    await js('stepDone(S.custom.filter(function(c){return c.tpl==="project"})[0].id)'); await wait(300);
    ok(/Next step tomorrow/.test(await qlText()) && /Secret step two/.test(await qlText()), 'project: step 1 done, step 2 opens tomorrow (1 day apart)');
    await js('removeAsk(S.custom.filter(function(c){return c.tpl==="project"})[0].id)');
    await js('Array.prototype.filter.call(document.querySelectorAll("#sl-ov button"),function(b){return b.textContent==="Remove"})[0].click()'); await wait(300);
    const q_rm = await js('({c:S.custom.some(function(c){return c.tpl==="project"}), priv:localStorage.getItem("lrpg.t6.private"), save:localStorage.getItem("lrpg.t6.state")})');
    ok(!q_rm.c && q_rm.priv.indexOf('Secret') < 0 && q_rm.save.indexOf('Cover project') < 0, 'remove: the project, its steps and its real names are gone');
    await js('if (S.pinOpen) { togglePin(); }');
    noErrors('hidden project');

    // ================= 6. the shop (job 113, 23 Dec): buy, try on, rank lock, fit-check rule, pets, titles, chests =================
    // A fresh hunter. FIT_PASS is set in the page to "everything passed", so the flows do not depend on today's fit check;
    // then one item is taken out of it, to see that an item that did not pass is never sold or shown.
    await open(web.url + '/index.html?ns=t7&nosw=1');
    await until('document.querySelector("#sl-awk-host .sl-awk")', 6000, 'awakening t7');
    await js('awk.name="Shopper"; awk.goal="STR"; awkDone();');
    await wait(400);
    const ALLPASS = 'window.FIT_PASS={};Object.keys(ITEMS).concat(Object.keys(PETS)).forEach(function(i){FIT_PASS[i]=true});';
    await js(ALLPASS + 'closeOv(); S.gold = 1000; shopTo("gear")');
    const s_0 = await js('({txt:document.getElementById("sl-view").innerText, bag:S.bag.slice(), title:S.title})');
    ok(/TRAINEE SET/.test(s_0.txt) && /Training Vest/.test(s_0.txt), 'shop: opens on his rank, the Trainee set (E)');
    ok(['shirt', 'cargo', 'runners', 'dagger'].every(i => s_0.bag.indexOf(i) >= 0) && s_0.title === 'new', 'shop: a new hunter owns the starter gear and the first title');
    await shot('shop-01-gear-E');
    await js('shopItem("vest")');
    ok(/Buy · 80/i.test(await js('document.getElementById("sl-ov").innerText')), 'shop: the Training Vest costs 80 Gold');
    await shot('shop-02-item');
    // try on: shown on the hunter, never equipped or owned until bought
    await js('tryOn("vest")'); await wait(200);
    const s_t = await js('({tab:S.tab, tryOn:SH.tryOn, chest:S.equip.chest, own:S.bag.indexOf("vest")>=0, txt:document.getElementById("sl-view").innerText})');
    ok(s_t.tab === 'inv' && s_t.tryOn === 'vest' && s_t.chest !== 'vest' && !s_t.own && /TRYING ON/.test(s_t.txt), 'try on: the Inventory with the vest on the hunter, not equipped, not owned', s_t);
    await shot('shop-03-try-on');
    await js('go("status")');
    ok(await js('SH.tryOn === null'), 'try on: leaving the Inventory takes it off again');
    await js('buy("vest")'); await wait(200);
    ok(await js('S.gold === 920 && S.bag.indexOf("vest") >= 0 && /Item bought/.test(document.getElementById("sl-ov").innerText)'), 'buy: −80 Gold, the vest is in the bag');
    await js('Array.prototype.filter.call(document.querySelectorAll("#sl-ov button"),function(b){return /Equip now/.test(b.textContent)})[0].click()'); await wait(300);
    ok(await js('S.equip.chest === "vest" && S.tab === "inv"'), 'buy: Equip now puts it on');
    ok(await js('localStorage.getItem("lrpg.t7.state").indexOf("\\"vest\\"") >= 0'), 'buy: saved on the phone');
    await js('buy("vest")');
    ok(await js('S.gold === 920'), 'buy: an item he owns is not sold twice');
    // the rank lock
    await js('shopTo("gear"); shopRank("S"); shopItem("mcrown")');
    ok(/Locked/i.test(await js('document.getElementById("sl-ov").innerText')), 'rank lock: S-Rank gear says Locked at level ' + await js('S.level'));
    await js('closeOv(); S.gold = 99999; buy("mcrown")');
    ok(await js('S.bag.indexOf("mcrown") < 0 && S.gold === 99999'), 'rank lock: it cannot be bought even with the gold');
    await shot('shop-04-locked-S');
    await js('closeOv(); shopRank("E"); buy("headband")');
    ok(await js('S.bag.indexOf("headband") < 0'), 'chest-only items are never sold');
    // Tino's rule: an item that did not pass the fit check is never shown or sold
    await js('delete FIT_PASS.hood; shopRank("E")');
    const s_f = await js('({txt:document.getElementById("sl-view").innerText})');
    await js('buy("hood")');
    ok(!/Hunter's Hood/.test(s_f.txt) && await js('S.bag.indexOf("hood") < 0'), 'fit check: the hood, taken out of FIT_PASS, is not shown and not sold');
    await js('FIT_PASS.hood = true');
    noErrors('shop gear');
    // pets
    await js('S.gold = 1000; shopTo("pets")');
    ok(/Gel Slime|Slime/.test(await js('document.getElementById("sl-view").innerText')), 'pets: the list shows');
    await js('buyPet("slime")'); await wait(200);
    const s_p = await js('({pets:S.pets.slice(), pet:S.pet, gold:S.gold, vit:gearOf("VIT")})');
    ok(s_p.pets.indexOf('slime') >= 0 && s_p.pet === 'slime' && s_p.gold === 900, 'pets: bought for 100 Gold, it follows him at once', s_p);
    ok(s_p.vit >= 2, 'pets: its VIT +1 adds to the vest\'s VIT +1', s_p);
    await js('buyPet("bat")');
    ok(await js('S.pets.indexOf("bat") < 0'), 'pets: an earned pet (the bat) is never sold');
    await shot('shop-05-pets');
    await js('go("inv")');
    ok(/COMPANION/.test(await js('document.getElementById("sl-view").innerText')) && /Slime/.test(await js('document.querySelector(".sh-pet").innerText')), 'Inventory: the COMPANION line names the pet');
    await shot('shop-06-inv-pet');
    await js('setPet(null)');
    ok(await js('S.pet === null && /No pet yet/.test(document.querySelector(".sh-pet").innerText)'), 'pets: sent home');
    noErrors('pets');
    // titles
    await js('S.level = 12; S.gold = 1000; go("status")');
    await js('document.querySelector(".sl-kv .sh-link").click()'); await wait(200);
    ok(await js('S.tab === "shop" && SH.tab === "titles"'), 'Status: the TITLE line opens the titles');
    await js('buyTitle("slayer")'); await wait(100);
    ok(await js('S.gold === 800 && S.title === "slayer"'), 'titles: Wolf Slayer bought for 200, in use at once', await js('[S.gold, S.title]'));
    await shot('shop-07-titles');
    await js('useTitle("new"); go("status")');
    ok(/The New Hunter|New/.test(await js('document.querySelector(".sl-kv").innerText')) && await js('S.title === "new"'), 'titles: switched back, Status shows it');
    await js('buyTitle("national")');
    ok(await js('S.titles.indexOf("national") < 0'), 'titles: an S-Rank title is locked at level 12');
    noErrors('titles');
    // Shop chests: one item he does not own, no gold, one of each a day
    await js('S.gold = 1000; shopTo("chests")');
    await shot('shop-08-chests');
    const nBag = await js('S.bag.length');
    await js('buyCrate(0)'); await wait(300);
    ok(/SUPPLY CRATE/.test(await js('document.getElementById("sl-ov").innerText')) && await js('S.gold === 880'), 'Supply Crate: −120 Gold, it opens');
    await shot('shop-09-crate-open');
    const ci = await js('S.chests.length - 1');
    await js('crack(' + ci + ')'); await wait(200);
    await shot('shop-10-crate-loot');
    await js('collect(' + ci + ', false)'); await wait(200);
    const s_c = await js('({n:S.bag.length, it:S.bag[S.bag.length-1], r:ITEMS[S.bag[S.bag.length-1]].r, gold:S.gold})');
    ok(s_c.n === nBag + 1 && (s_c.r === 'E' || s_c.r === 'D') && s_c.gold === 880, 'Supply Crate: an E or D item in the bag, no gold', s_c);
    await js('buyCrate(0)');
    ok(await js('S.gold === 880 && Rules.crateWhy(PLAN, S, CAT, "crate", FIT_PASS, S.day) === "tomorrow"'), 'Supply Crate: one a day');
    await js('buyCrate(1)');
    ok(await js('S.gold === 880'), 'Hunter\'s Cache: locked below C-Rank');
    // every chest kind opens, with its own name and colour
    const kinds = ['rank', 'start', 'streak', 'hard', 'crate', 'cache', 'vault'];
    for (const k of kinds) {
      await js('S.chests = [Rules.newChest("' + k + '", "C", "the test")]; go("inv"); openChest(0)'); await wait(200);
      const s_k = await js('({h:document.querySelector("#sl-ov .sl-win-title").innerText, st:document.getElementById("sl-chest").getAttribute("style")||"", col:CHESTS["' + k + '"].col, want:chestName(S.chests[0]).toUpperCase()})');
      ok(s_k.h === s_k.want && (!s_k.col || s_k.st.indexOf(s_k.col) >= 0), 'chest ' + k + ': "' + s_k.want + '"' + (s_k.col ? ' in ' + s_k.col : ''), s_k);
      await js('crack(0)'); await wait(150);
      await shot('shop-11-chest-' + k);
      await js('collect(0, false)'); await wait(150);
      ok(await js('S.chests.length === 0 && S.opened[0].kind === "' + k + '"'), 'chest ' + k + ': collected');
    }
    noErrors('shop chests');

    // ================= 4. side by side with the mockup =================
    if (MOCKUP) {
      const pairs = ['Status', 'Daily Quest', 'To-dos: side quests', 'New to-do: pick a date', 'Inventory: gear and 3D hunter', 'Shop: gear, E-Rank hunter with 340 Gold', 'Shop: pets', 'Shop: titles', 'Shop: chests (buy a Supply Crate)','Streak and Hard Mode', 'Settings', 'Penalty quest', 'Awakening (first open)'];
      for (const name of pairs) {
        await open(web.url + '/index.html?demo=1&nosw=1#ember');
        await until('window.S', 5000);
        const i = await js('JUMPS.findIndex(function(j){return j[0]===' + JSON.stringify(name) + '})');
        await js('jump(' + i + ')'); win.webContents.invalidate(); await wait(900);
        const a = await win.webContents.capturePage();
        await open('file:///' + MOCKUP.replace(/\\/g, '/') + '#ember');
        await wait(600);
        const mi = await js('JUMPS.findIndex(function(j){return j[0]===' + JSON.stringify(name) + '})');
        await js('jump(' + mi + ')'); win.webContents.invalidate(); await wait(900);
        const rect = await js('(function(){var r=document.getElementById("mk-screen").getBoundingClientRect();return {x:Math.round(r.x),y:Math.round(r.y),width:Math.round(r.width),height:Math.round(r.height)}})()');
        const b = await win.webContents.capturePage(rect.width > 0 ? rect : undefined);
        const slug = name.replace(/[^a-z]+/gi, '-').toLowerCase();
        fs.writeFileSync(path.join(OUT, 'cmp-' + slug + '-app.png'), a.toPNG());
        fs.writeFileSync(path.join(OUT, 'cmp-' + slug + '-mockup.png'), b.toPNG());
      }
      const rows = pairs.map(n => { const s = n.replace(/[^a-z]+/gi, '-').toLowerCase(); return '<h3>' + n + '</h3><div class=r><img src="cmp-' + s + '-app.png"><img src="cmp-' + s + '-mockup.png"></div>'; }).join('');
      fs.writeFileSync(path.join(OUT, 'compare.html'), '<!doctype html><meta charset=utf-8><title>App against mockup</title><style>body{background:#111;color:#ddd;font:14px system-ui}.r{display:flex;gap:16px}img{width:390px;border:1px solid #333}</style><h2>Left: the app (demo, Ember). Right: the mockup (Ember).</h2>' + rows);
      ok(true, 'side-by-side shots written');
    }
  } catch (e) {
    ok(false, 'test crashed: ' + (e && e.stack || e));
  }
  fs.writeFileSync(path.join(OUT, 'result.json'), JSON.stringify({ at: new Date().toISOString(), pass, fail, results }, null, 1));
  console.log((fail ? 'FAILED ' : 'ALL PASSED ') + pass + ' passed, ' + fail + ' failed. Shots: ' + OUT);
  web.close(); await srv.close();
  // the test's storage holds the plan when one was given: empty it now. The folder itself goes at the start of the next run
  // (Windows keeps it locked while Electron runs).
  try { await win.webContents.session.clearStorageData(); } catch (e) { }
  // leave at once: Electron's own shutdown of the off-screen window crashed with code 139 after the results were saved,
  // which hid the real exit code
  process.exit(fail ? 1 : 0);
});
