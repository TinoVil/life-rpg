// The app's "installed app" feel (Tino, 23 Dec: "the screen is scrollable, and sizable - dont want to zoom"), checked in a
// hidden browser window (Electron) with the demo hunter: no zoom, no page bounce, fields of 16 px or more, tap areas of 44 px,
// no text under 11 px, the toast, the penalty boxes and the Enter key. Screenshots for a look by eye.
// A computer cannot show everything: iOS's own zoom, bounce, keyboard and home bar only show on a real iPhone.
//   electron tools/test-feel.cjs [outDir]
// Keep outDir OUTSIDE the app folder (the app folder is public).
'use strict';
const { app, BrowserWindow } = require('electron');
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT = path.join(__dirname, '..');
const OUT = path.resolve(process.argv[2] || path.join(os.tmpdir(), 'lrpg-feel-out'));
const LOCK = path.join(os.tmpdir(), 'ns-gpu.lock');
const W = 390, H = 844;   // an iPhone screen in points

// one heavy window test at a time on this computer: wait for the lock file, hold it until the end, then remove it
function sleepSync(ms) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }
function alive(pid) { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } }
function takeLock() {
  const t0 = Date.now();
  while (Date.now() - t0 < 20 * 60 * 1000) {
    try { fs.writeFileSync(LOCK, process.pid + ' test-feel ' + new Date().toISOString(), { flag: 'wx' }); return true; } catch (e) { }
    try {
      // a lock left behind: by a script like this one whose process is gone, or anything older than 30 minutes
      const txt = fs.readFileSync(LOCK, 'utf8'), pid = parseInt(txt, 10), age = Date.now() - fs.statSync(LOCK).mtimeMs;
      if ((/^\d+ test-/.test(txt) && !alive(pid)) || age > 30 * 60 * 1000) { fs.rmSync(LOCK, { force: true }); continue; }
    } catch (e) { }
    sleepSync(2000);
  }
  return false;
}
function dropLock() { try { if (parseInt(fs.readFileSync(LOCK, 'utf8'), 10) === process.pid) { fs.rmSync(LOCK, { force: true }); } } catch (e) { } }
if (!takeLock()) { console.log('FAIL no test lock after 20 minutes: ' + LOCK); process.exit(2); }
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
app.commandLine.appendSwitch('touch-events', 'enabled');
fs.mkdirSync(OUT, { recursive: true });

