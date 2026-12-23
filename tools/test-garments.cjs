// The shop's 25 new clothing items on the hunter (job 113, js/garments.js), in a hidden Electron window.
//   electron tools/test-garments.cjs [outDir] [ids,to,show] [pictures|numbers]
// Pictures through window.Hero.fitCheck: each new item alone and each rank's clothing together (and mixes that test the
// layers the design warns about), front, side and back, in the idle pose and the equip pose: one sheet per look.
// It also measures poke-through, sinking and hiding the way tools/fitcheck.cjs does, in fewer poses, as a first look.
// The real check, which decides what the app may show (js/fit-pass.js), is still tools/fitcheck.cjs.
// outDir (default: test-out-garments next to the app folder) gets sheet-*.png, result.json and run.log.
// Keep outDir OUTSIDE the app folder (the app folder is public).
'use strict';
const { app, BrowserWindow } = require('electron');
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2).filter(function (a) { return !/^--/.test(a) && !/test-garments\.cjs$/.test(a) && a !== '.'; });
const OUT = path.resolve(args[0] || path.join(ROOT, '..', 'test-out-garments'));
const ONLY = args[1] && args[1] !== 'all' ? args[1].split(',') : null;
const PART = args[2] || 'both';
const LOCK = path.join(os.tmpdir(), 'ns-gpu.lock');

