// Fit check of every clothing item on the hunter (Tino's rule, job 113).
// Run:  electron tools/fitcheck.cjs [full|explore] [explore-spec-json]
//   Electron: any Electron 30+ (for example node_modules/electron/dist/electron.exe of another project)
// It serves the app folder on 127.0.0.1, opens fit.html in a hidden window, drives the hunter
// through Hero.fitCheck, and writes fitcheck/report.html, fitcheck/*.png, fitcheck/result.json
// and js/fit-pass.js (only the items that passed). Electron prints nothing: read the files.
'use strict';
const { app, BrowserWindow } = require('electron');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'fitcheck');
const args = process.argv.slice(2).filter(function (a) { return !/^--/.test(a) && !/fitcheck\.cjs$/.test(a) && a !== '.'; });
const MODE = args[0] || 'full';
const SPEC = args[1] || '';
fs.mkdirSync(OUT, { recursive: true });
const LOG = path.join(OUT, 'run.log');
fs.writeFileSync(LOG, 'start ' + new Date().toISOString() + ' mode ' + MODE + '\n');
function log(s) { fs.appendFileSync(LOG, s + '\n'); }

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.vrm': 'application/octet-stream', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
function serve() {
  return new Promise(function (res) {
    const srv = http.createServer(function (req, rsp) {
      const u = decodeURIComponent(req.url.split('?')[0]);
      const f = path.normalize(path.join(ROOT, u === '/' ? 'fit.html' : u));
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); rsp.end(); return; }
      rsp.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(f).pipe(rsp);
    });
    srv.listen(0, '127.0.0.1', function () { res(srv); });
  });
}

// ---------- what is checked ----------
const ITEMS = { hood: 'head', helm: 'head', shirt: 'chest', plate: 'chest', coat: 'chest', wraps: 'hands', gaunt: 'hands', cargo: 'legs', greaves: 'legs', runners: 'feet', boots: 'feet', cloak: 'back', dagger: 'main', fang: 'main', sword: 'main', shield: 'off', killer: 'off', tome: 'off', pendant: 'neck', ring: 'ring' };
const RIGID = { helm: 1, dagger: 1, fang: 1, sword: 1, shield: 1, killer: 1, tome: 1, pendant: 1, ring: 1 };
const SETS = {
  'all starters': ['shirt', 'cargo', 'runners'],
  'all E-rank': ['hood', 'shirt', 'wraps', 'cargo', 'runners', 'dagger', 'shield'],
  'heaviest per slot': ['helm', 'coat', 'gaunt', 'greaves', 'boots', 'cloak', 'sword', 'killer', 'pendant', 'ring'],
  'full armour': ['helm', 'plate', 'gaunt', 'greaves', 'boots', 'cloak', 'sword', 'shield', 'pendant', 'ring'],
  'mix: plate and cargo': ['hood', 'plate', 'wraps', 'cargo', 'boots', 'fang', 'tome', 'pendant', 'ring'],
  'mix: shirt and greaves': ['helm', 'shirt', 'gaunt', 'greaves', 'runners', 'sword', 'shield'],
  'mix: coat and cloak': ['coat', 'wraps', 'cargo', 'runners', 'cloak', 'dagger', 'killer', 'ring'],
  'mix: hood and coat': ['hood', 'coat', 'gaunt', 'cargo', 'boots', 'fang', 'tome', 'pendant']
};
// an outer layer may cover these by design (a coat over the trousers, boots over the trouser legs, ...)
const DESIGN = {
  // the long coat hangs over the trousers and boot tops, its sleeves over the cuffs of gloves
  // the long coat hangs over the trousers and boot tops, its long sleeves over the glove cuffs
  coat: ['cargo', 'greaves', 'shirt', 'plate', 'pendant', 'boots', 'runners', 'wraps', 'gaunt'],
  // the trouser hem over the top of the shoes
  cargo: ['runners'],
  cloak: ['shirt', 'plate', 'coat', 'cargo', 'greaves', 'boots', 'runners', 'wraps', 'gaunt', 'dagger', 'fang', 'sword', 'shield', 'killer', 'tome', 'hood', 'ring', 'pendant'],
  boots: ['cargo', 'greaves'],
  greaves: ['cargo', 'boots', 'runners'],
  // a gloved hand closes round the grip of what it holds
  gaunt: ['plate', 'ring', 'dagger', 'fang', 'sword', 'killer', 'tome', 'shield'],
  wraps: ['plate', 'ring', 'dagger', 'fang', 'sword', 'killer', 'tome', 'shield'],
  hood: ['shirt', 'plate', 'coat', 'helm', 'pendant'],
  // the jacket and the plate reach over the top of the thigh pieces
  plate: ['cargo', 'greaves', 'pendant'],
  shirt: ['cargo', 'greaves', 'wraps', 'gaunt'],
  shield: ['dagger', 'fang', 'sword', 'killer', 'tome', 'ring', 'gaunt', 'wraps'],
  sword: ['shield', 'killer', 'tome'],
  main: []
};
// every pose and animation of the hunter: the idle cycle (sway, breathing, look round) and the equip move
const POSES = [
  { n: 'idle 0.0 s', t: 0, p: 0 }, { n: 'idle 2.6 s', t: 2.6, p: 0 }, { n: 'idle 5.2 s', t: 5.2, p: 0 },
  { n: 'idle 7.8 s', t: 7.8, p: 0 }, { n: 'idle 10.4 s', t: 10.4, p: 0 },
  { n: 'equip half', t: 0, p: 0.5 }, { n: 'equip peak', t: 0, p: 1 }
];
const ANGLES = [{ n: 'front', a: 0 }, { n: 'three-quarter', a: -0.6 }, { n: 'side', a: Math.PI / 2 }, { n: 'back', a: Math.PI }];
const LIMITS = { poke: 0.005, pokeMinPx: 12, hidden: 0.2, hiddenMinPx: 150, layerMm: 30, sunk: 0.3, sunkMm: 50 };
const W = 200, H = 320;