const results = [];
let pass = 0, fail = 0, errors = [];
function ok(c, msg, extra) { if (c) { pass++; } else { fail++; } results.push({ ok: !!c, msg, extra }); console.log((c ? 'ok   ' : 'FAIL ') + msg + (extra && !c ? ' ' + JSON.stringify(extra) : '')); }
const wait = ms => new Promise(r => setTimeout(r, ms));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.vrm': 'application/octet-stream' };
// no online store: the demo needs none
const CONFIG = 'window.LRPG_CONFIG = ' + JSON.stringify({ url: '', anon: '', vapid: '', shortcut: 'Life RPG Health' }) + ';';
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
// helpers inside the page
const HELP = `window.__feel = {
  vis: function (el) { var r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility !== 'hidden'; },
  // the touch area: the element, or its ::after / ::before when that is a bigger invisible box (the inset counts from inside the border)
  touch: function (el) {
    var r = el.getBoundingClientRect(), s = getComputedStyle(el), w = r.width, h = r.height;
    var pw = r.width - parseFloat(s.borderLeftWidth) - parseFloat(s.borderRightWidth), ph = r.height - parseFloat(s.borderTopWidth) - parseFloat(s.borderBottomWidth);
    ['::after', '::before'].forEach(function (pe) {
      var a = getComputedStyle(el, pe);
      if (a.position !== 'absolute' || !a.content || a.content === 'none' || a.content === 'normal') { return; }
      if (a.top === 'auto' || a.bottom === 'auto' || a.left === 'auto' || a.right === 'auto') { return; }
      w = Math.max(w, pw - parseFloat(a.left) - parseFloat(a.right)); h = Math.max(h, ph - parseFloat(a.top) - parseFloat(a.bottom));
    });
    return { w: Math.round(w * 10) / 10, h: Math.round(h * 10) / 10 };
  },
  name: function (el) { var c = typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\\s+/).join('.') : el.tagName.toLowerCase(); return c + ' "' + (el.textContent || el.getAttribute('aria-label') || '').trim().replace(/\\s+/g, ' ').slice(0, 26) + '"'; },
  small: function (sel) {
    var out = [];
    Array.prototype.forEach.call(document.querySelectorAll(sel), function (el) {
      if (!__feel.vis(el) || el.closest('.mk-demo-pill,.mk-side')) { return; }
      var t = __feel.touch(el);
      if (t.h < 44 || t.w < 40) { out.push(__feel.name(el) + ' ' + t.w + 'x' + t.h); }
    });
    return out;
  },
  fields: function () {
    var out = [], n = 0;
    Array.prototype.forEach.call(document.querySelectorAll('input,textarea,select'), function (el) {
      if (/^(checkbox|radio|file|hidden|range|color)$/.test(el.type) || !__feel.vis(el)) { return; }
      n++;
      var f = parseFloat(getComputedStyle(el).fontSize);
      if (f < 16) { out.push(__feel.name(el) + ' ' + f + 'px'); }
    });
    return { n: n, bad: out };
  },
  tiny: function () {
    var out = {}, w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      var t = w.currentNode, el = t.parentElement;
      if (!t.nodeValue.trim() || !el || el.closest('.mk-demo-pill,.mk-side,script,style,svg') || !__feel.vis(el)) { continue; }
      var f = parseFloat(getComputedStyle(el).fontSize);
      if (f < 11) { out[__feel.name(el) + ' ' + f + 'px'] = 1; }
    }
    return Object.keys(out);
  }
};`;
// only what a finger can reach: the Awakening when it is open, else an open window, else the page and the tabs
const TAPS_VIEW = '#sl-view button, #sl-view a[href], #sl-view [onclick], #sl-tabs button';
const TAPS_OV = '#sl-ov button, #sl-ov a[href], #sl-ov [onclick]';
const TAPS_AWK = '#sl-awk-host button';
const TAPS = "(document.querySelector('#sl-awk-host .sl-awk') ? " + JSON.stringify(TAPS_AWK) + " : (document.getElementById('sl-ov').classList.contains('is-on') ? " + JSON.stringify(TAPS_OV) + ' : ' + JSON.stringify(TAPS_VIEW) + '))';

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
  await wait(450);
  const img = await win.webContents.capturePage();
  fs.writeFileSync(path.join(OUT, name + '.png'), img.toPNG());
}
function noErrors(label) { const e = errors.slice(); errors = []; ok(e.length === 0, 'no errors: ' + label, e.slice(0, 3)); }