// one heavy window test at a time on this computer: wait for the lock file, hold it until the end, then remove it
function sleepSync(ms) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }
function alive(pid) { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } }
function takeLock() {
  const t0 = Date.now();
  while (Date.now() - t0 < 30 * 60 * 1000) {
    try { fs.writeFileSync(LOCK, process.pid + ' test-garments ' + new Date().toISOString(), { flag: 'wx' }); return true; } catch (e) { }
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
fs.mkdirSync(OUT, { recursive: true });
const LOG = path.join(OUT, 'run.log');
fs.writeFileSync(LOG, 'start ' + new Date().toISOString() + '\n');
function log(s) { fs.appendFileSync(LOG, s + '\n'); console.log(s); }
if (!takeLock()) { log('FAIL no test lock after 30 minutes: ' + LOCK); process.exit(2); }
process.on('exit', dropLock);
// profile folders of earlier runs (Windows keeps a run's own folder locked until Electron has quit): only old ones go
for (const d of fs.readdirSync(os.tmpdir())) {
  if (!/^lrpg-profile-/.test(d)) { continue; }
  const p = path.join(os.tmpdir(), d);
  try { if (Date.now() - fs.statSync(p).mtimeMs > 10 * 60 * 1000) { fs.rmSync(p, { recursive: true, force: true }); } } catch (e) { }
}
app.setPath('userData', fs.mkdtempSync(path.join(os.tmpdir(), 'lrpg-profile-')));
app.commandLine.appendSwitch('disable-http-cache');

// ---------- what is looked at ----------
const NEW = { vest: 'chest', track: 'legs', hightops: 'feet', sjacket: 'chest', lgloves: 'hands', trail: 'legs', tboots: 'feet', bracers: 'hands', gcape: 'back',
  sleggings: 'legs', sboots: 'feet', ecuirass: 'chest', efists: 'hands', egreaves: 'legs', eboots: 'feet', ecape: 'back', mmail: 'chest', mhands: 'hands',
  mlegs: 'legs', mboots: 'feet', mmantle: 'back', windrun: 'feet', stormbr: 'hands', wraith: 'legs', dragon: 'chest' };
const OLD = { hood: 'head', helm: 'head', shirt: 'chest', plate: 'chest', coat: 'chest', wraps: 'hands', gaunt: 'hands', cargo: 'legs', greaves: 'legs', runners: 'feet', boots: 'feet', cloak: 'back' };
const SLOT = Object.assign({}, OLD, NEW);
const RIGID = { helm: 1 };
const SETS = {
  'E-Rank': ['hood', 'vest', 'wraps', 'track', 'hightops'],
  'D-Rank': ['sjacket', 'lgloves', 'trail', 'tboots'],
  'C-Rank': ['helm', 'plate', 'bracers', 'greaves', 'boots', 'gcape'],
  'B-Rank': ['coat', 'gaunt', 'sleggings', 'sboots'],
  'A-Rank': ['ecuirass', 'efists', 'egreaves', 'eboots', 'ecape'],
  'S-Rank': ['mmail', 'mhands', 'mlegs', 'mboots', 'mmantle'],
  'chest only': ['dragon', 'stormbr', 'wraith', 'windrun', 'cloak'],
  // the layers the design warns about: boots to the knee under leg plates, the long skirts over leg plates, capes over coats
  'mix regalia, plates, tall boots': ['hood', 'mmail', 'bracers', 'egreaves', 'mboots', 'cloak'],
  'mix dragonscale, greaves, boots': ['dragon', 'gaunt', 'greaves', 'boots', 'gcape'],
  'mix coat, legplates, tall boots': ['coat', 'efists', 'mlegs', 'mboots', 'ecape'],
  'mix shirt over new trousers': ['shirt', 'lgloves', 'track', 'windrun'],
  'mix plate over new trousers': ['plate', 'stormbr', 'sleggings', 'tboots', 'mmantle'],
  'mix hood over the cuirass': ['hood', 'ecuirass', 'mhands', 'wraith', 'sboots', 'cloak'],
  'mix vest, cargo, runners': ['vest', 'cargo', 'runners', 'bracers'],
  'mix jacket, greaves, boots': ['sjacket', 'efists', 'greaves', 'eboots']
};
const POSES = [{ n: 'idle 0.0 s', t: 0, p: 0 }, { n: 'idle 5.2 s', t: 5.2, p: 0 }, { n: 'equip half', t: 0, p: 0.5 }, { n: 'equip peak', t: 0, p: 1 }];
const ANGLES = [{ n: 'front', a: 0 }, { n: 'three-quarter', a: -0.6 }, { n: 'side', a: Math.PI / 2 }, { n: 'back', a: Math.PI }];
const VIEWS = [{ n: 'front', t: 0, p: 0, a: 0 }, { n: 'side', t: 0, p: 0, a: Math.PI / 2 }, { n: 'back', t: 0, p: 0, a: Math.PI },
  { n: 'equip front', t: 0, p: 1, a: 0 }, { n: 'equip side', t: 0, p: 1, a: Math.PI / 2 }, { n: 'equip back', t: 0, p: 1, a: Math.PI }];
const LIMITS = { poke: 0.005, pokeMinPx: 12, hidden: 0.2, hiddenMinPx: 150, layerMm: 30, sunk: 0.3, sunkMm: 50 };
const W = 200, H = 320, SW = 300, SH = 480;

// which items may cover which, by design: read from tools/fitcheck.cjs, so both use the same layers
function loadDesign() {
  const src = fs.readFileSync(path.join(__dirname, 'fitcheck.cjs'), 'utf8');
  const a = src.indexOf('const DESIGN = {'), b = src.indexOf('\n// every pose and animation', a);
  if (a < 0 || b < 0) { log('DESIGN not found in fitcheck.cjs'); return {}; }
  try { return new Function(src.slice(a, b) + '\nreturn DESIGN;')(); } catch (e) { log('DESIGN not read: ' + e.message); return {}; }
}
const DESIGN = loadDesign();
function outerOf(x) { return Object.keys(DESIGN).filter(function (o) { return DESIGN[o].indexOf(x) >= 0; }); }
function eqOf(ids) {
  const e = { head: null, chest: null, hands: null, legs: null, feet: null, back: null, main: null, off: null, neck: null, ring: null };
  ids.forEach(function (id) { e[SLOT[id]] = id; });
  return e;
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.vrm': 'application/octet-stream', '.png': 'image/png', '.json': 'application/json', '.svg': 'image/svg+xml' };
// the page: only the hunter (so the test does not depend on fit.html)
const PAGE = '<!doctype html><html><head><meta charset="utf-8"><title>garments</title>' +
  '<script type="importmap">{ "imports": { "three": "./vendor/three/three.module.js", "three/addons/": "./vendor/three/addons/", "@pixiv/three-vrm": "./vendor/three-vrm/three-vrm.module.js" } }</script>' +
  '</head><body style="margin:0;background:#05070c"><div id="stage" style="width:400px;height:600px"></div>' +
  '<script>window.heroReady=function(){window.Hero.attach(document.getElementById("stage"),null);};</script>' +
  '<script type="module" src="js/hunter.js"></script></body></html>';
function serve() {
  return new Promise(function (res) {
    const srv = http.createServer(function (req, rsp) {
      const u = decodeURIComponent(req.url.split('?')[0]);
      if (u === '/' || u === '/__garments.html') { rsp.writeHead(200, { 'Content-Type': 'text/html', 'Cache-Control': 'no-store' }); rsp.end(PAGE); return; }
      const f = path.normalize(path.join(ROOT, u));
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); rsp.end(); return; }
      rsp.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(f).pipe(rsp);
    });
    srv.listen(0, '127.0.0.1', function () { res(srv); });
  });
}

let win;
const errors = [];
const js = function (code) { return win.webContents.executeJavaScript(code, true); };
const wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
function fileName(s) { return s.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase(); }

// one picture of the look in one view, as a data URL
async function view(ids, v) {
  win.webContents.invalidate();
  return js('(function(){var F=window.Hero.fitCheck;F.set(' + JSON.stringify(eqOf(ids)) + ');F.pose(' + v.t + ',' + v.p + ',' + v.a + ');return F.shot(' + SW + ',' + SH + ');})()');
}
// all six views side by side in one picture
async function sheet(ids, file) {
  const urls = [];
  for (const v of VIEWS) { urls.push(await view(ids, v)); }
  const url = await js('(function(us,w,h){return new Promise(function(res){var cv=document.createElement("canvas");cv.width=w*us.length;cv.height=h;var g=cv.getContext("2d");var n=0;' +
    'us.forEach(function(u,i){var im=new Image();im.onload=function(){g.drawImage(im,i*w,0);if(++n===us.length){res(cv.toDataURL("image/png"));}};im.src=u;});});})(' + JSON.stringify(urls) + ',' + SW + ',' + SH + ')');
  fs.writeFileSync(path.join(OUT, file), Buffer.from(url.split(',')[1], 'base64'));
}
// one composition in one pose and angle: the id map, depths, and the poke-through of each skinned item
async function measure(ids, P, A) {
  const OU = {};
  ids.forEach(function (i) { OU[i] = outerOf(i); });
  const skinned = ids.filter(function (i) { return !RIGID[i]; });
  return js('(function(){var F=window.Hero.fitCheck;F.set(' + JSON.stringify(eqOf(ids)) + ');F.pose(' + P.t + ',' + P.p + ',' + A.a + ');' +
    'var r=F.ids(' + W + ',' + H + ');var out={count:r.count,map:Array.from(r.px),dep:Array.from(r.dep),poke:{},names:F.idNames()};var OU=' + JSON.stringify(OU) + ';' +
    JSON.stringify(skinned) + '.forEach(function(i){out.poke[i]=F.poke(i,' + W + ',' + H + ',OU[i]);});return out;})()');
}
// how much of the item (worn alone) the body hides from close by, as tools/fitcheck.cjs measures it
async function sunkOf(id, m) {
  const nb = await js('(function(){var F=window.Hero.fitCheck;var r=F.noBody(' + JSON.stringify(id) + ',' + W + ',' + H + ');return {px:r.px,dep:Array.from(r.dep)};})()');
  if (!nb || nb.px < 60) { return null; }
  const k = m.names.indexOf(id) + 1;
  let lost = 0;
  for (let i = 0; i < nb.dep.length; i++) {
    if (m.map[i] === k || nb.dep[i] === 0) { continue; }
    if (nb.dep[i] - m.dep[i] < LIMITS.sunkMm) { lost++; }
  }
  return Math.max(0, 1 - (nb.px - lost) / nb.px);
}

async function main() {
  const srv = await serve();
  const port = srv.address().port;
  // off-screen rendering: a plain hidden window does not paint again after a change
  win = new BrowserWindow({ show: false, width: 500, height: 700, webPreferences: { backgroundThrottling: false, offscreen: true } });
  win.webContents.setFrameRate(30);
  win.webContents.on('console-message', function (e, level, msg, line, source) { if (level >= 2 && !/Electron Security Warning/.test(msg)) { errors.push(msg + ' @' + String(source).split('/').pop() + ':' + line); log('console: ' + msg); } });
  win.webContents.on('render-process-gone', function (e, d) { log('renderer gone: ' + JSON.stringify(d)); });
  await win.loadURL('http://127.0.0.1:' + port + '/__garments.html');
  for (let i = 0; i < 300; i++) { if (await js('!!(window.Hero && window.Hero.fitCheck)')) { break; } await wait(200); }
  const ok = await js('window.Hero.fitCheck.ready()');
  const info = await js('window.Hero.fitCheck.info()');
  log('ready ' + ok + ' ' + JSON.stringify(info));
  if (!ok) { throw new Error('the anime hunter did not load'); }
  const ids = Object.keys(NEW).filter(function (id) { return !ONLY || ONLY.indexOf(id) >= 0; });
  const missing = Object.keys(NEW).filter(function (id) { return info.garments.indexOf(id) < 0; });
  log('garments missing: ' + (missing.join(', ') || 'none'));
  const res = {};
  ids.forEach(function (id) { res[id] = { id: id, slot: NEW[id], build: 0, fails: [], poke: { v: 0 }, sunk: { v: 0 }, hidden: { v: 0 }, checks: 0 }; });
  function worse(r, k, v, where) { if (v > r[k].v) { r[k] = Object.assign({ v: v }, where); } }
  const t0 = Date.now();

  // how long each item takes to make the first time it is worn (its shapes are shared with later items)
  for (const id of ids) {
    res[id].build = Math.round(await js('(function(){var F=window.Hero.fitCheck;F.set(' + JSON.stringify(eqOf([])) + ');var t=performance.now();F.set(' + JSON.stringify(eqOf([id])) + ');return performance.now()-t;})()'));
    const parts = await js('window.Hero.fitCheck.where(' + JSON.stringify(NEW[id]) + ').length');
    res[id].parts = parts;
    log('made ' + id + ' in ' + res[id].build + ' ms, ' + parts + ' meshes');
  }

  if (PART === 'both' || PART === 'numbers') {
    // self-test: the cuirass moved 2 cm into the body must be caught as sunk
    if (!ONLY || ONLY.indexOf('ecuirass') >= 0) {
      await js('(function(){var F=window.Hero.fitCheck;F.set(' + JSON.stringify(eqOf(['ecuirass'])) + ');F.shrink("ecuirass",0.02);})()');
      const m = await measure(['ecuirass'], POSES[0], ANGLES[0]);
      const s = await sunkOf('ecuirass', m);
      await js('window.Hero.fitCheck.shrink("ecuirass",0)');
      log('self-test: cuirass 2 cm in, sunk ' + ((s || 0) * 100).toFixed(0) + '% (must be over ' + LIMITS.sunk * 100 + '%): ' + (s > LIMITS.sunk ? 'caught' : 'NOT CAUGHT'));
    }
    // 1) every new item alone
    const alone = {};
    for (const id of ids) {
      for (const P of POSES) {
        for (const A of ANGLES) {
          const m = await measure([id], P, A), r = res[id];
          r.checks++;
          const k = m.names.indexOf(id) + 1, mine = [];
          if (k > 0) { m.map.forEach(function (v, i) { if (v === k) { mine.push(i); } }); }
          alone[id + '|' + P.n + '|' + A.n] = { px: m.count[id] || 0, idx: mine, dep: mine.map(function (i) { return m.dep[i]; }) };
          const pk = m.poke[id];
          if (pk && pk.px > 0) {
            const v = pk.poke / pk.px;
            worse(r, 'poke', v, { px: pk.poke, set: 'alone', pose: P.n, angle: A.n });
            if (v > LIMITS.poke && pk.poke >= LIMITS.pokeMinPx) { r.fails.push('poke-through ' + (v * 100).toFixed(2) + '% (' + pk.poke + ' px) alone, ' + P.n + ', ' + A.n); }
          }
          const s = await sunkOf(id, m);
          if (s != null) {
            worse(r, 'sunk', s, { set: 'alone', pose: P.n, angle: A.n });
            if (s > LIMITS.sunk) { r.fails.push('sunk ' + (s * 100).toFixed(0) + '% alone, ' + P.n + ', ' + A.n); }
          }
        }
      }
      log('alone ' + id + ': poke ' + (res[id].poke.v * 100).toFixed(2) + '%, sunk ' + (res[id].sunk.v * 100).toFixed(0) + '% ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
    }
    // 2) the sets: poke-through of every skinned item, and new items hidden behind one that is not over them by design
    const setRes = {};
    for (const sn of Object.keys(SETS)) {
      const sids = SETS[sn];
      if (ONLY && !sids.some(function (i) { return ONLY.indexOf(i) >= 0; })) { continue; }
      setRes[sn] = { ids: sids, poke: {} };
      for (const P of POSES) {
        for (const A of ANGLES) {
          const m = await measure(sids, P, A);
          sids.forEach(function (id) {
            const pk = m.poke[id];
            if (pk && pk.px > 0) {
              const v = pk.poke / pk.px;
              if (!setRes[sn].poke[id] || v > setRes[sn].poke[id].v) { setRes[sn].poke[id] = { v: v, px: pk.poke, pose: P.n, angle: A.n }; }
              if (res[id]) {
                res[id].checks++;
                worse(res[id], 'poke', v, { px: pk.poke, set: sn, pose: P.n, angle: A.n });
                if (v > LIMITS.poke && pk.poke >= LIMITS.pokeMinPx) { res[id].fails.push('poke-through ' + (v * 100).toFixed(2) + '% (' + pk.poke + ' px) in "' + sn + '", ' + P.n + ', ' + A.n); }
              }
            }
            const al = alone[id + '|' + P.n + '|' + A.n];
            if (!res[id] || !al || al.px < LIMITS.hiddenMinPx) { return; }
            const by = {};
            al.idx.forEach(function (i, q) {
              const v = m.map[i], other = v > 0 ? m.names[v - 1] : null;
              if (other && other !== id && al.dep[q] - m.dep[i] < LIMITS.layerMm) { by[other] = (by[other] || 0) + 1; }
            });
            Object.keys(by).forEach(function (o) {
              if ((DESIGN[o] || []).indexOf(id) >= 0) { return; }
              const share = by[o] / al.px;
              worse(res[id], 'hidden', share, { by: o, set: sn, pose: P.n, angle: A.n });
              if (share > LIMITS.hidden) { res[id].fails.push('hidden ' + (share * 100).toFixed(0) + '% behind ' + o + ' in "' + sn + '", ' + P.n + ', ' + A.n); }
            });
          });
        }
      }
      log('set ' + sn + ': ' + Object.keys(setRes[sn].poke).map(function (i) { const q = setRes[sn].poke[i]; return i + ' ' + (q.v * 100).toFixed(2) + '%' + (q.v > LIMITS.poke && q.px >= LIMITS.pokeMinPx ? ' (' + q.px + ' px, ' + q.pose + ', ' + q.angle + ')' : ''); }).join(', '));
    }
    fs.writeFileSync(path.join(OUT, 'sets.json'), JSON.stringify(setRes, null, 1));
  }

  if (PART === 'zoom') {
    // a close look: each item (or set) alone at 3x the size, one region of the body, front, side, back and equip
    const REG = { torso: [0.3, 0.12, 0.4, 0.36], legs: [0.3, 0.42, 0.4, 0.46], feet: [0.25, 0.76, 0.5, 0.2], hands: [0.08, 0.3, 0.84, 0.3], head: [0.3, 0.05, 0.4, 0.25], full: [0, 0, 1, 1] };
    const reg = REG[args[3] || 'full'] || REG.full, ZW = 900, ZH = 1440;
    const looks = ids.map(function (id) { return { name: id, ids: [id] }; }).concat(Object.keys(SETS).filter(function (sn) { return ONLY && ONLY.indexOf(sn) >= 0; }).map(function (sn) { return { name: fileName(sn), ids: SETS[sn] }; }));
    if (ONLY && ONLY.indexOf('bare') >= 0) { looks.push({ name: 'bare', ids: [] }); }
    for (const lk of looks) {
      const urls = [];
      for (const v of VIEWS) {
        win.webContents.invalidate();
        urls.push(await js('(function(){var F=window.Hero.fitCheck;F.set(' + JSON.stringify(eqOf(lk.ids)) + ');F.pose(' + v.t + ',' + v.p + ',' + v.a + ');return F.shot(' + ZW + ',' + ZH + ');})()'));
      }
      const url = await js('(function(us,c,W,H){return new Promise(function(res){var w=Math.round(W*c[2]),h=Math.round(H*c[3]);var cv=document.createElement("canvas");cv.width=w*us.length;cv.height=h;var g=cv.getContext("2d");var n=0;' +
        'us.forEach(function(u,i){var im=new Image();im.onload=function(){g.drawImage(im,Math.round(W*c[0]),Math.round(H*c[1]),w,h,i*w,0,w,h);if(++n===us.length){res(cv.toDataURL("image/png"));}};im.src=u;});});})(' + JSON.stringify(urls) + ',' + JSON.stringify(reg) + ',' + ZW + ',' + ZH + ')');
      fs.writeFileSync(path.join(OUT, 'zoom-' + lk.name + '-' + (args[3] || 'full') + '.png'), Buffer.from(url.split(',')[1], 'base64'));
    }
    log('zoom done');
  } else if (PART !== 'numbers') {
    // 3) pictures: one sheet per look (front, side, back; then the same in the equip pose)
    await sheet([], 'sheet-00-bare.png');
    let n = 0;
    for (const id of ids) { n++; await sheet([id], 'sheet-' + String(n).padStart(2, '0') + '-' + id + '.png'); }
    let s = 0;
    for (const sn of Object.keys(SETS)) {
      if (ONLY && !SETS[sn].some(function (i) { return ONLY.indexOf(i) >= 0; })) { continue; }
      s++;
      await sheet(SETS[sn], 'set-' + String(s).padStart(2, '0') + '-' + fileName(sn) + '.png');
    }
    log('pictures done ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
  }

  // ---------- results ----------
  ids.forEach(function (id) {
    const r = res[id];
    r.pass = r.fails.length === 0;
    log((r.pass ? 'ok   ' : 'FAIL ') + id + ' (' + r.slot + '): poke ' + (r.poke.v * 100).toFixed(2) + '%' + (r.poke.set ? ' (' + r.poke.set + ', ' + r.poke.pose + ', ' + r.poke.angle + ')' : '') +
      ', hidden ' + (r.hidden.v * 100).toFixed(0) + '%' + (r.hidden.by ? ' behind ' + r.hidden.by : '') + ', sunk ' + (r.sunk.v * 100).toFixed(0) + '%, made in ' + r.build + ' ms' +
      (r.fails.length ? '; ' + r.fails.length + ' fails, first: ' + r.fails[0] : ''));
  });
  log('errors in the page: ' + (errors.length ? errors.slice(0, 5).join(' | ') : 'none'));
  fs.writeFileSync(path.join(OUT, 'result.json'), JSON.stringify({ when: new Date().toISOString(), seconds: (Date.now() - t0) / 1000, limits: LIMITS, poses: POSES, angles: ANGLES, sets: SETS, items: res, errors: errors }, null, 1));
  srv.close();
}

app.on('window-all-closed', function () {});
app.whenReady().then(function () {
  main().then(async function () {
    try { await win.webContents.session.clearStorageData(); } catch (e) { }
    log('exit 0'); dropLock(); process.exit(0);
  }, async function (e) {
    log('ERROR ' + (e && e.stack || e));
    try { if (win) { await win.webContents.session.clearStorageData(); } } catch (x) { }
    dropLock(); process.exit(1);
  });
});