// for item X: the items worn over it by design (never counted as "under" X)
function outerOf(x) { return Object.keys(DESIGN).filter(function (o) { return DESIGN[o].indexOf(x) >= 0; }); }
function eqOf(ids) {
  const e = { head: null, chest: null, hands: null, legs: null, feet: null, back: null, main: null, off: null, neck: null, ring: null };
  ids.forEach(function (id) { e[ITEMS[id]] = id; });
  return e;
}

async function main() {
  const srv = await serve();
  const port = srv.address().port;
  const win = new BrowserWindow({ show: false, width: 900, height: 1000, webPreferences: { backgroundThrottling: false, offscreen: false } });
  win.webContents.on('console-message', function (e, level, msg) { if (level >= 2) { log('console: ' + msg); } });
  win.webContents.on('render-process-gone', function (e, d) { log('renderer gone: ' + JSON.stringify(d)); });
  await win.loadURL('http://127.0.0.1:' + port + '/fit.html');
  await win.webContents.insertCSS('*{animation:none!important;transition:none!important}');
  const js = function (code) { return win.webContents.executeJavaScript(code, true); };
  for (let i = 0; i < 100; i++) { if (await js('!!(window.Hero && window.Hero.fitCheck)')) { break; } await new Promise(function (r) { setTimeout(r, 200); }); }
  const ok = await js('window.Hero.fitCheck.ready()');
  const info = await js('window.Hero.fitCheck.info()');
  log('ready ' + ok + ' ' + JSON.stringify(info));
  if (!ok) { throw new Error('the anime hunter did not load'); }

  async function shot(ids, t, p, a, file, w, h, crop) {
    let url = await js('(function(){var F=window.Hero.fitCheck;F.set(' + JSON.stringify(eqOf(ids)) + ');F.pose(' + t + ',' + p + ',' + a + ');return F.shot(' + (w || 360) + ',' + (h || 560) + ');})()');
    if (crop) {
      url = await js('(function(u,c){return new Promise(function(res){var im=new Image();im.onload=function(){var cv=document.createElement("canvas");var w=im.width*c[2],h=im.height*c[3];cv.width=w*3;cv.height=h*3;var g=cv.getContext("2d");g.drawImage(im,im.width*c[0],im.height*c[1],w,h,0,0,w*3,h*3);res(cv.toDataURL("image/png"));};im.src=u;});})(' + JSON.stringify(url) + ',' + JSON.stringify(crop) + ')');
    }
    fs.writeFileSync(path.join(OUT, file), Buffer.from(url.split(',')[1], 'base64'));
  }

  if (MODE === 'explore') {
    const spec = SPEC ? JSON.parse(fs.readFileSync(SPEC, 'utf8')) : [{ ids: [], file: 'x-bare' }];
    for (const s of spec) {
      if (s.eval) { log('eval ' + JSON.stringify(await js(s.eval))); continue; }
      if (s.poke) {
        for (const an of (s.angles || [0, Math.PI / 2, Math.PI])) {
          const r = await js('(function(){var F=window.Hero.fitCheck;F.set(' + JSON.stringify(eqOf(s.ids)) + ');F.pose(' + (s.t || 0) + ',' + (s.p || 0) + ',' + an + ');return F.pokeShot(' + JSON.stringify(s.poke) + ',' + (s.w || 300) + ',' + (s.h || 480) + ',' + JSON.stringify(outerOf(s.poke)) + ');})()');
          let url = r.url;
          if (s.crop) {
            // a close look: part of the mask [x, y, w, h] in 0..1, made 4 times bigger
            url = await js('(function(u,c){return new Promise(function(res){var im=new Image();im.onload=function(){var cv=document.createElement("canvas");var w=im.width*c[2],h=im.height*c[3];cv.width=w*4;cv.height=h*4;var g=cv.getContext("2d");g.imageSmoothingEnabled=false;g.drawImage(im,im.width*c[0],im.height*c[1],w,h,0,0,w*4,h*4);res(cv.toDataURL("image/png"));};im.src=u;});})(' + JSON.stringify(url) + ',' + JSON.stringify(s.crop) + ')');
          }
          fs.writeFileSync(path.join(OUT, s.file + '-' + Math.round(an * 100) + '.png'), Buffer.from(url.split(',')[1], 'base64'));
          log(s.file + ' ' + an.toFixed(2) + ' px ' + r.px + ' poke ' + r.poke + ' flips ' + r.flips);
        }
        continue;
      }
      for (const an of (s.angles || [0, Math.PI / 2, Math.PI])) {
        await shot(s.ids, s.t || 0, s.p || 0, an, s.file + '-' + Math.round(an * 100) + '.png', s.w, s.h, s.crop);
      }
    }
    log('explore done');
    return;
  }

  // ---------- the full check ----------
  const t0 = Date.now();
  const res = {};
  Object.keys(ITEMS).forEach(function (id) { res[id] = { id: id, slot: ITEMS[id], rigid: !!RIGID[id], fails: [], poke: { v: 0 }, hidden: { v: 0 }, sunk: { v: 0 }, checks: 0 }; });
  const aloneMask = {};   // id|pose|angle -> pixel indices of the item worn alone
  function worse(r, k, v, where) { if (v > r[k].v) { r[k] = Object.assign({ v: v }, where); } }

  // measure one composition in one pose and angle; returns per item {px, poke} and the id map
  async function measure(ids, P, A, withPoke) {
    const code = '(function(){var F=window.Hero.fitCheck;F.set(' + JSON.stringify(eqOf(ids)) + ');F.pose(' + P.t + ',' + P.p + ',' + A.a + ');' +
      'var r=F.ids(' + W + ',' + H + ');var out={count:r.count,map:Array.from(r.px),dep:Array.from(r.dep),poke:{}};' +
      (withPoke ? 'var OU=' + JSON.stringify(Object.fromEntries(ids.map(function (i) { return [i, outerOf(i)]; }))) + ';out.ids=' + JSON.stringify(ids.filter(function (i) { return !RIGID[i]; })) + ';out.ids.forEach(function(i){out.poke[i]=F.poke(i,' + W + ',' + H + ',OU[i]);});' : '') +
      'return out;})()';
    return js(code);
  }

  // how much of item X (worn alone, measured in m) the body hides from close by: compared with X drawn without the body
  async function sunkOf(id, m) {
    const nb = await js('(function(){var F=window.Hero.fitCheck;var r=F.noBody(' + JSON.stringify(id) + ',' + W + ',' + H + ');return {px:r.px,dep:Array.from(r.dep)};})()');
    if (!nb || nb.px < 60) { return null; }
    // a held piece (main or off hand) may be gripped: his hands are left out of that test.
    // Everything else: only what the body covers from close by (under LIMITS.sunkMm) counts,
    // so the back of the circlet hidden by his head, or his far side, is not "sunk"
    const held = ITEMS[id] === 'main' || ITEMS[id] === 'off';
    let seen;
    if (held) { seen = (await js('window.Hero.fitCheck.sunkHeld(' + JSON.stringify(id) + ',' + W + ',' + H + ')')).px; }
    else {
      const k2 = (await js('window.Hero.fitCheck.idNames()')).indexOf(id) + 1;
      let lost = 0;
      for (let i = 0; i < nb.dep.length; i++) {
        if (m.map[i] === k2 || nb.dep[i] === 0) { continue; }    // seen, or not part of the piece
        if (nb.dep[i] - m.dep[i] < LIMITS.sunkMm) { lost++; }
      }
      seen = nb.px - lost;
    }
    return Math.max(0, 1 - seen / nb.px);
  }

  // 0) self-test: the check must catch a bad fit. The plate is moved 2 cm into the body, alone, front
  const selfTest = {};
  {
    const P = POSES[0], A = ANGLES[0];
    await js('(function(){var F=window.Hero.fitCheck;F.set(' + JSON.stringify(eqOf(['plate'])) + ');F.shrink("plate",0.02);})()');
    const m = await measure(['plate'], P, A, true);
    selfTest.poke = m.poke.plate ? m.poke.plate.poke / Math.max(1, m.poke.plate.px) : 0;
    selfTest.sunk = await sunkOf('plate', m);
    await js('window.Hero.fitCheck.shrink("plate",0)');
    selfTest.caught = selfTest.sunk > LIMITS.sunk || (selfTest.poke > LIMITS.poke);
    log('self-test ' + JSON.stringify(selfTest));
  }

  // 1) every item alone (everything else bare), in every pose and angle
  for (const id of Object.keys(ITEMS)) {
    for (const P of POSES) {
      for (const A of ANGLES) {
        const m = await measure([id], P, A, !RIGID[id]);
        const r = res[id];
        r.checks++;
        const px = m.count[id] || 0;
        // pixels of this item, to compare with the sets later
        const names = await js('window.Hero.fitCheck.idNames()');
        const k = names.indexOf(id) + 1;
        const mine = [];
        if (k > 0) { m.map.forEach(function (v, i) { if (v === k) { mine.push(i); } }); }
        aloneMask[id + '|' + P.n + '|' + A.n] = { px: px, idx: mine, dep: mine.map(function (i) { return m.dep[i]; }) };
        if (!RIGID[id]) {
          const pk = m.poke[id];
          if (pk && pk.px > 0) {
            const v = pk.poke / pk.px;
            worse(r, 'poke', v, { px: pk.poke, set: 'alone', pose: P.n, angle: A.n });
            if (v > LIMITS.poke && pk.poke >= LIMITS.pokeMinPx) { r.fails.push('poke-through ' + (v * 100).toFixed(2) + '% (' + pk.poke + ' px) alone, ' + P.n + ', ' + A.n); }
          }
        }
        // no piece may sink into the body (a garment sitting inside the skin would show no poke-through,
        // so this is checked for every item: skinned ones from every side, rigid ones front and three-quarter)
        if (!RIGID[id] || A.n === 'front' || A.n === 'three-quarter') {
          const v = await sunkOf(id, m);
          if (v != null) {
            worse(r, 'sunk', v, { set: 'alone', pose: P.n, angle: A.n });
            if (v > LIMITS.sunk) { r.fails.push('sunk into the body ' + (v * 100).toFixed(0) + '% alone, ' + P.n + ', ' + A.n); }
          }
        }
      }
    }
    log('alone ' + id + ' done ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  }

  // 2) the full sets: poke-through of every item, and items hidden by another that is not its outer layer by design
  const setRes = {};
  for (const sn of Object.keys(SETS)) {
    const ids = SETS[sn];
    setRes[sn] = { ids: ids, worst: [] };
    for (const P of POSES) {
      for (const A of ANGLES) {
        const m = await measure(ids, P, A, true);
        const idName = await js('window.Hero.fitCheck.idNames()');
        ids.forEach(function (id) {
          const r = res[id]; r.checks++;
          if (!RIGID[id] && m.poke[id] && m.poke[id].px > 0) {
            const pk = m.poke[id], v = pk.poke / pk.px;
            worse(r, 'poke', v, { px: pk.poke, set: sn, pose: P.n, angle: A.n });
            if (v > LIMITS.poke && pk.poke >= LIMITS.pokeMinPx) { r.fails.push('poke-through ' + (v * 100).toFixed(2) + '% (' + pk.poke + ' px) in "' + sn + '", ' + P.n + ', ' + A.n); }
          }
          const al = aloneMask[id + '|' + P.n + '|' + A.n];
          if (!al || al.px < LIMITS.hiddenMinPx) { return; }
          const by = {};
          al.idx.forEach(function (i, q) {
            const v = m.map[i];
            const other = v > 0 ? idName[v - 1] : null;
            // only when the other item takes the place of this one (within LIMITS.layerMm in front of it):
            // a shield held well in front, or the body's far side, is plain sight, not a bad fit
            if (other && other !== id && al.dep[q] - m.dep[i] < LIMITS.layerMm) { by[other] = (by[other] || 0) + 1; }
          });
          Object.keys(by).forEach(function (o) {
            const share = by[o] / al.px;
            if ((DESIGN[o] || []).indexOf(id) >= 0) { return; }
            worse(r, 'hidden', share, { by: o, set: sn, pose: P.n, angle: A.n });
            if (share > LIMITS.hidden) { r.fails.push('hidden ' + (share * 100).toFixed(0) + '% behind ' + o + ' in "' + sn + '", ' + P.n + ', ' + A.n); }
          });
        });
      }
    }
    log('set ' + sn + ' done ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  }

  // 3) pictures: each item alone front, side, back (equip peak too), and each set
  for (const id of Object.keys(ITEMS)) {
    await shot([id], 0, 0, 0, 'item-' + id + '-front.png', 240, 380);
    await shot([id], 0, 0, Math.PI / 2, 'item-' + id + '-side.png', 240, 380);
    await shot([id], 0, 0, Math.PI, 'item-' + id + '-back.png', 240, 380);
    await shot([id], 0, 1, -0.6, 'item-' + id + '-equip.png', 240, 380);
  }
  const setFiles = {};
  let si = 0;
  for (const sn of Object.keys(SETS)) {
    si++;
    setFiles[sn] = 'set-' + si;
    await shot(SETS[sn], 0, 0, 0, 'set-' + si + '-front.png', 240, 380);
    await shot(SETS[sn], 0, 0, Math.PI / 2, 'set-' + si + '-side.png', 240, 380);
    await shot(SETS[sn], 0, 0, Math.PI, 'set-' + si + '-back.png', 240, 380);
    await shot(SETS[sn], 0, 1, -0.6, 'set-' + si + '-equip.png', 240, 380);
  }
  await shot([], 0, 0, 0, 'bare-front.png', 240, 380);
  await shot([], 0, 0, Math.PI, 'bare-back.png', 240, 380);
  const secs = (Date.now() - t0) / 1000;

  // ---------- results ----------
  const pass = {}, rep = {};
  Object.keys(res).forEach(function (id) {
    const r = res[id];
    // if the self-test was not caught, the check itself is broken: then nothing passes
    r.pass = r.fails.length === 0 && r.checks > 0 && selfTest.caught;
    if (r.pass) { pass[id] = true; }
    rep[id] = (r.rigid ? 'rigid piece; ' : 'skinned; ') + 'worst poke-through ' + (r.poke.v * 100).toFixed(2) + '%' + (r.poke.set ? ' (' + r.poke.set + ', ' + r.poke.pose + ', ' + r.poke.angle + ')' : '') +
      '; worst hidden ' + (r.hidden.v * 100).toFixed(0) + '%' + (r.hidden.by ? ' behind ' + r.hidden.by : '') +
      '; worst sunk ' + (r.sunk.v * 100).toFixed(0) + '%' + (r.sunk.pose ? ' (' + r.sunk.pose + ', ' + r.sunk.angle + ')' : '') + '; ' + r.checks + ' checks' + (r.fails.length ? '; FAILED: ' + r.fails[0] + (r.fails.length > 1 ? ' (+' + (r.fails.length - 1) + ' more)' : '') : '');
  });
  const stamp = new Date().toISOString();
  fs.writeFileSync(path.join(OUT, 'result.json'), JSON.stringify({ when: stamp, seconds: secs, selfTest: selfTest, limits: LIMITS, poses: POSES, angles: ANGLES, sets: SETS, design: DESIGN, items: res }, null, 1));
  const passed = Object.keys(pass), failed = Object.keys(res).filter(function (id) { return !pass[id]; });
  fs.writeFileSync(path.join(ROOT, 'js', 'fit-pass.js'),
    '/* Written by tools/fitcheck.cjs on ' + stamp + ' (' + secs.toFixed(0) + ' s).\n' +
    '   Every item alone and in ' + Object.keys(SETS).length + ' full sets, ' + POSES.length + ' poses x ' + ANGLES.length + ' angles.\n' +
    '   Limits: poke-through <= ' + (LIMITS.poke * 100) + '% of the item (or under ' + LIMITS.pokeMinPx + ' px), hidden behind a non-designed item <= ' + (LIMITS.hidden * 100) + '% (other item < ' + LIMITS.layerMm + ' mm in front), sunk into the body (body < ' + LIMITS.sunkMm + ' mm in front) <= ' + (LIMITS.sunk * 100) + '%.\n' +
    '   shirt, cargo and runners are the model\'s own clothes: Hero.wear always shows them; their numbers are for information.\n' +
    '   Self-test (plate moved 2 cm into the body): sunk ' + ((selfTest.sunk || 0) * 100).toFixed(0) + '%, poke-through ' + ((selfTest.poke || 0) * 100).toFixed(1) + '%: ' + (selfTest.caught ? 'caught, the check works' : 'NOT caught, so nothing passes') + '.\n' +
    '   Passed: ' + passed.join(', ') + '\n   Failed: ' + (failed.join(', ') || 'none') + ' */\n' +
    'window.FIT_PASS = ' + JSON.stringify(pass) + ';\n' +
    'window.FIT_REPORT = ' + JSON.stringify(rep, null, 1) + ';\n');
  // the report
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  let h = '<!doctype html><meta charset="utf-8"><title>Life RPG fit check</title><style>body{background:#05070c;color:#cfe8ff;font:13px system-ui;margin:16px}td,th{border-bottom:1px solid #1c3a55;padding:6px;vertical-align:top;text-align:left}img{height:150px;margin-right:3px;border:1px solid #1c3a55}.p{color:#5fd38a;font-weight:700}.f{color:#ff4d6d;font-weight:700}</style>';
  h += '<h1>Life RPG fit check</h1><p>' + esc(stamp) + ', ' + secs.toFixed(0) + ' s. Every item alone and in ' + Object.keys(SETS).length + ' full sets; poses: ' + POSES.map(function (p) { return p.n; }).join(', ') + '; angles: ' + ANGLES.map(function (a) { return a.n; }).join(', ') + '.</p>';
  h += '<p>Limits: poke-through (body or an inner item seen inside the item) at most ' + (LIMITS.poke * 100) + '% of the item\'s pixels or under ' + LIMITS.pokeMinPx + ' px (counted in solid 3 x 3 px patches, so a 1-2 px seam line at an opening is not counted); hidden behind an item that is not its outer layer by design at most ' + (LIMITS.hidden * 100) + '% (only counted when the item shows at least ' + LIMITS.hiddenMinPx + ' px alone, and only where the other item is less than ' + LIMITS.layerMm + ' mm in front of it, so it takes its place); sunk into the body at most ' + (LIMITS.sunk * 100) + '% (skinned pieces from every side, rigid pieces front and three-quarter; for a held weapon, shield or tome the hand that grips it is left out; for a worn piece only body within ' + LIMITS.sunkMm + ' mm in front of it counts, so the back of the circlet behind his head does not). Render ' + W + ' x ' + H + ' px.</p>';
  h += '<p>Self-test first: the plate moved 2 cm into the body gives sunk ' + ((selfTest.sunk || 0) * 100).toFixed(0) + '% and poke-through ' + ((selfTest.poke || 0) * 100).toFixed(1) + '%, so it is ' + (selfTest.caught ? '<b class="p">caught</b>: the check works.' : '<b class="f">NOT caught</b>: the check is broken and nothing passes.') + '</p>';
  h += '<p>shirt, cargo and runners are the model\'s own clothes; the app always shows them. Their numbers are here for information.</p>';
  h += '<p>Passed: <b class="p">' + esc(passed.join(', ')) + '</b><br>Failed: <b class="f">' + esc(failed.join(', ') || 'none') + '</b></p>';
  h += '<table><tr><th>Item</th><th>Result</th><th>Worst numbers</th><th>Pictures (front, side, back, equip)</th></tr>';
  Object.keys(res).forEach(function (id) {
    const r = res[id];
    h += '<tr><td><b>' + id + '</b><br>' + r.slot + (r.rigid ? ', rigid' : ', skinned') + '</td><td class="' + (r.pass ? 'p">PASS' : 'f">FAIL') + '</td><td>' + esc(rep[id]) + (r.fails.length ? '<br><small>' + r.fails.slice(0, 6).map(esc).join('<br>') + '</small>' : '') + '</td><td>' +
      ['front', 'side', 'back', 'equip'].map(function (v) { return '<img src="item-' + id + '-' + v + '.png">'; }).join('') + '</td></tr>';
  });
  h += '</table><h2>Sets</h2><table>';
  Object.keys(SETS).forEach(function (sn) {
    h += '<tr><td><b>' + esc(sn) + '</b><br>' + esc(SETS[sn].join(', ')) + '</td><td>' + ['front', 'side', 'back', 'equip'].map(function (v) { return '<img src="' + setFiles[sn] + '-' + v + '.png">'; }).join('') + '</td></tr>';
  });
  h += '</table><h2>Bare hunter</h2><img src="bare-front.png"><img src="bare-back.png">';
  fs.writeFileSync(path.join(OUT, 'report.html'), h);
  log('done in ' + secs.toFixed(1) + ' s; passed ' + passed.join(',') + '; failed ' + failed.join(','));
}

app.on('window-all-closed', function () {});
app.whenReady().then(function () {
  main().then(function () { log('exit 0'); app.exit(0); }, function (e) { log('ERROR ' + (e && e.stack || e)); app.exit(1); });
});