app.whenReady().then(async () => {
  const web = await serve();
  win = new BrowserWindow({ show: false, width: W, height: H, useContentSize: true, webPreferences: { backgroundThrottling: false, offscreen: true } });
  win.webContents.setFrameRate(30);
  win.webContents.focus();
  win.webContents.on('console-message', (e, level, message, line, source) => { if (level >= 3) { errors.push(message + ' @' + String(source).split('/').pop() + ':' + line); } });
  win.webContents.on('render-process-gone', (e, d) => errors.push('renderer gone ' + d.reason));
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (e, u) => { if (!u.startsWith(web.url)) { e.preventDefault(); } });
  win.webContents.on('dom-ready', () => win.webContents.executeJavaScript('window.confirm=function(){return true};window.alert=function(){};').catch(() => { }));

  try {
    await open(web.url + '/index.html?demo=1&nosw=1');
    await until('window.S && document.getElementById("sl-view").innerText.length > 50', 8000, 'demo render');
    await js(HELP + ';true');
    const iw = await js('window.innerWidth');
    ok(Math.abs(iw - W) <= 4, 'the window is about ' + W + ' px wide, like an iPhone', iw);

    // ================= 1. the page cannot zoom or bounce =================
    const vp = await js('document.querySelector("meta[name=viewport]").content');
    ok(/maximum-scale=1/.test(vp) && /user-scalable=no/.test(vp) && /viewport-fit=cover/.test(vp), 'viewport: no zoom, and it fills the screen', vp);
    const st = await js(`(function () {
      var h = document.documentElement, b = document.body, v = document.getElementById('sl-view'), t = document.getElementById('sl-tabs'), btn = v.querySelector('button');
      function c(el, p) { return getComputedStyle(el).getPropertyValue(p); }
      return { hT: c(h, 'touch-action'), bT: c(b, 'touch-action'), vT: c(v, 'touch-action'), btnT: btn ? c(btn, 'touch-action') : '', tabsT: c(t, 'touch-action'),
        hO: c(h, 'overscroll-behavior-y'), bO: c(b, 'overscroll-behavior-y'), vO: c(v, 'overscroll-behavior-y'),
        bU: c(b, 'user-select') || c(b, '-webkit-user-select'), hOv: c(h, 'overflow-y'), bOv: c(b, 'overflow-y'), appPos: c(document.querySelector('.app'), 'position') };
    })()`);
    ok(st.hT === 'pan-x pan-y' && st.bT === 'pan-x pan-y' && st.vT === 'pan-x pan-y' && st.btnT === 'pan-x pan-y', 'touch-action is pan only (html, body, the quest list, a button): a pinch or a double tap never zooms', st);
    ok(st.tabsT === 'none', 'the tab bar does not move under a finger', st.tabsT);
    ok(st.hO === 'none' && st.bO === 'none' && st.vO === 'contain', 'no page bounce: html and body none, the quest list keeps its own', st);
    ok(st.hOv === 'hidden' && st.bOv === 'hidden' && st.appPos === 'fixed', 'the page itself never scrolls: the app frame is fixed', st);
    ok(st.bU === 'none', 'a long press selects no text', st.bU);
    const gs = await js(`(function () { var r = {}; ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (n) { var e = new Event(n, { bubbles: true, cancelable: true }); document.getElementById('sl-view').dispatchEvent(e); r[n] = e.defaultPrevented; }); return r; })()`);
    ok(gs.gesturestart && gs.gesturechange && gs.gestureend, 'iOS pinch gestures are cancelled', gs);
    const tm = await js(`(function () {
      if (typeof Touch === 'undefined' || typeof TouchEvent === 'undefined') { return null; }
      function ev(el, n) { var ts = []; for (var i = 0; i < n; i++) { ts.push(new Touch({ identifier: i + 1, target: el, clientX: 100 + i * 40, clientY: 300 })); }
        var e = new TouchEvent('touchmove', { bubbles: true, cancelable: true, touches: ts, targetTouches: ts, changedTouches: ts }); el.dispatchEvent(e); return e.defaultPrevented; }
      var v = document.getElementById('sl-view'), cv = document.createElement('canvas'); v.appendChild(cv);
      var r = { two: ev(v, 2), one: ev(v, 1), canvas: ev(cv, 2) }; cv.remove(); return r;
    })()`);
    if (tm) { ok(tm.two === true && tm.one === false && tm.canvas === false, 'two fingers never pinch the page; one finger still scrolls; the hunter keeps his touches', tm); }
    else { ok(true, 'touch events not available in this window: the two-finger check is skipped'); }
    const css = fs.readFileSync(path.join(ROOT, 'css', 'app.css'), 'utf8');
    ok(/-webkit-text-size-adjust:100%/.test(css) && /-webkit-touch-callout:none/.test(css), 'the iOS-only rules are in the style sheet (text size, long-press menu)');
    // after the keyboard closes the app is put back at the top
    // (a hidden window may move the focus without firing focus events; then the event is sent by hand, as iOS sends it)
    const fo = await js(`new Promise(function (res) { var i = document.createElement('input'), fired = 0; document.body.appendChild(i);
      document.addEventListener('focusout', function f() { fired++; document.removeEventListener('focusout', f); });
      document.documentElement.style.overflow = 'visible'; document.body.style.overflow = 'visible'; var pad = document.createElement('div'); pad.style.height = '3000px'; document.body.appendChild(pad);
      i.focus(); window.scrollTo(0, 400); var before = window.scrollY; i.blur();
      var real = fired > 0; if (!real) { i.dispatchEvent(new FocusEvent('focusout', { bubbles: true })); }
      setTimeout(function () { var after = window.scrollY; i.remove(); pad.remove(); document.documentElement.style.overflow = ''; document.body.style.overflow = ''; window.scrollTo(0, 0); res({ realEvent: real, before: before, after: after }); }, 300); })`);
    ok(fo.before > 0 && fo.after === 0, 'after the keyboard closes, the app is scrolled back to the top', fo);
    noErrors('no zoom, no bounce');

    // ================= 2. every screen: fields, tap areas, text sizes =================
    const screens = [
      ['quests', 'closeOv(); go("quests")', 'feel-01-quests'],
      ['status', 'closeOv(); go("status")', 'feel-02-status'],
      ['inventory', 'closeOv(); go("inv")', 'feel-15-inventory'],
      ['shop gear', 'closeOv(); shopTo("gear")', 'feel-16-shop-gear'],
      ['shop gear S', 'closeOv(); richHunter(); shopTo("gear")', null],
      ['shop item', 'shopItem("sword")', 'feel-17-shop-item'],
      ['shop try on', 'closeOv(); tryOn("sword")', 'feel-18-shop-try-on'],
      ['shop pets', 'closeOv(); S.pets = ["slime"]; S.pet = "slime"; shopTo("pets")', 'feel-19-shop-pets'],
      ['shop titles', 'closeOv(); shopTo("titles")', null],
      ['shop chests', 'closeOv(); shopTo("chests")', 'feel-20-shop-chests'],
      ['chest open', 'closeOv(); S.chests.push(Rules.newChest("vault", "S", "the Shop", { gold: 0, nogold: true })); go("inv"); openChest(S.chests.length - 1)', null],
      ['settings', 'go("status"); openSettings()', 'feel-03-settings'],
      ['sign-in', 'openSignIn()', 'feel-04-sign-in'],
      ['streak', 'closeOv(); openStreak()', null],
      ['health', 'closeOv(); openSync()', null],
      ['rename', 'closeOv(); go("quests"); S.pinOpen = true; render(); renameAsk("h1")', 'feel-05-rename'],
      ['to-do', 'closeOv(); S.pinOpen = false; go("quests"); tdStart(); tdSet("when", "pick")', 'feel-06-todo-sheet'],
      ['builder 1', 'closeOv(); hbStart()', null],
      ['builder 2', 'hbSet("tpl", "count"); hbGo(1)', null],
      ['builder 3', 'hbGo(1)', 'feel-07-builder'],
      ['builder 4', 'hbGo(1)', null],
      ['proof log', 'closeOv(); go("status"); proofLog("push")', null],
      ['craving', 'closeOv(); go("quests"); craving()', null],
      ['penalty window', 'closeOv(); showPenalty(true)', 'feel-08-penalty-window'],
      ['penalty quest', 'closeOv(); go("quests"); penGoal(0, true)', 'feel-09-penalty-quest'],
      ['awakening 0', 'reset(); closeOv(); startAwk(false)', null],
      ['awakening 1', 'awk.step = 1; drawAwk()', 'feel-10-awakening-name'],
      ['awakening 4', 'awk.step = 4; drawAwk()', 'feel-11-awakening-numbers'],
      ['awakening 5', 'awk.step = 5; drawAwk()', null]
    ];
    let fieldsSeen = 0;
    for (const [name, code, file] of screens) {
      await js(code);
      await wait(400);
      const f = await js('__feel.fields()');
      fieldsSeen += f.n;
      ok(f.bad.length === 0, 'fields of 16 px or more: ' + name + ' (' + f.n + ' fields)', f.bad);
      const small = await js('__feel.small(' + TAPS + ')');
      ok(small.length === 0, 'tap areas at least 44 px high and 40 px wide: ' + name, small);
      const tiny = await js('__feel.tiny()');
      ok(tiny.length === 0, 'no text under 11 px: ' + name, tiny);
      if (file) { await shot(file); }
      noErrors(name);
    }
    ok(fieldsSeen >= 10, 'fields checked on the screens: ' + fieldsSeen);
    // the bigger slot names still fit inside their gear slots
    await js('closeOv(); go("inv")'); await wait(300);
    const sl = await js(`Array.prototype.filter.call(document.querySelectorAll('.eq-slot small'), function (s) { return s.getBoundingClientRect().width > s.parentElement.getBoundingClientRect().width - 2; }).map(function (s) { return s.textContent; })`);
    ok(sl.length === 0 && await js('document.querySelectorAll(".eq-slot small").length') === 10, 'the slot names fit inside the gear slots', sl);
    await js('awk = null; drawAwk(); closeOv(); reset(); go("quests")');

    // ================= 3. the penalty boxes =================
    await js('showPenalty(true); closeOv(); go("quests")');
    await wait(200);
    const pb = await js(`(function () { var rows = document.querySelectorAll('.sl-win.is-red .ap-pen-goal');
      return { n: rows.length, inputs: document.querySelectorAll('.sl-win.is-red input[type=checkbox]').length, h: rows.length ? Math.round(rows[0].getBoundingClientRect().height) : 0, goals: S.pen.goals.length }; })()`);
    ok(pb.n === pb.goals && pb.n > 0 && pb.inputs === 0, 'penalty goals are drawn boxes, no web checkboxes', pb);
    ok(pb.h >= 44, 'a penalty goal row is at least 44 px high', pb.h);
    await js('document.querySelectorAll(".sl-win.is-red .ap-pen-goal")[0].click()');
    ok(await js('S.pen.goals[0].done === true && document.querySelectorAll(".sl-win.is-red .ap-pen-goal")[0].classList.contains("is-on") && document.querySelectorAll(".sl-win.is-red .ap-pen-goal")[0].getAttribute("aria-checked") === "true"'), 'tapping a penalty goal ticks it');
    await js('document.querySelectorAll(".sl-win.is-red .ap-pen-goal")[0].click()');
    ok(await js('S.pen.goals[0].done === false'), 'tapping it again takes the tick off');
    await js('for (var i = 0; i < S.pen.goals.length; i++) { document.querySelectorAll(".sl-win.is-red .ap-pen-goal")[i].click(); }');
    ok(await js('S.pen.goals.every(function (g) { return g.done; })'), 'every goal can be ticked by tapping');
    await shot('feel-12-penalty-ticked');
    await js('penDone(); reset(); closeOv();');
    noErrors('penalty boxes');

    // ================= 4. the toast =================
    await js('go("quests"); toast("+15 EXP · +10 GOLD")');
    await wait(100);
    const tp = await js(`(function () { var t = document.getElementById('sl-toast').getBoundingClientRect(), h = document.querySelector('#sl-view .sl-head').getBoundingClientRect(), s = document.getElementById('mk-screen').getBoundingClientRect();
      return { top: Math.round(t.top), headBottom: Math.round(h.bottom), left: Math.round(t.left), right: Math.round(t.right), sl: Math.round(s.left), sr: Math.round(s.right) }; })()`);
    ok(tp.top >= tp.headBottom, 'the toast sits under the header row, not over the page title', tp);
    await shot('feel-13-toast');
    await js('toast("STARTING QUESTS DONE · CHEST · AND A VERY LONG MESSAGE THAT MUST WRAP ON A PHONE")');
    await wait(100);
    const tw = await js(`(function () { var t = document.getElementById('sl-toast').getBoundingClientRect(), s = document.getElementById('mk-screen').getBoundingClientRect();
      return { left: Math.round(t.left), right: Math.round(t.right), h: Math.round(t.height), sl: Math.round(s.left), sr: Math.round(s.right) }; })()`);
    ok(tw.left >= tw.sl + 10 && tw.right <= tw.sr - 10 && tw.h > 30, 'a long toast wraps inside the screen', tw);
    await js('toast("OLD MESSAGE"); sheet("TEST", "<p class=sl-sys>A new window</p>")');
    ok(await js('!document.getElementById("sl-toast").classList.contains("is-on")'), 'a new window takes an old toast away');
    await js('toast("CHECK THIS"); sheet("TEST", "<p class=sl-sys>The same window again</p>", true)');
    ok(await js('document.getElementById("sl-toast").classList.contains("is-on")'), 'the same window drawn again keeps its toast');
    await js('closeOv()');
    noErrors('toast');

    // ================= 5. the Enter key =================
    await js('go("quests"); S.pinOpen = true; render(); renameAsk("h1")');
    const rn = await js(`(function () { var i = document.getElementById('ap-rn'); var hint = i.getAttribute('enterkeyhint'); i.value = 'Enter test name';
      i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      return { hint: hint, saved: Store.priv.names.h1, open: document.getElementById('sl-ov').classList.contains('is-on') }; })()`);
    ok(rn.hint === 'done' && rn.saved === 'Enter test name' && !rn.open, 'rename: the keyboard says Done, and Enter saves', rn);
    await js('S.pinOpen = false; tdStart()');
    const td = await js(`(function () { var i = document.querySelector('#sl-ov .sl-field'); i.focus(); var hint = i.getAttribute('enterkeyhint'); var n = S.todos.length;
      i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      return { hint: hint, focused: document.activeElement === i, added: S.todos.length - n, open: document.getElementById('sl-ov').classList.contains('is-on') }; })()`);
    ok(td.hint === 'done' && !td.focused && td.added === 0 && td.open, 'to-do name: Enter closes the keyboard and keeps the sheet, so the day can still be picked', td);
    await js('closeOv(); startAwk(false); awk.step = 1; drawAwk()');
    const aw = await js(`(function () { var i = document.querySelector('#sl-awk-host .sl-field'); var hint = i.getAttribute('enterkeyhint'); i.value = 'Kai'; i.dispatchEvent(new Event('input'));
      i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      return { hint: hint, step: awk.step }; })()`);
    ok(aw.hint === 'next' && aw.step === 2, 'Awakening name: the keyboard says Next, and Enter goes on', aw);
    await js('awk = null; drawAwk(); reset(); closeOv()');
    noErrors('Enter key');

    // ================= 6. blue look: the same rules =================
    await open(web.url + '/index.html?demo=1&nosw=1&look=blue#blue');   // a new address, so the page really loads again
    await until('window.S && document.documentElement.getAttribute("data-th") === "blue"', 6000, 'blue');
    await js(HELP + ';true');
    await js('go("quests")'); await wait(300);
    const blue = { small: await js('__feel.small(' + TAPS + ')'), fields: (await js('__feel.fields()')).bad, sys: await js('getComputedStyle(document.documentElement).getPropertyValue("--sys").trim()') };
    ok(blue.sys === '#3ec6ff' && blue.small.length === 0 && blue.fields.length === 0, 'blue look: the same tap areas and fields', blue);
    await shot('feel-14-quests-blue');
    await js('localStorage.removeItem("lrpg.look")');
    noErrors('blue look');
  } catch (e) {
    ok(false, 'test crashed: ' + (e && e.stack || e));
  }
  fs.writeFileSync(path.join(OUT, 'result.json'), JSON.stringify({ at: new Date().toISOString(), pass, fail, results }, null, 1));
  console.log((fail ? 'FAILED ' : 'ALL PASSED ') + pass + ' passed, ' + fail + ' failed. Shots: ' + OUT);
  web.close();
  try { await win.webContents.session.clearStorageData(); } catch (e) { }
  // leave at once: Electron's own shutdown of the off-screen window can crash (code 139) after the results are saved
  dropLock();
  process.exit(fail ? 1 : 0);
});
