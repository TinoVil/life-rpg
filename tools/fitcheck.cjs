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
const os = require('os');

// one heavy window test at a time on this computer: wait for the lock file, hold it until the end, then remove it
const LOCK = path.join(os.tmpdir(), 'ns-gpu.lock');
function sleepSync(ms) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }
function alive(pid) { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } }
function takeLock() {
  const t0 = Date.now();
  while (Date.now() - t0 < 30 * 60 * 1000) {
    try { fs.writeFileSync(LOCK, process.pid + ' test-fitcheck ' + new Date().toISOString(), { flag: 'wx' }); return true; } catch (e) { }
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
if (!takeLock()) { process.exit(2); }
process.on('exit', dropLock);
// profile folders of earlier runs (Windows keeps a run's own folder locked until Electron has quit): only old ones go
for (const d of fs.readdirSync(os.tmpdir())) {
  if (!/^lrpg-profile-/.test(d)) { continue; }
  const p = path.join(os.tmpdir(), d);
  try { if (Date.now() - fs.statSync(p).mtimeMs > 10 * 60 * 1000) { fs.rmSync(p, { recursive: true, force: true }); } } catch (e) { }
}
app.setPath('userData', fs.mkdtempSync(path.join(os.tmpdir(), 'lrpg-profile-')));
app.commandLine.appendSwitch('disable-http-cache');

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
// every item in "Life RPG - Shop and loot.md" and its slot
const ITEMS = {
  // the first 20 (the starters shirt, cargo, runners and dagger among them)
  hood: 'head', helm: 'head', shirt: 'chest', plate: 'chest', coat: 'chest', wraps: 'hands', gaunt: 'hands', cargo: 'legs', greaves: 'legs', runners: 'feet', boots: 'feet', cloak: 'back', dagger: 'main', fang: 'main', sword: 'main', shield: 'off', killer: 'off', tome: 'off', pendant: 'neck', ring: 'ring',
  // the shop's clothing: skinned, from js/garments.js
  vest: 'chest', sjacket: 'chest', ecuirass: 'chest', mmail: 'chest', dragon: 'chest',
  lgloves: 'hands', bracers: 'hands', efists: 'hands', mhands: 'hands', stormbr: 'hands',
  track: 'legs', trail: 'legs', sleggings: 'legs', egreaves: 'legs', mlegs: 'legs', wraith: 'legs',
  hightops: 'feet', tboots: 'feet', sboots: 'feet', eboots: 'feet', mboots: 'feet', windrun: 'feet',
  gcape: 'back', ecape: 'back', mmantle: 'back',
  // the shop's rigid pieces, from js/hunter.js
  goggles: 'head', smask: 'head', horns: 'head', mcrown: 'head', headband: 'head',
  pack: 'back', quiver: 'back', sheaths: 'back',
  bokken: 'main', hatchet: 'main', ksword: 'main', nblade: 'main', mblade: 'main',
  buckler: 'off', eshield: 'off', mtome: 'off', lantern: 'off',
  tag: 'neck', charm: 'neck', amulet: 'neck', eheart: 'neck', mneck: 'neck', coin: 'neck',
  band: 'ring', sigring: 'ring', sring: 'ring', ering: 'ring', mring: 'ring', first: 'ring'
};
const RIGID = { helm: 1, dagger: 1, fang: 1, sword: 1, shield: 1, killer: 1, tome: 1, pendant: 1, ring: 1 };
['goggles', 'smask', 'horns', 'mcrown', 'headband', 'pack', 'quiver', 'sheaths', 'bokken', 'hatchet', 'ksword', 'nblade', 'mblade', 'buckler', 'eshield', 'mtome', 'lantern',
  'tag', 'charm', 'amulet', 'eheart', 'mneck', 'coin', 'band', 'sigring', 'sring', 'ering', 'mring', 'first'].forEach(function (id) { RIGID[id] = 1; });
const SETS = {
  // the shop's six sets, each a full set of ten, and the ten chest-only pieces (one per slot)
  'rank E: Trainee': ['hood', 'vest', 'wraps', 'track', 'hightops', 'pack', 'bokken', 'shield', 'tag', 'band'],
  'rank D: Scout': ['goggles', 'sjacket', 'lgloves', 'trail', 'tboots', 'quiver', 'hatchet', 'buckler', 'charm', 'ring'],
  'rank C: Rune Knight': ['helm', 'plate', 'bracers', 'greaves', 'boots', 'gcape', 'ksword', 'tome', 'pendant', 'sigring'],
  'rank B: Shadow': ['smask', 'coat', 'gaunt', 'sleggings', 'sboots', 'sheaths', 'nblade', 'killer', 'amulet', 'sring'],
  'rank A: Ember': ['horns', 'ecuirass', 'efists', 'egreaves', 'eboots', 'ecape', 'sword', 'eshield', 'eheart', 'ering'],
  'rank S: Monarch': ['mcrown', 'mmail', 'mhands', 'mlegs', 'mboots', 'mmantle', 'mblade', 'mtome', 'mneck', 'mring'],
  'chest-only': ['headband', 'dragon', 'stormbr', 'wraith', 'windrun', 'cloak', 'fang', 'lantern', 'coin', 'first'],
  // the risky mixes from the note: the back pieces over the thick tops and a hood's cowl, the mask with high collars,
  // boots to the knee under leg plates, and the long skirts over leg plates
  'mix: pack over coat': ['headband', 'coat', 'gaunt', 'cargo', 'boots', 'pack', 'sword', 'eshield', 'mneck', 'ring'],
  'mix: pack over plate': ['helm', 'plate', 'efists', 'greaves', 'sboots', 'pack', 'mblade', 'lantern', 'eheart', 'first'],
  'mix: pack over Dragonscale': ['smask', 'dragon', 'wraps', 'mlegs', 'windrun', 'pack', 'dagger', 'shield', 'pendant', 'sring'],
  'mix: sheaths over cuirass and hood': ['hood', 'ecuirass', 'mhands', 'track', 'tboots', 'sheaths', 'bokken', 'mtome', 'charm', 'sigring'],
  'mix: sheaths over plate': ['mcrown', 'plate', 'bracers', 'wraith', 'mboots', 'sheaths', 'hatchet', 'buckler', 'coin', 'ering'],
  'mix: quiver over coat': ['goggles', 'coat', 'stormbr', 'egreaves', 'hightops', 'quiver', 'ksword', 'killer', 'amulet', 'mring'],
  'mix: quiver over Regalia': ['horns', 'mmail', 'lgloves', 'sleggings', 'eboots', 'quiver', 'nblade', 'tome', 'tag', 'band'],
  'mix: mask with collars': ['smask', 'sjacket', 'efists', 'cargo', 'runners', 'mmantle', 'fang', 'eshield', 'mneck', 'ring'],
  'mix: knee boots under leg plates': ['mcrown', 'vest', 'gaunt', 'greaves', 'mboots', 'ecape', 'sword', 'buckler', 'eheart', 'ring'],
  'mix: boots under plated legs': ['helm', 'ecuirass', 'wraps', 'mlegs', 'tboots', 'cloak', 'mblade', 'mtome', 'tag', 'first'],
  'mix: Regalia skirt over leg plates': ['goggles', 'mmail', 'bracers', 'greaves', 'boots', 'sheaths', 'hatchet', 'eshield', 'coin', 'sring'],
  'mix: Dragonscale skirt over plated legs': ['headband', 'dragon', 'mhands', 'egreaves', 'sboots', 'gcape', 'ksword', 'lantern', 'amulet', 'band'],
  // the first checks of the first 20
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
// ---- the shop's clothing (job 113, js/garments.js): what each new piece may cover, and the old pieces worn over it ----
(function () {
  const LEGS = ['track', 'trail', 'sleggings', 'egreaves', 'mlegs', 'wraith'], PLATED = ['egreaves', 'mlegs', 'wraith'];
  const SHOES = ['hightops', 'windrun'], BOOTS = ['tboots', 'sboots', 'eboots', 'mboots'];
  const HANDS = ['lgloves', 'bracers', 'efists', 'mhands', 'stormbr'];
  const TOPS = ['vest', 'ecuirass', 'sjacket'], COATS = ['mmail', 'dragon'];
  const NECK = ['pendant', 'tag', 'charm', 'amulet', 'eheart', 'mneck', 'coin'];
  const HELD = ['ring', 'band', 'sigring', 'sring', 'ering', 'mring', 'first', 'dagger', 'fang', 'sword', 'bokken', 'hatchet', 'ksword', 'nblade', 'mblade',
    'killer', 'tome', 'shield', 'buckler', 'eshield', 'mtome', 'lantern'];
  const add = function (k, list) { const a = DESIGN[k] || []; list.forEach(function (x) { if (a.indexOf(x) < 0) { a.push(x); } }); DESIGN[k] = a; };
  // the vest and the cuirass reach over the trouser waist; the jacket's long sleeves go over the glove cuffs
  ['vest', 'ecuirass'].forEach(function (k) { add(k, ['cargo', 'greaves'].concat(LEGS, NECK)); });
  add('sjacket', ['cargo', 'greaves', 'wraps', 'gaunt'].concat(LEGS, HANDS, NECK));
  // the Regalia and the Dragonscale Coat: a jacket and a long skirt, like the coat, over every leg plate and the boot tops
  COATS.forEach(function (k) { add(k, ['cargo', 'greaves', 'boots', 'runners', 'wraps', 'gaunt'].concat(LEGS, HANDS, SHOES, BOOTS, NECK)); });
  // close trousers end at the ankle, where a shoe can go over the cuff or the cuff over a shoe
  ['track', 'trail', 'sleggings'].forEach(function (k) { add(k, ['runners'].concat(SHOES)); });
  PLATED.forEach(function (k) { add(k, ['cargo', 'boots', 'runners'].concat(SHOES, BOOTS)); });
  SHOES.forEach(function (k) { add(k, ['cargo'].concat(LEGS)); });
  // boots go over the trouser legs and the leg plates (mboots up to the knee)
  BOOTS.forEach(function (k) { add(k, ['cargo', 'greaves'].concat(LEGS)); });
  // a gloved hand closes round the grip of what it holds
  HANDS.forEach(function (k) { add(k, ['plate', 'ecuirass'].concat(HELD)); });
  // the capes are the cloak's back sheet: they hang behind everything
  ['gcape', 'ecape', 'mmantle'].forEach(function (k) { add(k, DESIGN.cloak.concat(TOPS, COATS, LEGS, SHOES, BOOTS, HANDS, NECK, HELD)); });
  // the old pieces that go over the new ones
  add('coat', LEGS.concat(HANDS, SHOES, BOOTS));
  add('cloak', TOPS.concat(COATS, LEGS, SHOES, BOOTS, HANDS));
  add('hood', TOPS.concat(COATS));
  add('plate', LEGS);
  add('shirt', LEGS.concat(HANDS));
  add('boots', LEGS);
  add('greaves', SHOES.concat(BOOTS));
  add('cargo', SHOES);
  add('runners', LEGS);
  add('gaunt', ['ecuirass']);
  add('wraps', ['ecuirass']);
})();
// every pose and animation of the hunter: the idle cycle (sway, breathing, look round) and the equip move
const POSES = [
  { n: 'idle 0.0 s', t: 0, p: 0 }, { n: 'idle 2.6 s', t: 2.6, p: 0 }, { n: 'idle 5.2 s', t: 5.2, p: 0 },
  { n: 'idle 7.8 s', t: 7.8, p: 0 }, { n: 'idle 10.4 s', t: 10.4, p: 0 },
  { n: 'equip half', t: 0, p: 0.5 }, { n: 'equip peak', t: 0, p: 1 }
];
const ANGLES = [{ n: 'front', a: 0 }, { n: 'three-quarter', a: -0.6 }, { n: 'side', a: Math.PI / 2 }, { n: 'back', a: Math.PI }];
const LIMITS = { poke: 0.005, pokeMinPx: 12, hidden: 0.2, hiddenMinPx: 150, layerMm: 30, sunk: 0.3, sunkMm: 50, petMm: 15, petTouchPx: 4, petSeen: 0.6 };
const W = 200, H = 320;
// A new rigid piece is drawn and worn like one of the first 20: what is worn over that one by design is worn over this one
// too, and it may cover what that one covers (the amulet hangs where the pendant does, the pack sits where the cloak hangs)
const LIKE = {
  bokken: 'sword', hatchet: 'sword', ksword: 'sword', nblade: 'sword', mblade: 'sword',
  buckler: 'shield', eshield: 'shield', mtome: 'tome', lantern: 'tome',
  tag: 'pendant', charm: 'pendant', coin: 'pendant', amulet: 'pendant', eheart: 'pendant', mneck: 'pendant',
  band: 'ring', sigring: 'ring', sring: 'ring', ering: 'ring', mring: 'ring', first: 'ring',
  goggles: 'helm', headband: 'helm', horns: 'helm', mcrown: 'helm', smask: 'helm',
  pack: 'cloak', quiver: 'cloak', sheaths: 'cloak'
};
function base(id) { return LIKE[id] || id; }
// o is worn over x by design
function isOuter(o, x) {
  return [o, base(o)].some(function (a) { return [x, base(x)].some(function (b) { return (DESIGN[a] || []).indexOf(b) >= 0; }); });
}
// a rigid piece on the back is checked for sinking in from every side, the others from the front and three-quarter
function sunkAngle(id, A) { return !RIGID[id] || ITEMS[id] === 'back' || A.n === 'front' || A.n === 'three-quarter'; }
// a rigid back piece sits just behind what he wears, on purpose: from three-quarter and side a wide coat is simply in front
// of its edge. It is checked for being hidden from the front (the straps over his shoulders) and from the back (where
// a coat or plate coming through it would show)
function hiddenAngle(id, A) { return !(RIGID[id] && ITEMS[id] === 'back') || A.n === 'front' || A.n === 'back'; }
// the pets: floor pets stand by his left foot, the others float at his left shoulder (js/hunter.js, Hero.pet)
const PETS = { slime: 'floor', fox: 'floor', wolf: 'floor', bat: 'floats', wisp: 'floats', owl: 'floats', hawk: 'floats', drake: 'floats', phoenix: 'floats', shade: 'floats' };
// each pet alone and with every back and off-hand piece, idle and in the equip move, from every side
const PET_WITH = Object.keys(ITEMS).filter(function (id) { return ITEMS[id] === 'back' || ITEMS[id] === 'off'; });
// the Inventory on an iPhone: the hunter's picture is 370 x 410 px, with the slot columns (52 px) over its sides and the hint
// line (22 px) at the bottom; a pet must be inside what is left, in the default three-quarter view and straight on
const INV = { w: 370, h: 410, side: 52, top: 2, bottom: 22 };

// for item X: the items worn over it by design (never counted as "under" X)
function outerOf(x) { return Object.keys(ITEMS).filter(function (o) { return o !== x && isOuter(o, x); }); }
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

  // ---------- the full check (MODE full), or a part of it (MODE part, with the ids in the second argument: items and pets).
  // A part check also measures every piece worn with those items in the sets, writes fitcheck/part.json and part.html,
  // and leaves js/fit-pass.js alone: only the full check writes that.
  const PART = MODE === 'part';
  const only = PART ? SPEC.split(',').map(function (s) { return s.trim(); }).filter(Boolean) : null;
  const RUN = Object.keys(ITEMS).filter(function (id) { return !only || only.indexOf(id) >= 0; });
  const RUN_SETS = Object.keys(SETS).filter(function (sn) { return !only || SETS[sn].some(function (id) { return RUN.indexOf(id) >= 0; }); });
  const RUN_PETS = Object.keys(PETS).filter(function (id) { return !only || only.indexOf(id) >= 0; });
  const ALONE = Object.keys(ITEMS).filter(function (id) { return RUN.indexOf(id) >= 0 || RUN_SETS.some(function (sn) { return SETS[sn].indexOf(id) >= 0; }); });
  const PET_POSES = [POSES[0], POSES[1], POSES[2], POSES[5], POSES[6]];
  log('checking ' + ALONE.length + ' items, ' + RUN_SETS.length + ' sets, ' + RUN_PETS.length + ' pets');
  const t0 = Date.now();
  const res = {};
  ALONE.forEach(function (id) { res[id] = { id: id, slot: ITEMS[id], rigid: !!RIGID[id], fails: [], poke: { v: 0 }, hidden: { v: 0 }, sunk: { v: 0 }, checks: 0, built: true, full: RUN.indexOf(id) >= 0 }; });
  // is there a builder for this item on the model yet? (a clothing id without one fails as "not built", it never stops the check)
  const built = {};
  async function isBuilt(id) {
    if (!(id in built)) { built[id] = (await js('(function(){var F=window.Hero.fitCheck;F.set(' + JSON.stringify(eqOf([id])) + ');return F.built(' + JSON.stringify(id) + ');})()')) > 0; }
    return built[id];
  }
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
  await js('window.Hero.fitCheck.pet(null)');
  for (const id of ALONE) {
    if (!(await isBuilt(id))) {
      res[id].built = false;
      res[id].fails.push('not built: there is no builder for it on this model yet');
      log('alone ' + id + ' not built');
      continue;
    }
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
        // so this is checked for every item: skinned ones and rigid back pieces from every side, other rigid ones
        // front and three-quarter)
        if (sunkAngle(id, A)) {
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
  for (const sn of RUN_SETS) {
    const ids = SETS[sn];
    setRes[sn] = { ids: ids, worst: [] };
    for (const P of POSES) {
      for (const A of ANGLES) {
        const m = await measure(ids, P, A, true);
        const idName = await js('window.Hero.fitCheck.idNames()');
        ids.forEach(function (id) {
          const r = res[id];
          if (!r.built) { return; }
          r.checks++;
          if (!RIGID[id] && m.poke[id] && m.poke[id].px > 0) {
            const pk = m.poke[id], v = pk.poke / pk.px;
            worse(r, 'poke', v, { px: pk.poke, set: sn, pose: P.n, angle: A.n });
            if (v > LIMITS.poke && pk.poke >= LIMITS.pokeMinPx) { r.fails.push('poke-through ' + (v * 100).toFixed(2) + '% (' + pk.poke + ' px) in "' + sn + '", ' + P.n + ', ' + A.n); }
          }
          const al = aloneMask[id + '|' + P.n + '|' + A.n];
          if (!al || al.px < LIMITS.hiddenMinPx || !hiddenAngle(id, A)) { return; }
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
            if (isOuter(o, id)) { return; }
            worse(r, 'hidden', share, { by: o, set: sn, pose: P.n, angle: A.n });
            if (share > LIMITS.hidden) { r.fails.push('hidden ' + (share * 100).toFixed(0) + '% behind ' + o + ' in "' + sn + '", ' + P.n + ', ' + A.n); }
          });
        });
      }
    }
    log('set ' + sn + ' done ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  }

  // 2b) the pets: alone and with every back and off-hand piece, idle and in the equip move, from every side.
  // A pet may not touch or cut into the hunter or his gear (anywhere), must be mostly seen front and three-quarter,
  // may never be in the Status headshot, and must stay inside the Inventory's picture (front and three-quarter)
  const petRes = {};
  const PET_SELF = {};
  if (RUN_PETS.length) {
    // self-test: a floor pet put inside his body must be caught
    await js('(function(){var F=window.Hero.fitCheck;F.set(' + JSON.stringify(eqOf([])) + ');F.pet("slime");F.pose(0,0,0);F.petMove(0,' + (0.9 * info.H) + ',0);})()');
    const st = await js('window.Hero.fitCheck.petView(' + W + ',' + H + ',' + LIMITS.petMm + ')');
    PET_SELF.touch = st.touch; PET_SELF.seen = st.px ? st.seen / st.px : 0;
    PET_SELF.caught = st.touch > LIMITS.petTouchPx || PET_SELF.seen < LIMITS.petSeen;
    log('pet self-test ' + JSON.stringify(PET_SELF));
    RUN_PETS.forEach(function (p) { petRes[p] = { id: p, kind: PETS[p], fails: [], touch: { v: 0 }, unseen: { v: 0 }, head: 0, out: { v: 0 }, checks: 0, built: true }; });
    const bx = [INV.side / INV.w, INV.top / INV.h, 1 - INV.side / INV.w, 1 - INV.bottom / INV.h];
    for (const withId of [null].concat(PET_WITH)) {
      const ids = withId ? [withId] : [];
      const label = withId ? 'with ' + withId : 'alone';
      if (withId && !(await isBuilt(withId))) { log('pets ' + label + ' skipped: not built'); continue; }
      for (const p of RUN_PETS) {
        const r = petRes[p];
        if (!r.built) { continue; }
        await js('(function(){var F=window.Hero.fitCheck;F.set(' + JSON.stringify(eqOf(ids)) + ');F.pet(' + JSON.stringify(p) + ');})()');
        for (const P of PET_POSES) {
          for (const A of ANGLES) {
            await js('window.Hero.fitCheck.pose(' + P.t + ',' + P.p + ',' + A.a + ')');
            const v = await js('window.Hero.fitCheck.petView(' + W + ',' + H + ',' + LIMITS.petMm + ')');
            if (!v.px) { r.built = false; r.fails.push('not built: there is no pet ' + p + ' on this model yet'); break; }
            r.checks++;
            const where = { set: label, pose: P.n, angle: A.n };
            worse(r, 'touch', v.touch, where);
            if (v.touch > LIMITS.petTouchPx) { r.fails.push('touches or cuts into the hunter or his gear (' + v.touch + ' px) ' + label + ', ' + P.n + ', ' + A.n); }
            if (v.head > 0) { r.head = Math.max(r.head, v.head); r.fails.push('seen in the Status headshot (' + v.head + ' px)'); }
            if (A.n === 'front' || A.n === 'three-quarter') {
              const un = 1 - v.seen / v.px;
              worse(r, 'unseen', un, where);
              if (un > 1 - LIMITS.petSeen) { r.fails.push('hidden ' + (un * 100).toFixed(0) + '% behind the hunter ' + label + ', ' + P.n + ', ' + A.n); }
              const iv = await js('window.Hero.fitCheck.petView(' + INV.w + ',' + INV.h + ',' + LIMITS.petMm + ',true)');
              if (iv.box) {
                const o = Math.max(bx[0] - iv.box[0], bx[1] - iv.box[1], iv.box[2] - bx[2], iv.box[3] - bx[3], 0);
                worse(r, 'out', o, where);
                if (o > 0) { r.fails.push('out of the Inventory picture (' + (o * 100).toFixed(1) + '% of it) ' + label + ', ' + P.n + ', ' + A.n); }
              }
            }
          }
          if (!r.built) { break; }
        }
      }
      log('pets ' + label + ' done ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
    }
    await js('window.Hero.fitCheck.pet(null)');
  }

  // 3) pictures: each item alone front, side, back (equip peak too), and each set
  const PIC_ITEMS = PART ? RUN : Object.keys(ITEMS);
  for (const id of PIC_ITEMS) {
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
    if (RUN_SETS.indexOf(sn) < 0) { continue; }
    await shot(SETS[sn], 0, 0, 0, 'set-' + si + '-front.png', 240, 380);
    await shot(SETS[sn], 0, 0, Math.PI / 2, 'set-' + si + '-side.png', 240, 380);
    await shot(SETS[sn], 0, 0, Math.PI, 'set-' + si + '-back.png', 240, 380);
    await shot(SETS[sn], 0, 1, -0.6, 'set-' + si + '-equip.png', 240, 380);
  }
  // each pet: front, three-quarter, back with the cloak, equip with the shield, and in the Inventory's own picture
  for (const p of RUN_PETS) {
    const pic = async function (ids, t, pp, a, file, w, h, inv) {
      const url = await js('(function(){var F=window.Hero.fitCheck;F.set(' + JSON.stringify(eqOf(ids)) + ');F.pet(' + JSON.stringify(p) + ');F.pose(' + t + ',' + pp + ',' + a + ');return F.shot(' + w + ',' + h + (inv ? ',true' : '') + ');})()');
      fs.writeFileSync(path.join(OUT, file), Buffer.from(url.split(',')[1], 'base64'));
    };
    await pic([], 0, 0, 0, 'pet-' + p + '-front.png', 240, 380);
    await pic([], 0, 0, -0.6, 'pet-' + p + '-tq.png', 240, 380);
    await pic(['cloak'], 0, 0, Math.PI, 'pet-' + p + '-back.png', 240, 380);
    await pic(['shield', 'sword'], 0, 1, -0.6, 'pet-' + p + '-equip.png', 240, 380);
    await pic([], 0, 0, -0.6, 'pet-' + p + '-inv.png', INV.w, INV.h, true);
  }
  await js('window.Hero.fitCheck.pet(null)');
  await shot([], 0, 0, 0, 'bare-front.png', 240, 380);
  await shot([], 0, 0, Math.PI, 'bare-back.png', 240, 380);
  const secs = (Date.now() - t0) / 1000;

  // ---------- results ----------
  const pass = {}, rep = {};
  Object.keys(petRes).forEach(function (p) {
    const r = petRes[p];
    r.pass = r.fails.length === 0 && r.checks > 0 && PET_SELF.caught;
    if (r.pass) { pass[p] = true; }
    rep[p] = 'pet (' + (r.kind === 'floor' ? 'by his left foot' : 'at his left shoulder') + '); most touching ' + r.touch.v + ' px' + (r.touch.set ? ' (' + r.touch.set + ', ' + r.touch.pose + ', ' + r.touch.angle + ')' : '') +
      '; most hidden ' + (r.unseen.v * 100).toFixed(0) + '%' + (r.unseen.set ? ' (' + r.unseen.set + ', ' + r.unseen.pose + ', ' + r.unseen.angle + ')' : '') +
      '; in the headshot ' + r.head + ' px; out of the Inventory picture ' + (r.out.v * 100).toFixed(1) + '%; ' + r.checks + ' checks' + (r.fails.length ? '; FAILED: ' + r.fails[0] + (r.fails.length > 1 ? ' (+' + (r.fails.length - 1) + ' more)' : '') : '');
  });
  Object.keys(res).forEach(function (id) {
    const r = res[id];
    if (PART && !r.full) { return; }
    // if the self-test was not caught, the check itself is broken: then nothing passes
    r.pass = r.fails.length === 0 && r.checks > 0 && selfTest.caught;
    if (r.pass) { pass[id] = true; }
    rep[id] = (r.rigid ? 'rigid piece; ' : 'skinned; ') + 'worst poke-through ' + (r.poke.v * 100).toFixed(2) + '%' + (r.poke.set ? ' (' + r.poke.set + ', ' + r.poke.pose + ', ' + r.poke.angle + ')' : '') +
      '; worst hidden ' + (r.hidden.v * 100).toFixed(0) + '%' + (r.hidden.by ? ' behind ' + r.hidden.by : '') +
      '; worst sunk ' + (r.sunk.v * 100).toFixed(0) + '%' + (r.sunk.pose ? ' (' + r.sunk.pose + ', ' + r.sunk.angle + ')' : '') + '; ' + r.checks + ' checks' + (r.fails.length ? '; FAILED: ' + r.fails[0] + (r.fails.length > 1 ? ' (+' + (r.fails.length - 1) + ' more)' : '') : '');
  });
  const stamp = new Date().toISOString();
  const judged = Object.keys(res).filter(function (id) { return !PART || res[id].full; }).concat(Object.keys(petRes));
  const passed = judged.filter(function (id) { return pass[id]; }), failed = judged.filter(function (id) { return !pass[id]; });
  fs.writeFileSync(path.join(OUT, PART ? 'part.json' : 'result.json'), JSON.stringify({ when: stamp, mode: MODE, only: only, seconds: secs, selfTest: selfTest, petSelfTest: PET_SELF, limits: LIMITS, poses: POSES, angles: ANGLES, sets: SETS, design: DESIGN, items: res, pets: petRes, passed: passed, failed: failed, report: rep }, null, 1));
  if (!PART) {
    fs.writeFileSync(path.join(ROOT, 'js', 'fit-pass.js'),
      '/* Written by tools/fitcheck.cjs on ' + stamp + ' (' + secs.toFixed(0) + ' s).\n' +
      '   Every item alone and in ' + Object.keys(SETS).length + ' sets, ' + POSES.length + ' poses x ' + ANGLES.length + ' angles; every pet alone and with each back and off-hand piece.\n' +
      '   Limits: poke-through <= ' + (LIMITS.poke * 100) + '% of the item (or under ' + LIMITS.pokeMinPx + ' px), hidden behind a non-designed item <= ' + (LIMITS.hidden * 100) + '% (other item < ' + LIMITS.layerMm + ' mm in front), sunk into the body (body < ' + LIMITS.sunkMm + ' mm in front) <= ' + (LIMITS.sunk * 100) + '%.\n' +
      '   Pets: touching the hunter or his gear (< ' + LIMITS.petMm + ' mm) at most ' + LIMITS.petTouchPx + ' px, at least ' + (LIMITS.petSeen * 100) + '% seen front and three-quarter, never in the headshot, inside the Inventory picture.\n' +
      '   shirt, cargo and runners are the model\'s own clothes: Hero.wear always shows them; their numbers are for information.\n' +
      '   Self-test (plate moved 2 cm into the body): sunk ' + ((selfTest.sunk || 0) * 100).toFixed(0) + '%, poke-through ' + ((selfTest.poke || 0) * 100).toFixed(1) + '%: ' + (selfTest.caught ? 'caught, the check works' : 'NOT caught, so nothing passes') + '.\n' +
      '   Pet self-test (slime inside his body): ' + (PET_SELF.caught ? 'caught' : 'NOT caught, so no pet passes') + '.\n' +
      '   Passed: ' + passed.join(', ') + '\n   Failed: ' + (failed.join(', ') || 'none') + ' */\n' +
      'window.FIT_PASS = ' + JSON.stringify(pass) + ';\n' +
      'window.FIT_REPORT = ' + JSON.stringify(rep, null, 1) + ';\n');
  }
  // the report
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  let h = '<!doctype html><meta charset="utf-8"><title>Life RPG fit check</title><style>body{background:#05070c;color:#cfe8ff;font:13px system-ui;margin:16px}td,th{border-bottom:1px solid #1c3a55;padding:6px;vertical-align:top;text-align:left}img{height:150px;margin-right:3px;border:1px solid #1c3a55}.p{color:#5fd38a;font-weight:700}.f{color:#ff4d6d;font-weight:700}</style>';
  h += '<h1>Life RPG fit check</h1><p>' + esc(stamp) + ', ' + secs.toFixed(0) + ' s. Every item alone and in ' + Object.keys(SETS).length + ' full sets; poses: ' + POSES.map(function (p) { return p.n; }).join(', ') + '; angles: ' + ANGLES.map(function (a) { return a.n; }).join(', ') + '.</p>';
  h += '<p>Limits: poke-through (body or an inner item seen inside the item) at most ' + (LIMITS.poke * 100) + '% of the item\'s pixels or under ' + LIMITS.pokeMinPx + ' px (counted in solid 3 x 3 px patches, so a 1-2 px seam line at an opening is not counted); hidden behind an item that is not its outer layer by design at most ' + (LIMITS.hidden * 100) + '% (only counted when the item shows at least ' + LIMITS.hiddenMinPx + ' px alone, and only where the other item is less than ' + LIMITS.layerMm + ' mm in front of it, so it takes its place; for the pack, quiver and sheaths, which sit just behind what he wears, from the front and the back only); sunk into the body at most ' + (LIMITS.sunk * 100) + '% (skinned pieces from every side, rigid pieces front and three-quarter; for a held weapon, shield or tome the hand that grips it is left out; for a worn piece only body within ' + LIMITS.sunkMm + ' mm in front of it counts, so the back of the circlet behind his head does not). Render ' + W + ' x ' + H + ' px.</p>';
  h += '<p>Self-test first: the plate moved 2 cm into the body gives sunk ' + ((selfTest.sunk || 0) * 100).toFixed(0) + '% and poke-through ' + ((selfTest.poke || 0) * 100).toFixed(1) + '%, so it is ' + (selfTest.caught ? '<b class="p">caught</b>: the check works.' : '<b class="f">NOT caught</b>: the check is broken and nothing passes.') + '</p>';
  h += '<p>shirt, cargo and runners are the model\'s own clothes; the app always shows them. Their numbers are here for information.</p>';
  if (PART) { h += '<p><b>Part check</b> of ' + esc(only.join(', ')) + ' (with every set they are in). js/fit-pass.js is left as it was: only a full check writes it.</p>'; }
  h += '<p>Passed: <b class="p">' + esc(passed.join(', ')) + '</b><br>Failed: <b class="f">' + esc(failed.join(', ') || 'none') + '</b></p>';
  if (Object.keys(petRes).length) {
    h += '<h2>Pets</h2><p>Each pet alone and with every back and off-hand piece (' + esc(PET_WITH.join(', ')) + '), in ' + PET_POSES.map(function (p) { return p.n; }).join(', ') + ', from every side. Limits: touching the hunter or his gear (less than ' + LIMITS.petMm + ' mm apart at the same pixel) at most ' + LIMITS.petTouchPx + ' px; at least ' + (LIMITS.petSeen * 100) + '% seen front and three-quarter; never in the Status headshot; inside the Inventory picture (' + INV.w + ' x ' + INV.h + ' px less the slot columns and hint line). Self-test (slime inside his body): ' + (PET_SELF.caught ? '<b class="p">caught</b>' : '<b class="f">NOT caught</b>: no pet passes') + '.</p>';
    h += '<table><tr><th>Pet</th><th>Result</th><th>Worst numbers</th><th>Pictures (front, three-quarter, back with cloak, equip with shield, Inventory)</th></tr>';
    Object.keys(petRes).forEach(function (p) {
      const r = petRes[p];
      h += '<tr><td><b>' + p + '</b><br>' + r.kind + '</td><td class="' + (r.pass ? 'p">PASS' : 'f">FAIL') + '</td><td>' + esc(rep[p]) + (r.fails.length ? '<br><small>' + r.fails.slice(0, 6).map(esc).join('<br>') + '</small>' : '') + '</td><td>' +
        ['front', 'tq', 'back', 'equip', 'inv'].map(function (v) { return '<img src="pet-' + p + '-' + v + '.png">'; }).join('') + '</td></tr>';
    });
    h += '</table><h2>Items</h2>';
  }
  h += '<table><tr><th>Item</th><th>Result</th><th>Worst numbers</th><th>Pictures (front, side, back, equip)</th></tr>';
  Object.keys(res).forEach(function (id) {
    const r = res[id];
    if (PART && !r.full) { return; }
    h += '<tr><td><b>' + id + '</b><br>' + r.slot + (r.rigid ? ', rigid' : ', skinned') + '</td><td class="' + (r.pass ? 'p">PASS' : 'f">FAIL') + '</td><td>' + esc(rep[id]) + (r.fails.length ? '<br><small>' + r.fails.slice(0, 6).map(esc).join('<br>') + '</small>' : '') + '</td><td>' +
      ['front', 'side', 'back', 'equip'].map(function (v) { return '<img src="item-' + id + '-' + v + '.png">'; }).join('') + '</td></tr>';
  });
  h += '</table><h2>Sets</h2><table>';
  RUN_SETS.forEach(function (sn) {
    h += '<tr><td><b>' + esc(sn) + '</b><br>' + esc(SETS[sn].join(', ')) + '</td><td>' + ['front', 'side', 'back', 'equip'].map(function (v) { return '<img src="' + setFiles[sn] + '-' + v + '.png">'; }).join('') + '</td></tr>';
  });
  h += '</table><h2>Bare hunter</h2><img src="bare-front.png"><img src="bare-back.png">';
  fs.writeFileSync(path.join(OUT, PART ? 'part.html' : 'report.html'), h);
  log('done in ' + secs.toFixed(1) + ' s; passed ' + passed.join(',') + '; failed ' + failed.join(','));
}

app.on('window-all-closed', function () {});
app.whenReady().then(function () {
  main().then(function () { log('exit 0'); dropLock(); process.exit(0); }, function (e) { log('ERROR ' + (e && e.stack || e)); dropLock(); process.exit(1); });
});
