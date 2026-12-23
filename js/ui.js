/* Copied from the agreed mockup by tools/extract-mockup.js, then made real by hand */
/* ================= icons ================= */
var IC = {
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>',
  unlock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 017.6-1.8"/></svg>',
  status: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20.5c.8-4 3.8-6.2 7.5-6.2s6.7 2.2 7.5 6.2"/></svg>',
  quests: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="4.5" y="3.5" width="15" height="17" rx="1"/><path d="M8 8.5l1.4 1.4L12 7.3M8 14h8M8 17h5"/></svg>',
  inv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3.5 11h17v8.5h-17zM3.5 11V8.5c0-2.5 4-4 8.5-4s8.5 1.5 8.5 4V11"/><path d="M10.5 10h3v4h-3z"/></svg>',
  shop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 8h14l-1 12.5H6z"/><path d="M9 10V6.5a3 3 0 016 0V10"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/></svg>',
  flame: '<svg viewBox="0 0 24 24" fill="none" stroke="' + SYS2 + '" stroke-width="1.6"><path d="M12 21c-4 0-6.5-2.6-6.5-6.2 0-3.6 3-5.4 3.6-9.3 2.4 1.4 3.4 3.8 3.4 5.6.9-.6 1.6-1.8 1.7-3.1 2.2 1.9 4.3 4.3 4.3 6.8 0 3.6-2.5 6.2-6.5 6.2z"/></svg>',
  coin: '<svg viewBox="0 0 24 24" fill="none" stroke="#f6c95a" stroke-width="1.6"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="5"/><path d="M12 9.5v5"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="' + SYS2 + '" stroke-width="1.6"><path d="M12 19V6M6.5 11.5L12 6l5.5 5.5"/></svg>',
  rune: '<svg viewBox="0 0 24 24" fill="none" stroke="' + SYS2 + '" stroke-width="1.8"><path d="M12 3l7 9-7 9-7-9z"/><path d="M12 8v8M9 12h6"/></svg>',
  hanger: '<svg viewBox="0 0 24 24" fill="none" stroke="' + SYS2 + '" stroke-width="1.4"><path d="M12 8.5a2 2 0 112-2M12 8.5v1.5L3 16.5h18L12 10"/></svg>',
  paw: '<svg viewBox="0 0 24 24" fill="none" stroke="' + SYS2 + '" stroke-width="1.4"><circle cx="7" cy="10" r="1.8"/><circle cx="17" cy="10" r="1.8"/><circle cx="10" cy="6" r="1.8"/><circle cx="14" cy="6" r="1.8"/><path d="M12 12.5c-3 0-5 3.5-4 5.5s3 .8 4 .8 3 1.2 4-.8-1-5.5-4-5.5z"/></svg>',
  crown: '<svg viewBox="0 0 24 24" fill="none" stroke="' + SYS2 + '" stroke-width="1.4"><path d="M4 17.5L3 8l5 4 4-6 4 6 5-4-1 9.5z"/><path d="M4 20h16"/></svg>'
};

function chestSvg(cls) {
  return '<svg class="' + (cls || '') + '" viewBox="0 0 120 100" fill="none">' +
    '<path class="sl-beam" d="M30 47 L8 0 H112 L90 47 Z" fill="url(#slBeam)"/>' +
    '<defs><linearGradient id="slBeam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" style="stop-color:var(--sys-2)" stop-opacity=".7"/><stop offset="1" style="stop-color:var(--sys-2)" stop-opacity="0"/></linearGradient></defs>' +
    '<rect x="15" y="47" width="90" height="44" rx="3" style="fill:var(--chest-a);stroke:var(--sys-2)" stroke-width="2"/>' +
    '<path d="M15 62h90" style="stroke:var(--sys)" stroke-width="1.2" opacity=".6"/>' +
    '<g class="sl-lid"><path d="M15 47 V34 C15 20 105 20 105 34 V47 Z" style="fill:var(--chest-b);stroke:var(--sys-2)" stroke-width="2"/>' +
    '<path d="M55 26 h10 v21 h-10z" style="fill:var(--chest-c);stroke:var(--sys-2)" stroke-width="1.4"/></g>' +
    '<rect x="53" y="50" width="14" height="14" rx="2" style="fill:var(--chest-c)" stroke="#f6c95a" stroke-width="1.6"/>' +
    '<circle cx="60" cy="56" r="2" fill="#f6c95a"/>' +
    '</svg>';
}

function lookSvg(i) {
  var body = i === 2 ? '<path d="M10 120 C16 96 30 80 50 78 C70 80 84 96 90 120 Z"/><path d="M41 80 L50 100 L59 80" stroke="' + SYS2 + '" stroke-width="1.5" fill="none"/>'
                     : '<path d="M20 120 C22 94 34 79 50 79 C66 79 78 94 80 120 Z"/>';
  var head = '<circle cx="50" cy="50" r="18"/>';
  var hair = '';
  if (i === 0) { hair = '<path d="M31 48 L33 31 L40 37 L43 25 L50 33 L56 23 L60 34 L67 28 L69 48 C62 39 38 39 31 48 Z"/>'; }
  if (i === 1) { hair = '<path d="M31 47 C29 31 42 25 55 27 C66 29 73 37 70 47 C62 39 45 35 31 47 Z"/>'; }
  if (i === 2) { hair = '<path d="M31 47 C31 28 69 28 69 47 C69 56 66 62 66 62 C66 45 58 38 50 38 C42 38 34 45 34 62 C34 62 31 56 31 47 Z"/>'; }
  return '<svg viewBox="0 0 100 120" fill="' + (LOOK === 'ember' ? '#221207' : '#071422') + '" stroke="' + (LOOK === 'ember' ? '#ffb070' : '#5fd3ff') + '" stroke-width="1.8">' + body + head + hair + '</svg>';
}

/* ================= state ================= */
var STATS = {
  STR: { n: 'Strength', d: 'Training' },
  VIT: { n: 'Vitality', d: 'Sleep, food, water' },
  AGI: { n: 'Agility', d: 'Steps, cardio' },
  INT: { n: 'Intelligence', d: 'Reading, learning' },
  SEN: { n: 'Sense', d: 'Focus, screen time, mind' }
};
var STAT_KEYS = ['STR', 'VIT', 'AGI', 'INT', 'SEN'];
var KIND = { tap: 'TAP', count: 'COUNT', timer: 'TIMER', health: 'HEALTH', screen: 'SCREEN TIME', pen: 'PENALTY', quit: 'QUIT' };
/* real-life proof on Status: the start (Awakening) against the last 7 days; made in proofView() */
/* hidden-quest templates, from the habit research */
var TPL = {
  quit: { n: 'Quit or avoid', d: 'Stop something. A clean-day counter and a Craving timer. A slip never wipes your level.', kind: 'quit' },
  daily: { n: 'Do daily', d: 'Start tiny, every day. The target rises with your rank.', kind: 'tap' },
  count: { n: 'Count', d: 'A number to reach each day, like reps or pages.', kind: 'count' },
  timer: { n: 'Timer', d: 'Minutes of something each day.', kind: 'timer' },
  project: { n: 'Project', d: 'Steps you type, one at a time, a few days apart.', kind: 'line' }
};
var RANKS = Rules.RANKS;
var PLAN = Store.plan();
var RANK_FROM = Rules.ranks(PLAN);
var DEMO = Store.demo;

/* gear: rank colours and slots. The 3D look of each item is in js/hunter.js and js/garments.js (same ids as the catalogue). */
var RC ={ E: '#9aa6b2', D: '#5fd38a', C: '#3ec6ff', B: '#a070ff', A: '#ffa040', S: '#ff4d6d' };
var SLOT_L = ['head', 'chest', 'hands', 'legs', 'feet'];
var SLOT_R = ['back', 'main', 'off', 'neck', 'ring'];
var SLOT_N = { head: 'HEAD', chest: 'CHEST', hands: 'HANDS', legs: 'LEGS', feet: 'FEET', back: 'BACK', main: 'MAIN', off: 'OFF-HAND', neck: 'NECK', ring: 'RING' };
var SLOT_W = { head: 'Head', chest: 'Chest', hands: 'Hands', legs: 'Legs', feet: 'Feet', back: 'Back', main: 'Main hand', off: 'Off hand', neck: 'Neck', ring: 'Ring' };
var SLOT_IC = {
  head: '<path d="M5 15a7 7 0 0114 0v3H5z"/><path d="M9 15h6M12 8v4"/>',
  chest: '<path d="M8 4l4 2 4-2 4 3-2 4v9H6v-9L4 7z"/>',
  hands: '<path d="M8 20v-6l-3-4 1.5-1.2L9 11V5.5a1.3 1.3 0 012.6 0V10V4.5a1.3 1.3 0 012.6 0V10V6a1.3 1.3 0 012.6 0v8l-2 6z"/>',
  legs: '<path d="M7 3h10l1 18h-4l-2-11-2 11H6z"/>',
  feet: '<path d="M8 3h5v10l6 3v4H6l1-7z"/>',
  back: '<path d="M7 4h10l3 16-5-2-3 3-3-3-5 2z"/>',
  main: '<path d="M20 4l-9 9M20 4h-4M20 4v4M8 12l4 4M10 14l-5 5M4 18l2 2"/>',
  off: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',
  neck: '<path d="M6 4c0 6 3 8 6 8s6-2 6-8"/><path d="M12 12l3 4-3 4-3-4z"/>',
  ring: '<circle cx="12" cy="14" r="6"/><path d="M10 6h4l1.5 2h-7z"/>',
  tome: '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M5 17a3 3 0 013-3h11M12 7v4M10 9h4"/>',
  dagger: '<path d="M19 5l-8 8M9 13l2 2M10 14l-5 5"/>'
};
/* the catalogue (shop and loot, 23 Dec): 74 items, 10 pets, 19 titles, 3 Shop chests, 7 chest kinds, in js/items.js */
var CAT = window.CATALOG, ITEMS = CAT.ITEMS, SETS = CAT.SETS, PETS = CAT.PETS, TITLES = CAT.TITLES, CRATES = CAT.CRATES, CHESTS = CAT.CHESTS;
function iconOf(id, slot) {
  var k = id ? (ITEMS[id].ic || ITEMS[id].slot) : slot;
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">' + SLOT_IC[k] + '</svg>';
}
function bonusText(b) {
  var t = [];
  for (var k in b) { t.push(k + ' +' + b[k]); }
  return t.length ? t.join(' · ') : 'no bonus';
}
/* the gear bonus: what he wears, plus the pet that follows him */
function gearOf(stat) { return Rules.gearBonus(S, CAT, stat, window.FIT_PASS || null); }

var S;
/* the demo hunter (?demo=1 only): the mockup's example state, for showing the app and for the tests */
function initState() {
  var today = Rules.dayKey();
  S = Rules.newHunter(PLAN, { name: 'KAITO', look: 0, goal: 'STR', steps: 6100, sleep: 395, social: 95 }, today);
  S.level = 4; S.exp = 120; S.gold = 340; S.streak = 13; S.best = 21; S.created = Rules.addDays(today, -22);
  S.stats = { STR: { v: 12, xp: 40 }, VIT: { v: 10, xp: 70 }, AGI: { v: 11, xp: 20 }, INT: { v: 13, xp: 55 }, SEN: { v: 9, xp: 85 } };
  S.equip.main = 'dagger';
  // the shop's demo state (made up, as the mockup): the starter gear, a hood and wraps; Newly Awakened and Early Riser; no pet yet
  S.bag = ['shirt', 'cargo', 'runners', 'dagger', 'hood', 'wraps'];
  S.title = 'new'; S.titles = ['new', 'early']; S.pets = []; S.pet = null; S.crates = {};
  S.health = { synced: true, at: '07:10', steps: 6240, sleep: 430, workout: 0, mindful: 0 };
  S.custom = [{ id: 'h1', hidden: true, cover: 'Project Shadow', tpl: 'quit', kind: 'quit', stat: 'VIT', slot: 'pm', exp: 20, gold: 10 }];
  S.clean = { h1: 12 };
  // to-dos: made-up examples (one today, one late, one in two days)
  S.todos = [
    { id: 't1', name: 'Book the car service', day: today, stat: 'INT', done: false, doneDay: null },
    { id: 't2', name: 'Renew the gym card', day: Rules.addDays(today, -1), stat: 'STR', done: false, doneDay: null },
    { id: 't3', name: 'Buy a birthday gift', day: Rules.addDays(today, 2), stat: 'SEN', done: false, doneDay: null }
  ];
  S.tdN = 4; S.td = null;
  Store.priv.names.h1 = 'No energy drinks'; Store.priv.names['x-r1'] = 'Water the plants'; Store.priv.names['x-r2'] = 'Plan the week';
  for (var i = 1; i <= 22; i++) { var d = Rules.addDays(today, -i); S.log[d] = { min: i <= 13, full: i % 3 === 0, exp: 80 }; S.proof.days[d] = { steps: 7000 + (i * 137) % 1800, sleep: 400 + (i * 17) % 50, social: 50 + (i * 7) % 20 }; }
  S.proof.start.push = 15; S.proof.push = 26;
  S.start.forEach(function (s) { s.done = true; });
  // answers and quest lines (made up): the club line's first step was two days ago, so step 2 opens today (NEW);
  // the kitchen line waits for tomorrow; a hidden project (step names on this phone only) is at step 2 of 3
  S.facts = { push: 15, clubs: ['Riverside Runners', 'Parkrun Crew', 'Hill Harriers'], resetDay: Rules.addDays(today, 5) };
  S.lines = { 'x-l1': { done: { scout: Rules.addDays(today, -2) } }, 'x-l2': { done: { pick: today } }, h2: { done: { s1: Rules.addDays(today, -4) } } };
  S.custom.push({ id: 'h2', hidden: true, cover: 'Project Atlas', tpl: 'project', kind: 'line', stat: 'INT', steps: 3, gap: 2, exp: 15, gold: 5, created: Rules.addDays(today, -6) });
  Store.priv.names.h2 = 'Learn to cook five meals'; Store.priv.names['h2.1'] = 'Pick five recipes'; Store.priv.names['h2.2'] = 'Buy a good pan'; Store.priv.names['h2.3'] = 'Cook the first meal';
  Rules.refresh(PLAN, S, today);
  Q('x-sleep').done = true;
  Q('x-water').val = 3;
  S.tab = 'status'; S.pending = {}; S.eqSlot = null; S.eqItem = null; S.pinOpen = false; S.hb = null;
  awk = null;
}
var awk = null;
var timerId = null;

function need(l) { return Rules.need(l, PLAN); }
function rankOf(l) { return Rules.rankOf(l, PLAN); }
/* every item is fit-checked before release (Tino's rule): only items in FIT_PASS are shown or dropped */
function fitOk(id) { return Rules.STARTERS.indexOf(id) >= 0 || !window.FIT_PASS || !!window.FIT_PASS[id]; }
/* the shop (job 113, 23 Dec). Pets pass the fit check by their id too. SH is the Shop's screen state, never saved */
var SH = { tab: 'gear', rank: null, tryOn: null };
function petOk(id) { return !!id && !!PETS[id] && (!window.FIT_PASS || !!window.FIT_PASS[id]); }
function canRank(r) { return Rules.canRank(S, r, PLAN); }
function owned(id) { return S.bag.indexOf(id) >= 0; }
/* the items of a rank from a source (shop or chest): only those that passed the fit check are shown */
function idsOf(rank, src) { return Object.keys(ITEMS).filter(function (id) { return ITEMS[id].r === rank && ITEMS[id].src === src && fitOk(id); }); }
function hasTitle(id) { return Rules.hasTitle(S, CAT, id); }
function coinP(p) { return '<span class="sh-p">' + IC.coin + n0(p) + '</span>'; }
/* a chest's kind, name and colour (Supply Crate grey, Hunter's Cache blue, Monarch's Vault gold, Streak chest flame, Hard Mode red) */
function chestKind(c) { return c && CHESTS[c.kind] ? c.kind : 'rank'; }
function chestName(c) { var k = chestKind(c); return k === 'rank' ? c.tier + ' Chest' : CHESTS[k].n; }
function chestPic(c, cls, id) {
  var col = CHESTS[chestKind(c)].col;
  return chestSvg(cls).replace('<svg class', '<svg' + (id ? ' id="' + id + '"' : '') + (col ? ' style="--sys-2:' + col + ';--sys:' + col + ';filter:drop-shadow(0 0 8px ' + col + ')"' : '') + ' class');
}
function realName(q) { return Store.priv.names[q.id] || q.name || ''; }
function Q(id) { for (var i = 0; i < S.quests.length; i++) { if (S.quests[i].id === id) { return S.quests[i]; } } return null; }
function pct(a, b) { return Math.max(0, Math.min(100, Math.round(a / b * 100))); }
function n0(x) { return Number(x).toLocaleString('en-US'); }
function hm(min) { return Math.floor(min / 60) + ' h ' + String(min % 60).padStart(2, '0'); }
function mmss(s) { return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function pendingSum() { var t = 0; for (var k in S.pending) { t += S.pending[k]; } return t; }
function nowHM() { return Rules.timeKey(); }
function toMidnight() {
  var s = Rules.toMidnight();
  return String(Math.floor(s / 3600)).padStart(2, '0') + ':' + String(Math.floor(s % 3600 / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

/* ================= render ================= */
function render() {
  var v = document.getElementById('sl-view');
  var top = v.scrollTop;
  var html = '';
  // titles: one earned since the last look is kept for good; a set title goes when the set is no longer worn
  announceTitles(Rules.earnTitles(S, CAT));
  Rules.titleOf(S, CAT);
  if (S.tab === 'status') { html = viewStatus(); }
  if (S.tab === 'quests') { html = viewQuests(); }
  if (S.tab === 'inv') { html = viewInv(); }
  if (S.tab === 'shop') { html = viewShop(); }
  v.innerHTML = html;
  v.scrollTop = top;
  renderTabs();
  heroAttach();
  if (!DEMO && S && S.day) { Store.save(S); }
}
/* a line at the top when the quests are still the made-up examples, or the online store is not reached */
function bannerView() {
  var st = Store.status();
  if (DEMO) { return '<div class="ap-banner">Demo: made-up example hunter. Nothing is saved.</div>'; }
  // the login ended (System Audit, 23 Dec: it was silent): the game is only on this phone until he signs in again
  if (st.ended) { return '<div class="ap-banner is-warn"><b>Signed out:</b> sign in again to keep your game online. <button class="ap-rename" onclick="openSignIn()">Sign in</button></div>'; }
  if (st.example) { return '<div class="ap-banner is-warn">These are <b>example quests</b>. Your own plan comes in after you sign in (Settings › Account), or from a plan file.</div>'; }
  if (st.signedIn && st.error && st.pending) { return '<div class="ap-banner">Saved on this phone. It goes online when there is signal.</div>'; }
  return '';
}
/* the 3D hunter (module script below) draws into #hero-stage (Inventory) and #hero-head (Status) */
function heroAttach() {
  if (!window.Hero || !S) { return; }
  window.Hero.attach(document.getElementById('hero-stage'), document.getElementById('hero-head'));
  var eq = S.equip;
  // trying on from the Shop: shown on the hunter, never equipped until bought
  if (SH.tryOn && ITEMS[SH.tryOn]) { eq = {}; for (var s in S.equip) { eq[s] = S.equip[s]; } eq[ITEMS[SH.tryOn].slot] = SH.tryOn; }
  window.Hero.wear(eq, S.look);
  // the pet that follows him (window.Hero.pet comes with the pets' 3D shapes)
  if (window.Hero.pet) { window.Hero.pet(petOk(S.pet) ? S.pet : null); }
}
/* a title earned: a toast once (not in the demo, whose made-up hunter has them all) */
function announceTitles(list) {
  if (!list.length || DEMO) { return; }
  var t = 'NEW TITLE · ' + list.map(function (id) { return esc(TITLES[id].n).toUpperCase(); }).join(' · ');
  setTimeout(function () { toast(t); }, 2600);
}
window.heroReady = function () { heroAttach(); };
function renderTabs() {
  var t = [['status', 'STATUS', IC.status], ['quests', 'QUESTS', IC.quests], ['inv', 'INVENTORY', IC.inv], ['shop', 'SHOP', IC.shop]];
  var h = '', ns = newSteps();   // a quest-line step that opened today: a dot on Quests, and a toast once
  announceSteps(ns);
  for (var i = 0; i < t.length; i++) {
    var badge = (t[i][0] === 'status' && S.points > 0) || (t[i][0] === 'inv' && S.chests.length > 0) || (t[i][0] === 'quests' && ns.length > 0);
    h += '<button class="sl-tab' + (S.tab === t[i][0] ? ' is-on' : '') + '" onclick="go(\'' + t[i][0] + '\')">' +
      '<span class="' + (badge ? 'sl-tab-badge' : '') + '">' + t[i][2] + '</span>' + t[i][1] + '</button>';
  }
  document.getElementById('sl-tabs').innerHTML = h;
}
function go(tab) {
  if (S.tab !== tab) { document.getElementById('sl-view').scrollTop = 0; }
  SH.tryOn = null;
  S.tab = tab; closeOv(); render();
}

function viewStatus() {
  var r = rankOf(S.level);
  var h = '<div class="sl-page">' +
    '<div class="sl-head"><div class="sl-head-t">STATUS</div><div class="sl-head-r"><button class="sl-icon-btn" onclick="openSettings()" aria-label="Settings">' + IC.gear + '</button></div></div>' + bannerView() +
    '<section class="sl-win"><div class="sl-win-title">HUNTER</div>' +
    '<div class="sl-hunter"><button class="sl-portrait" onclick="go(\'inv\')" aria-label="Open the inventory"><div class="sl-headshot" id="hero-head">' + lookSvg(S.look) + '</div></button><div>' +
    '<div class="sl-lvl"><span class="sl-lvl-n">' + S.level + '</span><span class="sl-lvl-l">LEVEL</span></div>' +
    '<dl class="sl-kv"><dt>NAME</dt><dd>' + esc(S.name) + '</dd><dt>RANK</dt><dd>' + r + '-Rank Hunter</dd><dt>TITLE</dt><dd><button class="sh-link" style="color:' + RC[TITLES[S.title].r] + '" onclick="shopTo(\'titles\')" aria-label="Change your title">' + TITLES[S.title].n + ' ›</button></dd></dl>' +
    '</div></div>' +
    '<div class="sl-exp"><div class="sl-exp-t"><span>EXP</span><span>' + S.exp + ' / ' + need(S.level) + '</span></div><div class="sl-bar"><i style="width:' + pct(S.exp, need(S.level)) + '%"></i></div></div>' +
    '<div class="sl-chips">' +
    '<button class="sl-chip" onclick="go(\'inv\')">' + IC.coin + '<span><b class="sl-gold">' + n0(S.gold) + '</b><small>Gold</small></span></button>' +
    '<button class="sl-chip" onclick="openStreak()">' + IC.flame + '<span><b>' + S.streak + '</b><small>Day streak' + (S.hard ? ' · Hard' : '') + '</small></span></button>' +
    '</div></section>';

  h += proofView();
  // stats
  var left = S.points - pendingSum();
  h += '<section class="sl-win"><div class="sl-win-title">STATS</div>' +
    '<div class="sl-points"><span class="sl-label">Points to assign</span><b class="' + (left > 0 ? 'is-live' : '') + '">' + left + '</b></div>';
  for (var i = 0; i < STAT_KEYS.length; i++) {
    var k = STAT_KEYS[i], st = S.stats[k], p = S.pending[k] || 0, gr = gearOf(k);
    h += '<div class="sl-stat"><div class="sl-hex">' + k + '</div><div><div class="sl-stat-n">' + STATS[k].n + '</div><div class="sl-stat-d">' + STATS[k].d + (gr ? ' · <span class="sl-gold">gear +' + gr + '</span>' : '') + '</div>' +
      '<div class="sl-bar"><i style="width:' + st.xp + '%"></i></div></div>' +
      '<div class="sl-stat-v">' + (st.v + p + gr) + '<em>' + (p ? '+' + p : '') + '</em></div>' +
      '<div class="sl-pm"><button onclick="pm(\'' + k + '\',-1)"' + (p ? '' : ' disabled') + ' aria-label="Less">&minus;</button>' +
      '<button class="' + (left > 0 ? 'is-on' : '') + '" onclick="pm(\'' + k + '\',1)"' + (left > 0 ? '' : ' disabled') + ' aria-label="More">+</button></div></div>';
  }
  if (S.points > 0) {
    h += '<div class="sl-row2"><button class="sl-btn sl-btn-ghost" onclick="S.pending={};render()">Reset</button>' +
      '<button class="sl-btn" onclick="confirmPoints()"' + (pendingSum() ? '' : ' disabled style="opacity:.4"') + '>Confirm</button></div>';
  } else {
    h += '<div class="sl-stat-hint">Each quest trains one stat (the thin bar). Level up for 3 free points.</div>';
  }
  h += '</section>';

  // rank
  var ri = RANKS.indexOf(r);
  h += '<section class="sl-win"><div class="sl-win-title">RANK</div><div class="sl-ranks">';
  for (var j = 0; j < RANKS.length; j++) {
    h += '<div class="sl-rank' + (j < ri ? ' is-past' : '') + (j === ri ? ' is-now' : '') + '">' + RANKS[j] + '</div>';
  }
  h += '</div><div class="sl-rank-note">' + (r === 'S' ? 'Highest rank reached.' : 'Rank ' + RANKS[ri + 1] + ' at level ' + Rules.ranks(PLAN)[RANKS[ri + 1]] + '. Quests get harder with each rank.') + '</div></section>';
  return h + '</div>';
}

function questRow(q) {
  var cls = 'sl-q' + (q.done ? ' is-done' : '') + (q.failed ? ' is-fail' : '');
  var prog = '', bar = '', ctrl = '';
  var got = '<span class="sl-src is-ok">Cleared · +' + q.exp + ' EXP and +' + q.gold + ' Gold received</span>';
  if (q.kind === 'tap' && q.ask) {
    // a quest that asks (for example "Measure again"): its answer clears it
    var an = q.done ? askAnswer(q.ask) : '';
    prog = q.done ? '[1/1]' : '[0/1]';
    ctrl = q.done ? '<span class="sl-src is-ok">' + (an ? an + ' · ' : 'Cleared · ') + '+' + q.exp + ' EXP and +' + q.gold + ' Gold received</span><button class="sl-link" onclick="askOpen(\'q:' + q.id + '\')">Change</button>'
      : '<span class="sl-src">' + esc(q.how || 'Tap to answer.') + '</span><button class="sl-btn sl-btn-sm" onclick="askOpen(\'q:' + q.id + '\')">' + ASK_BTN[q.ask.type] + '</button>';
  } else if (q.kind === 'tap') {
    prog = q.done ? '[1/1]' : '[0/1]';
    ctrl = q.done ? got : '<span class="sl-src">Tap when you have done it.</span><button class="sl-btn sl-btn-sm" onclick="tapDone(\'' + q.id + '\')">Done</button>';
  }
  if (q.kind === 'count') {
    prog = '[' + q.val + '/' + q.goal + ']';
    bar = '<div class="sl-bar"><i style="width:' + pct(q.val, q.goal) + '%"></i></div>';
    if (q.done) { ctrl = got; } else {
      ctrl = '<span class="sl-src">' + (q.goal - q.val) + q.unit + ' to go</span>' +
        '<button class="sl-btn sl-btn-ghost sl-btn-sm" onclick="cnt(\'' + q.id + '\',-' + q.steps[0] + ')"' + (q.val ? '' : ' disabled style="opacity:.35"') + '>&minus;' + q.steps[0] + '</button>';
      for (var i = 0; i < q.steps.length; i++) {
        ctrl += '<button class="sl-btn sl-btn-sm" onclick="cnt(\'' + q.id + '\',' + q.steps[i] + ')">+' + q.steps[i] + '</button>';
      }
    }
  }
  if (q.kind === 'timer') {
    var tl = timerLeft(q);
    prog = '[' + Math.round((q.goal - tl) / 60) + '/' + Math.round(q.goal / 60) + ' min]';
    bar = '<div class="sl-bar"><i id="tbar-' + q.id + '" style="width:' + pct(q.goal - tl, q.goal) + '%"></i></div>';
    if (q.done) { ctrl = got; } else {
      ctrl = '<span class="sl-timer" id="t-' + q.id + '">' + mmss(tl) + '</span>' +
        '<button class="sl-btn sl-btn-sm" id="tb-' + q.id + '" onclick="timerToggle(\'' + q.id + '\')">' + timerLabel(q) + '</button>';
    }
  }
  if (q.kind === 'health') {
    var hv = S.health[q.src] || 0;
    var fmt = q.src === 'sleep' ? hm : (q.src === 'steps' ? n0 : function (x) { return x + ' min'; });
    if (S.health.synced) {
      prog = '[' + fmt(hv) + '/' + fmt(q.goal) + ']';
      bar = '<div class="sl-bar"><i style="width:' + pct(hv, q.goal) + '%"></i></div>';
      ctrl = q.done ? got : '<span class="sl-src">From Health · synced ' + S.health.at + '. Clears by itself.</span><button class="sl-btn sl-btn-ghost sl-btn-sm" onclick="openSync()">Sync</button>';
    } else {
      prog = '[&mdash;/' + fmt(q.goal) + ']';
      bar = '<div class="sl-bar"><i style="width:0%"></i></div>';
      ctrl = '<span class="sl-src is-warn">No Health numbers yet today.</span><button class="sl-btn sl-btn-sm" onclick="openSync()">Sync</button>';
    }
  }
  if (q.kind === 'screen') {
    var un = q.unit || ' min';
    if (q.typed === null || q.typed === undefined) {
      prog = '[&mdash;/' + q.goal + un + ']';
      bar = '<div class="sl-bar"><i style="width:0%"></i></div>';
      ctrl = '<input class="sl-num" type="number" inputmode="numeric" min="0" placeholder="' + esc(un.trim()) + '" value="' + esc(q.draft || '') + '" oninput="Q(\'' + q.id + '\').draft=this.value" aria-label="' + esc(un.trim()) + ' today">' +
        '<span class="sl-unit">' + esc(q.hint || 'from Settings › Screen Time, in the evening') + '</span>' +
        '<button class="sl-btn sl-btn-sm" onclick="logScreen(\'' + q.id + '\')">Log</button>';
    } else {
      prog = '[' + q.typed + '/' + q.goal + un + ']';
      bar = '<div class="sl-bar"><i style="width:' + (q.goal ? pct(q.typed, q.goal) : (q.typed ? 100 : 0)) + '%"></i></div>';
      ctrl = q.done ? '<span class="sl-src is-ok">' + (q.goal - q.typed ? (q.goal - q.typed) + un + ' under the limit' : 'At the limit') + ' · +' + q.exp + ' EXP and +' + q.gold + ' Gold received</span>'
        : '<span class="sl-src is-bad">' + (q.typed - q.goal) + un + ' over the limit. Not cleared today.</span>';
      ctrl += '<button class="sl-btn sl-btn-ghost sl-btn-sm" onclick="retype(\'' + q.id + '\')">Change</button>';
    }
  }
  if (q.kind === 'quit') {
    prog = '[' + q.clean + ' clean day' + (q.clean === 1 ? '' : 's') + ']';
    ctrl = q.done ? '<span class="sl-src is-ok">Clean today · +' + q.exp + ' EXP and +' + q.gold + ' Gold received</span>'
      : '<button class="sl-btn sl-btn-sm" onclick="cleanDay(\'' + q.id + '\')">Clean today</button>' +
        '<button class="sl-btn sl-btn-ghost sl-btn-sm" onclick="craving(\'' + q.id + '\')">Craving</button>' +
        '<button class="sl-link" onclick="askSlip(\'' + q.id + '\')">I slipped</button>';
  }
  return '<div class="' + cls + '"><div class="sl-q-top"><span class="sl-q-name">' + qName(q) + '</span><span class="sl-q-prog">' + prog + '</span>' +
    (q.done ? '<span class="sl-clear">CLEAR</span>' : '') + '</div>' +
    '<div class="sl-q-meta">' + (q.hidden ? '<span class="sl-kind is-lock">' + IC.lock + 'HIDDEN</span>' : '') + '<span class="sl-kind">' + (q.ask ? ASK_TAG[q.ask.type] : (q.kind === 'screen' && q.unit && q.unit !== ' min' ? 'TYPED IN' : KIND[q.kind])) + '</span>' +
    (q.min ? '<span class="sl-kind is-min">MIN</span>' : '') + '<span>+' + q.exp + ' EXP · ' + q.stat + '</span><span class="sl-gold">+' + q.gold + ' G</span></div>' +
    bar + '<div class="sl-q-ctrl">' + ctrl + '</div></div>';
}
// hidden quests and routines show their cover name until the PIN is entered
function qName(q) {
  if (!q.hidden) { return fillName(q.name); }
  if (!S.pinOpen) { return esc(q.cover); }
  var rn = realName(q), mine = (S.custom || []).some(function (c) { return c.id === q.id; });
  return (rn ? esc(rn) + ' <span class="qs-cover">(' + esc(q.cover) + ')</span>' : esc(q.cover) + ' <span class="qs-cover">(no real name)</span>') +
    '<button class="ap-rename" onclick="renameAsk(\'' + q.id + '\')">rename</button>' +
    (mine ? '<button class="ap-rename" onclick="removeAsk(\'' + q.id + '\')">remove</button>' : '');
}
/* the real name of a hidden quest or routine: typed on this phone, kept on this phone */
function renameAsk(id) {
  var cur = Store.priv.names[id] || '';
  sheet('REAL NAME', '<p class="sl-sys" style="text-align:left">Only on this phone. The online store, the code and the office only see the cover name.</p>' +
    '<label class="ap-field"><input id="ap-rn" maxlength="40" value="' + esc(cur) + '" autocomplete="off" enterkeyhint="done" onkeydown="if(event.key===\'Enter\'){event.preventDefault();renameSave(\'' + id + '\')}"></label>' +
    '<div class="sl-row2" style="margin-top:14px"><button class="sl-btn sl-btn-ghost" onclick="closeOv()">Cancel</button><button class="sl-btn" onclick="renameSave(\'' + id + '\')">Save</button></div>');
}
function renameSave(id) {
  var v = document.getElementById('ap-rn').value.trim();
  if (v) { Store.priv.names[id] = v; } else { delete Store.priv.names[id]; }
  Store.savePriv(); closeOv(); render(); toast('SAVED ON THIS PHONE');
}
function minState() { return Rules.minState(S); }
var SLOTS = [['am', 'MORNING', 'until 10:00'], ['mid', 'LUNCH', '12:00 to 14:00'], ['pm', 'EVENING', 'from 18:00']];
function nowSlot() { var h = +Rules.timeKey().slice(0, 2); return h < 11 ? 'am' : (h < 16 ? 'mid' : 'pm'); }

function startView() {
  var left = 0;
  for (var i = 0; i < S.start.length; i++) { if (!S.start[i].done) { left++; } }
  if (!left) { return ''; }
  var h = '<section class="sl-win"><div class="sl-win-title">STARTING QUESTS</div><p class="sl-sys">One time only. They set you up for the Daily Quest.</p>' +
    '<div class="sl-goal-h"><span class="sl-label">Once</span><span>' + (S.start.length - left) + ' of ' + S.start.length + ' done</span></div>';
  for (var j = 0; j < S.start.length; j++) {
    var s = S.start[j], a = s.ask, ctl;
    // a starting quest that asks: its button opens the ask; the Health link ticks itself when numbers arrive
    if (s.done) {
      var an = a ? askAnswer(a, true) : '';
      ctl = '<span class="sl-src is-ok">' + (an ? an + ' · ' : 'Done · ') + '+' + s.exp + ' EXP received</span>' + (a ? '<button class="sl-link" onclick="askOpen(\'s:' + s.id + '\')">Change</button>' : '');
    } else if (a) {
      ctl = '<span class="sl-src">' + esc(s.how) + '</span><button class="sl-btn sl-btn-sm" onclick="askOpen(\'s:' + s.id + '\')">' + ASK_BTN[a.type] + '</button>';
    } else if (s.auto === 'health') {
      ctl = '<span class="sl-src">' + esc(s.how) + '</span><button class="sl-btn sl-btn-sm" onclick="openSync()">Set up</button>';
    } else {
      ctl = '<span class="sl-src">' + esc(s.how) + '</span><button class="sl-btn sl-btn-sm" onclick="startDone(\'' + s.id + '\')">Done</button>';
    }
    h += '<div class="sl-q' + (s.done ? ' is-done' : '') + '"><div class="sl-q-top"><span class="sl-q-name">' + fillName(s.name) + '</span>' + (s.done ? '<span class="sl-clear">CLEAR</span>' : '') + '</div>' +
      '<div class="sl-q-meta"><span class="sl-kind">ONCE</span>' + (a ? '<span class="sl-kind">' + ASK_TAG[a.type] + '</span>' : (s.auto === 'health' ? '<span class="sl-kind">AUTO</span>' : '')) +
      '<span>+' + s.exp + ' EXP</span>' + (s.gold ? '<span class="sl-gold">+' + s.gold + ' G</span>' : '') + '</div>' +
      '<div class="sl-q-ctrl">' + ctl + '</div></div>';
  }
  return h + '</section>';
}
function routinesView() {
  var h = '<section class="sl-win"><div class="sl-win-title">ROUTINES</div>', today = 0;
  for (var i = 0; i < S.routines.length; i++) {
    var r = S.routines[i];
    if (!r.due) { continue; }
    today++;
    h += '<div class="sl-q' + (r.done ? ' is-done' : '') + '"' + (today === 1 ? ' style="border-top:0;padding-top:2px"' : '') + '><div class="sl-q-top"><span class="sl-q-name">' + qName(r) + '</span>' + (r.done ? '<span class="sl-clear">CLEAR</span>' : '') + '</div>' +
      '<div class="sl-q-meta"><span class="sl-kind is-lock">' + IC.lock + 'ROUTINE</span><span>' + r.daysText + ' · reminder ' + r.time + '</span><span>+5 EXP</span></div>' +
      '<div class="sl-q-ctrl">' + (r.done ? '<span class="sl-src is-ok">Done · +5 EXP received' + (r.ask && Store.priv.picks[r.id] ? ' · ' + esc(Store.priv.picks[r.id].v) : '') + '</span>'
        : '<span class="sl-src">' + (r.ask && Store.priv.picks[r.id] ? 'Last time: ' + esc(Store.priv.picks[r.id].v) + '. Pick another one.' : 'Tap when it is done.') + '</span><button class="sl-btn sl-btn-sm" onclick="rDone(\'' + r.id + '\')">Done</button>') + '</div></div>';
  }
  if (!today) { h += '<div class="sl-empty"><b>No routines today</b>The next one is listed below.</div>'; }
  var later = '';
  for (var j = 0; j < S.routines.length; j++) {
    var l = S.routines[j];
    if (!l.due) { later += '<div class="qs-later-r"><span>' + qName(l) + '</span><small>' + l.daysText + ' · next ' + l.next + '</small></div>'; }
  }
  if (later) { h += '<div class="qs-later"><span class="sl-label">Not today</span>' + later + '</div>'; }
  return h + '<div class="sl-foot">Routines give a little EXP. They are not part of the streak or Hard Mode, and a missed one costs nothing.</div></section>';
}
/* to-dos (Tino, 23 Dec): his own list. On its day (SA date) a to-do is a side quest; later ones wait under Upcoming.
   Not part of the minimum quest, the streak, Hard Mode or the full clear. A late one stays and costs nothing.
   The names are saved with the game (synced). Something secret goes in a hidden quest instead. */
var TD_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
var TD_MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
var TD_DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
var TD_EXP = 10, TD_GOLD = 5;
function tdToday() { return S && S.day ? S.day : Rules.dayKey(); }
function tdLabel(day) {
  var t = tdToday();
  if (day === t) { return 'Today'; }
  if (day === Rules.addDays(t, 1)) { return 'Tomorrow'; }
  var p = day.split('-');
  return TD_DAY[Rules.weekday(day)] + ' ' + (+p[2]) + ' ' + TD_MON[+p[1] - 1];
}
function todoView() {
  var h = '<section class="sl-win" id="td-win"><div class="sl-win-title">SIDE QUESTS</div>', n = 0, later = '';
  var list = (S.todos || []).slice().sort(function (a, b) { return a.day < b.day ? -1 : (a.day > b.day ? 1 : 0); });
  for (var i = 0; i < list.length; i++) {
    var t = list[i], st = Rules.todoState(t, S.day);
    if (st === 'upcoming') {
      later += '<div class="qs-later-r td-up"><span>' + esc(t.name) + '</span><small>' + tdLabel(t.day) +
        '<button class="sl-link" onclick="tdDrop(\'' + t.id + '\')">Remove</button></small></div>';
      continue;
    }
    n++;
    var late = st === 'late';
    h += '<div class="sl-q' + (t.done ? ' is-done' : '') + '"' + (n === 1 ? ' style="border-top:0;padding-top:2px"' : '') + '><div class="sl-q-top"><span class="sl-q-name">' + esc(t.name) + '</span>' + (t.done ? '<span class="sl-clear">CLEAR</span>' : '') + '</div>' +
      '<div class="sl-q-meta"><span class="sl-kind">SIDE</span><span>' + (t.day < S.day ? 'Was for ' + tdLabel(t.day) : 'Today') + '</span><span>+' + TD_EXP + ' EXP · ' + t.stat + '</span></div>' +
      '<div class="sl-q-ctrl">' + (t.done ? '<span class="sl-src is-ok">Done · +' + TD_EXP + ' EXP and +' + TD_GOLD + ' Gold received</span>'
        : '<span class="sl-src' + (late ? ' is-warn' : '') + '">' + (late ? 'Late. It stays here until it is done, and costs nothing.' : 'Tap when it is done.') + '</span><button class="sl-btn sl-btn-sm" onclick="tdDone(\'' + t.id + '\')">Done</button>') + '</div></div>';
  }
  if (!n) { h += '<div class="sl-empty"><b>No side quests today</b>Add a to-do and pick its day. On that day it arrives here as a quest.</div>'; }
  if (later) { h += '<div class="qs-later"><span class="sl-label">Upcoming</span>' + later + '</div>'; }
  h += '<button class="qs-add td-add" onclick="tdStart()">+ To-do</button>';
  return h + '<div class="sl-foot">Your own to-dos. Each one arrives as a side quest on its day: +' + TD_EXP + ' EXP and +' + TD_GOLD + ' Gold. They are not part of the streak or Hard Mode.</div></section>';
}
function tdMonthsTo(day) { var a = tdToday().split('-'), b = day.split('-'); return (+b[0] - +a[0]) * 12 + (+b[1] - +a[1]); }
function tdStart() { S.td = { name: '', when: 'today', day: tdToday(), stat: 'INT', m: 0 }; drawTd(false); }
function tdSet(k, v) {
  var t = S.td, today = tdToday(); t[k] = v;
  if (k === 'when') {
    if (v === 'today') { t.day = today; }
    if (v === 'tomorrow') { t.day = Rules.addDays(today, 1); }
    if (v === 'pick') { if (t.day < Rules.addDays(today, 2)) { t.day = Rules.addDays(today, 2); } t.m = tdMonthsTo(t.day); }
  }
  drawTd(true);
}
function tdMonth(d) { S.td.m = Math.max(0, Math.min(12, S.td.m + d)); drawTd(true); }
function tdPick(day) { S.td.day = day; drawTd(true); }
function tdChips(key, list) {
  var h = '<div class="hb-chips">';
  for (var i = 0; i < list.length; i++) {
    h += '<button class="hb-chip td-chip' + (S.td[key] === list[i][0] ? ' is-on' : '') + '" onclick="tdSet(\'' + key + '\',\'' + list[i][0] + '\')">' + list[i][1] + '</button>';
  }
  return h + '</div>';
}
// the app's own calendar, in SA dates: Monday first. Without o: the to-do sheet (today up to a year ahead).
// o (a quest that asks for a date): { m: months after this one, sel, first, last, pick: 'fn', month: 'fn' }
function tdCal(o) {
  var today = tdToday();
  o = o || { m: S.td.m, sel: S.td.day, first: today, last: Rules.addDays(today, 365), pick: 'tdPick', month: 'tdMonth' };
  var p = today.split('-'), minM = Math.max(0, tdMonthsTo(o.first)), maxM = tdMonthsTo(o.last);
  var mi = (+p[1] - 1) + o.m, y = +p[0] + Math.floor(mi / 12), mo = mi % 12;
  var first = y + '-' + String(mo + 1).padStart(2, '0') + '-01';
  var dim = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate(), lead = (Rules.weekday(first) + 6) % 7, dn = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  var h = '<div class="td-cal-h"><button class="sl-icon-btn" onclick="' + o.month + '(-1)"' + (o.m <= minM ? ' disabled' : '') + ' aria-label="Month before">&lsaquo;</button><b>' + TD_MONL[mo] + ' ' + y + '</b>' +
    '<button class="sl-icon-btn" onclick="' + o.month + '(1)"' + (o.m >= maxM ? ' disabled' : '') + ' aria-label="Next month">&rsaquo;</button></div><div class="sl-cal">';
  for (var w = 0; w < 7; w++) { h += '<div class="sl-cal-h">' + dn[w] + '</div>'; }
  for (var e = 0; e < lead; e++) { h += '<span></span>'; }
  for (var d = 1; d <= dim; d++) {
    var key = first.slice(0, 8) + String(d).padStart(2, '0'), off = key < o.first || key > o.last;
    h += '<button class="sl-day td-day' + (key === today ? ' is-now' : '') + (key === o.sel ? ' is-sel' : '') + '"' + (off ? ' disabled' : '') + ' onclick="' + o.pick + '(\'' + key + '\')">' + d + '</button>';
  }
  return h + '</div>';
}
function drawTd(still) {
  var t = S.td;
  var body = '<p class="sl-sys" style="text-align:left">On its day, the to-do arrives on the Daily Quest page as a side quest.</p>' +
    '<label class="hb-f">What must be done<input class="sl-field" maxlength="40" placeholder="For example: book the car service" value="' + esc(t.name) + '" oninput="S.td.name=this.value" autocomplete="off" enterkeyhint="done" onkeydown="if(event.key===\'Enter\'){event.preventDefault();this.blur()}"></label>' +
    '<div class="hb-f">Day</div>' + tdChips('when', [['today', 'Today'], ['tomorrow', 'Tomorrow'], ['pick', 'Pick a date']]) +
    (t.when === 'pick' ? tdCal() : '') +
    '<div class="hb-f">Stat it trains</div>' + tdChips('stat', [['STR', 'STR'], ['VIT', 'VIT'], ['AGI', 'AGI'], ['INT', 'INT'], ['SEN', 'SEN']]) +
    '<dl class="hb-sum"><dt>Arrives</dt><dd>' + tdLabel(t.day) + '</dd><dt>Reward</dt><dd>+' + TD_EXP + ' EXP and +' + TD_GOLD + ' Gold</dd></dl>' +
    '<div class="sl-row2"><button class="sl-btn sl-btn-ghost" onclick="closeOv()">Cancel</button><button class="sl-btn" onclick="tdAdd()">Add to-do</button></div>';
  sheet('NEW TO-DO', body, still);
}
function tdAdd() {
  var t = S.td, n = t.name.trim();
  if (!n) { toast('TYPE THE TO-DO FIRST'); return; }
  S.todos = S.todos || []; S.tdN = S.tdN || 1;
  S.todos.push({ id: 't' + (S.tdN++), name: n, day: t.day, stat: t.stat, done: false, doneDay: null });
  S.td = null; closeOv(); render();
  toast(t.day === S.day ? 'SIDE QUEST ADDED · TODAY' : 'TO-DO SAVED · ' + esc(tdLabel(t.day).toUpperCase()));
}
function tdDone(id) {
  for (var i = 0; i < (S.todos || []).length; i++) {
    var t = S.todos[i];
    if (t.id === id && !t.done && Rules.todoState(t, S.day) !== 'upcoming') {
      t.done = true; t.doneDay = S.day; S.gold += TD_GOLD;
      toast('+' + TD_EXP + ' EXP · +' + TD_GOLD + ' GOLD · SIDE QUEST'); gain(TD_EXP, t.stat);
    }
  }
  render();
}
function tdDrop(id) {
  S.todos = (S.todos || []).filter(function (t) { return t.id !== id; });
  render(); toast('TO-DO REMOVED');
}

/* ================= asks and quest lines (job 113 tweaks, 23 Dec) =================
   Tino: a quest that needs a date "just say done! -> where do i put it in?", and "quests that takes time must
   stagger and build onto eachother". A quest can ask for what it needs (a date, a name, numbers, a pick from an earlier
   answer); the answer is kept in S.facts (saved with the game) and later quests use it: "{club}" in a name shows the answer,
   a date can start a quest or a step. Quest lines open one step at a time, a few days apart (Rules.lineState).
   A hidden project keeps its step names on this phone only (Store.priv.names[id + '.' + n]). */
var ASK = null;          // the open ask sheet: never saved
var SEEN_NEW = {};       // steps already announced in this session
var ASK_TAG = { date: 'DATE', text: 'TYPE', list: 'TYPE', number: 'NUMBER', pick: 'PICK' };
var ASK_BTN = { date: 'Pick date', text: 'Type it', list: 'Type them', number: 'Log', pick: 'Choose' };
function dayText(day) { var p = day.split('-'); return TD_DAY[Rules.weekday(day)] + ' ' + (+p[2]) + ' ' + TD_MON[+p[1] - 1]; }
function factVal(v) {
  if (v == null || v === '') { return ''; }
  if (Array.isArray(v)) { return v.join(', '); }
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(v))) { return dayText(String(v)); }
  return String(v);
}
/* a name with "{key}" in it: the answer in bold; not answered yet: "…" */
function fillName(t) {
  return esc(t || '').replace(/\{([A-Za-z0-9_]+)\}/g, function (m, k) { var v = factVal(S.facts && S.facts[k]); return v ? '<b>' + esc(v) + '</b>' : '…'; });
}
/* the answer an ask gave, for the cleared row: "Quit Day: Mon 4 Jan" */
function askAnswer(a, isStart) {
  if (!a) { return ''; }
  var F = S.facts || {};
  if (a.type === 'number') {
    return (a.fields || []).map(function (f) { return [f, numAnswer(f, isStart)]; }).filter(function (x) { return x[1] != null; })
      .map(function (x) { return esc(x[0].label) + ': ' + esc(String(x[1])) + (x[0].unit ? ' ' + esc(x[0].unit) : ''); }).join(' · ');
  }
  var v = factVal(F[a.key]);
  return v ? esc(a.label || 'Answer') + ': ' + esc(v) : '';
}
/* a number answer: a starting quest's measure is the start of the real-life proof (a later "Measure again" moves only "now") */
function numAnswer(f, isStart) {
  var st = S.proof && S.proof.start, F = S.facts || {};
  if (isStart && f.proof && st && st[f.proof] != null) { return st[f.proof]; }
  return F[f.key] != null ? F[f.key] : null;
}
/* what an ask belongs to: 's:<start id>', 'q:<quest id>' or 'l:<line id>:<step id>' */
function askTarget(t) {
  var p = String(t).split(':'), i;
  if (p[0] === 's') {
    for (i = 0; i < (S.start || []).length; i++) { var s = S.start[i]; if (s.id === p[1] && s.ask) { return { ask: s.ask, name: s.name, how: s.how, exp: s.exp, gold: s.gold || 0, done: !!s.done }; } }
  }
  if (p[0] === 'q') { var q = Q(p[1]); if (q && q.ask) { return { ask: q.ask, name: q.name, how: q.how || '', exp: q.exp, gold: q.gold, done: !!q.done }; } }
  if (p[0] === 'l') {
    var L = lineDef(p[1]);
    for (i = 0; L && i < L.steps.length; i++) {
      var st = L.steps[i];
      if (st.id === p[2] && st.ask) { return { ask: st.ask, name: st.name, how: st.how || '', exp: st.exp || 15, gold: st.gold == null ? 5 : st.gold, done: !!(S.lines[L.id] && S.lines[L.id].done && S.lines[L.id].done[st.id]) }; }
    }
  }
  return null;
}
function askOpen(t) {
  var T = askTarget(t); if (!T) { return; }
  var a = T.ask, F = S.facts || {}, ch = T.done;
  ASK = { t: t, a: a, change: ch, v: null, m: 0, other: '' };
  if (a.type === 'date') {
    ASK.lo = Rules.addDays(S.day, a.min || 0); ASK.hi = Rules.addDays(S.day, a.max == null ? 365 : a.max);
    var cur = ch ? F[a.key] : null;
    ASK.v = cur && cur >= ASK.lo && cur <= ASK.hi ? cur : null;
    ASK.m = Math.max(0, tdMonthsTo(ASK.v || ASK.lo));
  }
  if (a.type === 'text') { ASK.v = ch ? String(F[a.key] || '') : ''; }
  if (a.type === 'list') { var arr = ch && Array.isArray(F[a.key]) ? F[a.key].slice() : []; while (arr.length < (a.max || 3)) { arr.push(''); } ASK.v = arr; }
  if (a.type === 'number') { ASK.v = {}; (a.fields || []).forEach(function (f) { var n = ch ? numAnswer(f, t.charAt(0) === 's') : null; ASK.v[f.key] = n != null ? String(n) : ''; }); }
  if (a.type === 'pick') {
    var o = Array.isArray(F[a.from]) ? F[a.from] : [];
    ASK.v = ch ? (F[a.key] || null) : null;
    if (ASK.v && o.indexOf(ASK.v) < 0) { ASK.other = ASK.v; ASK.v = null; }
  }
  drawAsk(false);
}
function askNum(x) { var n = parseFloat(String(x == null ? '' : x).replace(',', '.')); return isNaN(n) || n < 0 ? null : n; }
function askValid() {
  if (!ASK) { return false; }
  var a = ASK.a, v = ASK.v;
  if (a.type === 'date') { return !!v && v >= ASK.lo && v <= ASK.hi; }
  if (a.type === 'text') { return String(v || '').trim().length > 0; }
  if (a.type === 'list') { return v.filter(function (x) { return String(x).trim(); }).length >= (a.need || 1); }
  if (a.type === 'number') { return (a.fields || []).every(function (f) { return askNum(v[f.key]) !== null; }); }
  if (a.type === 'pick') { return !!(v || String(ASK.other || '').trim()); }
  return false;
}
function askCheck() { var b = document.getElementById('ask-ok'); if (b) { b.disabled = !askValid(); } }
/* Enter: the next field, or save when the answer is complete */
function askKey(e, i) {
  if (e.key !== 'Enter') { return; }
  e.preventDefault();
  var ins = document.querySelectorAll('#sl-ov .ask-in');
  if (ins.length && i < ins.length - 1) { ins[i + 1].focus(); return; }
  if (askValid()) { askSave(); } else if (e.target && e.target.blur) { e.target.blur(); }
}
function askPick(day) { ASK.v = day; drawAsk(true); }
function askMonth(d) { ASK.m = Math.max(Math.max(0, tdMonthsTo(ASK.lo)), Math.min(tdMonthsTo(ASK.hi), ASK.m + d)); drawAsk(true); }
function askChoose(i) { var o = (S.facts && S.facts[ASK.a.from]) || []; ASK.v = o[i]; ASK.other = ''; drawAsk(true); }
function askOther(v) {
  ASK.other = v;
  if (String(v).trim()) { ASK.v = null; var on = document.querySelectorAll('#sl-ov .ask-pick .is-on'); for (var k = 0; k < on.length; k++) { on[k].classList.remove('is-on'); } }
  askCheck();
}
function drawAsk(still) {
  var A = ASK; if (!A) { return; }
  var T = askTarget(A.t); if (!T) { closeOv(); return; }
  var a = A.a, F = S.facts || {}, ctl = '', i;
  // the quest's name under the title, unless the title already says it ("FIRST MEASURE"), then how to do it
  var same = String(T.name || '').trim().toLowerCase() === String(a.title || a.label || '').trim().toLowerCase();
  var body = '<p class="sl-sys" style="text-align:left">' + (same ? esc(T.how || '') : fillName(T.name) + (T.how ? '<span class="ask-how">' + esc(T.how) + '</span>' : '')) + '</p>';
  if (a.type === 'text') {
    ctl = '<label class="hb-f">' + esc(a.label || 'Answer') + '<input class="sl-field" maxlength="40" enterkeyhint="done" autocomplete="off" placeholder="' + esc(a.placeholder || '') + '" value="' + esc(A.v || '') + '" oninput="ASK.v=this.value;askCheck()" onkeydown="askKey(event,0)"></label>';
  }
  if (a.type === 'list') {
    var n = A.v.length, need = a.need || 1;
    for (i = 0; i < n; i++) {
      ctl += '<label class="hb-f">' + esc(a.item || a.label || 'Answer') + ' ' + (i + 1) + (i >= need ? '<small>if you have one</small>' : '') +
        '<input class="sl-field ask-in" maxlength="40" enterkeyhint="' + (i < n - 1 ? 'next' : 'done') + '" autocomplete="off" placeholder="' + esc(a.placeholder || '') + '" value="' + esc(A.v[i]) + '" oninput="ASK.v[' + i + ']=this.value;askCheck()" onkeydown="askKey(event,' + i + ')"></label>';
    }
  }
  if (a.type === 'number') {
    var fl = a.fields || [];
    for (i = 0; i < fl.length; i++) {
      var f = fl[i];
      ctl += '<label class="hb-f">' + esc(f.label) + (f.unit ? '<small>' + esc(f.unit) + '</small>' : '') +
        '<input class="sl-field ask-in" type="text" inputmode="' + (f.dec ? 'decimal' : 'numeric') + '" maxlength="8" enterkeyhint="' + (i < fl.length - 1 ? 'next' : 'done') + '" autocomplete="off" placeholder="' + (f.dec ? '0.0' : '0') + '" value="' + esc(A.v[f.key] || '') + '" oninput="ASK.v[\'' + f.key + '\']=this.value;askCheck()" onkeydown="askKey(event,' + i + ')"></label>';
    }
  }
  if (a.type === 'date') {
    var chips = '', seen = {};
    [a.min || 0, 7, 14].forEach(function (d) {
      var day = Rules.addDays(S.day, d);
      if (day < A.lo || day > A.hi || seen[day]) { return; }
      seen[day] = true;
      chips += '<button class="hb-chip td-chip' + (A.v === day ? ' is-on' : '') + '" onclick="askPick(\'' + day + '\')">' + (d === 0 ? 'Today' : (d === 1 ? 'Tomorrow' : (d === 7 ? 'In 1 week' : (d === 14 ? 'In 2 weeks' : 'In ' + d + ' days')))) + '</button>';
    });
    ctl = '<div class="hb-f">' + esc(a.label || 'Day') + '<small>' + (A.lo === A.hi ? dayText(A.lo) : dayText(A.lo) + ' to ' + dayText(A.hi)) + '</small></div>' +
      (chips ? '<div class="hb-chips">' + chips + '</div>' : '') +
      tdCal({ m: A.m, sel: A.v, first: A.lo, last: A.hi, pick: 'askPick', month: 'askMonth' }) +
      '<dl class="hb-sum"><dt>' + esc(a.label || 'Day') + '</dt><dd>' + (A.v ? dayText(A.v) : '&mdash;') + '</dd></dl>';
  }
  if (a.type === 'pick') {
    var opts = Array.isArray(F[a.from]) ? F[a.from] : [];
    ctl = '<div class="hb-f">' + esc(a.label || 'Pick one') + '</div><div class="sl-modes ask-pick">';
    for (i = 0; i < opts.length; i++) { ctl += '<button class="sl-mode' + (A.v === opts[i] ? ' is-on' : '') + '" onclick="askChoose(' + i + ')"><b>' + esc(opts[i]) + '</b></button>'; }
    ctl += '</div><label class="hb-f">Or another one<input class="sl-field" maxlength="40" enterkeyhint="done" autocomplete="off" value="' + esc(A.other || '') + '" oninput="askOther(this.value)" onkeydown="askKey(event,0)"></label>';
  }
  var rew = '<dl class="hb-sum"><dt>Reward</dt><dd>' + (A.change ? 'Already received' : '+' + T.exp + ' EXP' + (T.gold ? ' and +' + T.gold + ' Gold' : '')) + '</dd></dl>';
  var note = A.change && a.type === 'date' ? '<p class="sl-foot">Steps and quests that hang on this date move with it.</p>' : '';
  var btns = '<div class="sl-row2"><button class="sl-btn sl-btn-ghost" onclick="closeOv()">Cancel</button><button class="sl-btn ask-ok" id="ask-ok" onclick="askSave()"' + (askValid() ? '' : ' disabled') + '>' + (A.change ? 'Save' : 'Set and clear') + '</button></div>';
  sheet(esc(String(a.title || a.label || 'Answer').toUpperCase()), body + ctl + rew + note + btns, still);
}
/* save the answer; the first time it also clears the quest (with its reward), a change only updates the answer */
function askSave() {
  if (!ASK || !askValid()) { return; }
  var A = ASK, a = A.a, p = String(A.t).split(':');
  S.facts = S.facts || {};
  if (a.type === 'date') { S.facts[a.key] = A.v; }
  if (a.type === 'text') { S.facts[a.key] = String(A.v).trim(); }
  if (a.type === 'list') { S.facts[a.key] = A.v.map(function (x) { return String(x).trim(); }).filter(Boolean); }
  if (a.type === 'pick') { S.facts[a.key] = String(A.other || '').trim() || A.v; }
  if (a.type === 'number') {
    (a.fields || []).forEach(function (f) {
      var n = askNum(A.v[f.key]); n = f.dec ? Math.round(n * 100) / 100 : Math.round(n);
      S.facts[f.key] = n;
      if (f.proof) {
        // real-life proof: the first number is the start (a change of the First Measure moves the start too), the latest is "now"
        S.proof = S.proof || { start: {}, days: {} }; S.proof.start = S.proof.start || {};
        if (S.proof.start[f.proof] == null || (A.change && p[0] === 's')) { S.proof.start[f.proof] = n; }
        S.proof[f.proof] = n;
      }
    });
  }
  ASK = null; closeOv();
  Rules.refresh(PLAN, S, S.day);
  if (A.change) { render(); toast('SAVED'); return; }
  if (p[0] === 's') { startDone(p[1]); }
  if (p[0] === 'q') { complete(Q(p[1])); }
  if (p[0] === 'l') { stepDone(p[1]); }
}

/* quest lines */
function lineDef(id) { var ls = Rules.linesOf(PLAN, S); for (var i = 0; i < ls.length; i++) { if (ls[i].id === id) { return ls[i]; } } return null; }
function lineName(L) { return L.hidden ? qName({ id: L.id, hidden: true, cover: L.cover, name: '' }) : esc(L.name); }
/* a hidden project's step: "Step 2 of 4" until the PIN is open, then its real name from this phone */
function stepName(L, i) {
  if (!L.hidden) { return fillName(L.steps[i].name); }
  var rn = S.pinOpen ? Store.priv.names[L.id + '.' + (i + 1)] : '';
  return rn ? esc(rn) : 'Step ' + (i + 1) + ' of ' + L.steps.length;
}
function nextWhen(L, x) {
  var s = x.step;
  if (s.on) { var f = S.facts && S.facts[s.on]; return f ? dayText(Rules.addDays(f, s.offset || 0)) : 'on the day you pick'; }
  var g = s.gap == null ? 2 : s.gap;
  return g === 0 ? 'right after step ' + x.i : (g === 1 ? 'the day after step ' + x.i : g + ' days after step ' + x.i);
}
function stepRow(L, r) {
  var s = L.steps[r.cur], a = s.ask, how, btn;
  if (L.hidden) { how = S.pinOpen ? 'Tap when it is done.' : 'Open the lock to see the step.'; }
  else { how = esc(s.how || 'Tap when it is done.'); }
  // a later step open for 3 days or more: a calm note (step 1 is open from the start, it has no "since")
  if (r.cur > 0 && r.opens && Rules.daysBetween(r.opens, S.day) >= 3) { how += ' Open since ' + dayText(r.opens) + ': a late step costs nothing.'; }
  btn = a ? '<button class="sl-btn sl-btn-sm" onclick="askOpen(\'l:' + L.id + ':' + s.id + '\')">' + ASK_BTN[a.type] + '</button>'
    : '<button class="sl-btn sl-btn-sm" onclick="stepDone(\'' + L.id + '\')">Done</button>';
  return '<div class="sl-q ql-step"><div class="sl-q-top"><span class="sl-q-name">' + stepName(L, r.cur) + '</span>' + (r.isNew ? '<span class="ql-new">NEW</span>' : '') + '</div>' +
    '<div class="sl-q-meta"><span class="sl-kind">STEP ' + (r.cur + 1) + '</span>' + (a ? '<span class="sl-kind">' + ASK_TAG[a.type] + '</span>' : '') +
    '<span>+' + (s.exp || 15) + ' EXP · ' + (s.stat || L.stat) + '</span><span class="sl-gold">+' + (s.gold == null ? 5 : s.gold) + ' G</span></div>' +
    '<div class="sl-q-ctrl"><span class="sl-src">' + how + '</span>' + btn + '</div></div>';
}
/* the answers given in a line so far, each with Change */
function lineAnswers(L) {
  if (L.hidden) { return ''; }
  var done = (S.lines[L.id] && S.lines[L.id].done) || {}, out = '';
  for (var i = 0; i < L.steps.length; i++) {
    var s = L.steps[i];
    if (!done[s.id] || !s.ask) { continue; }
    var an = askAnswer(s.ask);
    if (an) { out += '<div class="ql-ans"><span class="sl-src is-ok">' + an + '</span><button class="sl-link" onclick="askOpen(\'l:' + L.id + ':' + s.id + '\')">Change</button></div>'; }
  }
  return out;
}
function lineBlock(L, r) {
  var bar = '', body, nx = '';
  for (var k = 0; k < r.total; k++) { bar += '<i class="' + (k < r.n ? 'is-on' : (k === r.cur && r.open ? 'is-cur' : '')) + '"></i>'; }
  var head = '<div class="ql-head"><span class="ql-name">' + lineName(L) + '</span><span class="sl-q-prog">[' + r.n + '/' + r.total + ']</span></div>' +
    '<div class="sl-q-meta">' + (L.hidden ? '<span class="sl-kind is-lock">' + IC.lock + 'HIDDEN</span>' : '') + '<span class="sl-kind">CHAIN</span><span>' + L.stat + '</span>' +
    '<span>' + (r.complete ? 'All ' + r.total + ' steps done' : 'Step ' + (r.cur + 1) + ' of ' + r.total) + '</span></div><div class="hb-steps ql-bar">' + bar + '</div>';
  if (r.complete) {
    body = '<div class="ql-done"><span class="sl-clear">CLEAR</span><span class="sl-src is-ok">Line complete · chest received</span></div>';
  } else if (r.open) {
    body = stepRow(L, r);
    var list = Rules.lineNext(L, S, r, S.day, 2);
    for (var j = 0; j < list.length; j++) { nx += '<div class="qs-later-r"><span>' + stepName(L, list[j].i) + '</span><small>' + nextWhen(L, list[j]) + '</small></div>'; }
    var more = r.total - r.cur - 1 - list.length;
    if (more > 0) { nx += '<div class="qs-later-r"><span>+' + more + ' more</span><small></small></div>'; }
    if (nx) { nx = '<div class="qs-later ql-next"><span class="sl-label">Next</span>' + nx + '</div>'; }
  } else {
    // waiting: a calm line, no clock
    body = '<div class="sl-empty ql-wait"><b>' + (r.opens ? 'Next step ' + (r.wait === 1 ? 'tomorrow' : 'in ' + r.wait + ' days') : 'Waiting for an answer') + '</b>' +
      '<span>' + stepName(L, r.cur) + (r.opens ? ' · opens ' + dayText(r.opens) : '') + '</span></div>';
  }
  return '<div class="ql-line">' + head + body + lineAnswers(L) + nx + '</div>';
}
function linesView() {
  var ls = Rules.linesOf(PLAN, S), h = '';
  for (var i = 0; i < ls.length; i++) {
    var r = Rules.lineState(ls[i], S, S.day);
    if (r.complete && r.doneDay !== S.day) { continue; }   // a finished line shows only on the day it was finished
    h += lineBlock(ls[i], r);
  }
  if (!h) { return ''; }
  return '<section class="sl-win" id="ql-win"><div class="sl-win-title">QUEST LINES</div>' + h +
    '<div class="sl-foot">Steps open one at a time, a few days apart, and each line ends with a chest. Not part of the streak or Hard Mode: a late step costs nothing.</div></section>';
}
/* the open step of a line is done (no ask, or its answer was just saved) */
function stepDone(lineId) {
  var r = Rules.doStep(PLAN, S, lineId, S.day);
  if (!r) { return; }
  S.gold += r.gold;
  toast('+' + r.exp + ' EXP · +' + r.gold + ' GOLD');
  gain(r.exp, r.stat);
  if (r.complete) { setTimeout(function () { toast('QUEST LINE COMPLETE · CHEST'); }, 1800); }
  Rules.refresh(PLAN, S, S.day);
  render();
}
/* steps that opened today and are not done: a dot on the Quests tab, and a toast once */
function newSteps() {
  if (!S || !S.day) { return []; }
  return Rules.linesOf(PLAN, S).map(function (L) { var r = Rules.lineState(L, S, S.day); return r.isNew ? { L: L, r: r } : null; }).filter(Boolean);
}
function announceSteps(list) {
  list.forEach(function (x) {
    var k = x.L.id + ':' + x.r.cur + ':' + S.day;
    if (SEEN_NEW[k]) { return; }
    SEEN_NEW[k] = true;
    setTimeout(function () { toast('NEW STEP · ' + esc(String(x.L.hidden ? x.L.cover : x.L.name).toUpperCase())); }, 2600);
  });
}
/* remove a hidden quest or project (PIN open): its clean days, steps and real names go too; EXP and gold stay */
function removeAsk(id) {
  var c = null; (S.custom || []).forEach(function (x) { if (x.id === id) { c = x; } });
  if (!c) { return; }
  sheet('REMOVE HIDDEN QUEST', '<p class="sl-sys" style="text-align:left">Remove <b>' + esc(c.cover || 'Hidden quest') + '</b>? Its clean days or steps and its real names go too. The EXP and gold you got stay.</p>' +
    '<div class="sl-row2" style="margin-top:14px"><button class="sl-btn sl-btn-ghost" onclick="closeOv()">Keep it</button><button class="sl-btn sl-btn-red" onclick="removeHidden(\'' + id + '\')">Remove</button></div>');
}
function removeHidden(id) {
  S.custom = (S.custom || []).filter(function (x) { return x.id !== id; });
  if (S.clean) { delete S.clean[id]; }
  if (S.lines) { delete S.lines[id]; }
  Object.keys(Store.priv.names).forEach(function (k) { if (k === id || k.indexOf(id + '.') === 0) { delete Store.priv.names[k]; } });
  Store.savePriv();
  Rules.refresh(PLAN, S, S.day);
  closeOv(); render(); toast('HIDDEN QUEST REMOVED');
}

function timerLabel(q) { return q.runAt ? 'Pause' : (q.left < q.goal ? 'Resume' : 'Start'); }
/* a timer keeps running when the app is closed: it stores when it started */
function timerLeft(q) { return q.runAt ? Math.max(0, q.left - Math.floor((Date.now() - q.runAt) / 1000)) : q.left; }

function viewQuests() {
  var done = 0;
  for (var i = 0; i < S.quests.length; i++) { if (S.quests[i].done) { done++; } }
  var all = S.quests.length > 0 && done === S.quests.length, mn = minState(), ns = nowSlot();
  var h = '<div class="sl-page"><div class="sl-head">' +
    '<div class="sl-head-l"><button class="sl-icon-btn" onclick="togglePin()" aria-label="' + (S.pinOpen ? 'Hide the real names' : 'Show the real names') + '">' + (S.pinOpen ? IC.unlock : IC.lock) + '</button></div>' +
    '<div class="sl-head-t">DAILY QUEST</div></div>' + bannerView() +
    '<div class="qs-bar"><button class="sl-streak" onclick="openStreak()"><span class="sl-streak-l">' + IC.flame + '<b>' + S.streak + '</b> day streak</span>' +
    '<span class="sl-streak-r"><i class="sl-dot' + (S.hard ? ' is-red' : '') + '"></i>Hard ' + (S.hard ? 'on' : 'off') + ' ›</span></button>' +
    '<button class="sl-btn sl-btn-ghost" onclick="craving()">Craving</button></div>' +
    startView();

  if (S.penalty && !S.penDone) {
    var pq = S.pen || Rules.penaltyQuest(PLAN), pd = 0, gl = '';
    for (var pi = 0; pi < pq.goals.length; pi++) {
      if (pq.goals[pi].done) { pd++; }
      gl += '<button class="ap-pen-goal' + (pq.goals[pi].done ? ' is-on' : '') + '" role="checkbox" aria-checked="' + !!pq.goals[pi].done + '" onclick="penGoal(' + pi + ',' + !pq.goals[pi].done + ')"><i></i><span>' + esc(pq.goals[pi].name) + '</span></button>';
    }
    h += '<section class="sl-win is-red"><div class="sl-win-title">PENALTY QUEST</div>' +
      '<div class="sl-q is-pen" style="border-top:0;padding-top:4px"><div class="sl-q-top"><span class="sl-q-name">' + esc(pq.name) + '</span><span class="sl-q-prog" style="color:#ff9aaa">[' + pd + '/' + pq.goals.length + ']</span></div>' +
      '<div class="sl-q-meta"><span class="sl-kind">PENALTY</span><span>Before ' + Rules.PEN_BY + ' · no EXP</span></div>' + gl +
      '<div class="sl-q-ctrl"><span class="sl-src is-bad">' + (S.penLate ? 'Too late: the streak went back to 0.' : 'If not done by ' + Rules.PEN_BY + ': the streak goes back to 0.') + '</span>' +
      '<button class="sl-btn sl-btn-red sl-btn-sm" onclick="penDone()"' + (pd < pq.goals.length ? ' disabled style="opacity:.4"' : '') + '>Done</button></div></div></section>';
  }

  h += '<section class="sl-win"><div class="sl-win-title">QUEST INFO</div>' +
    '<p class="sl-sys">[Daily Quest: <b>Preparations to grow stronger</b> has arrived.]</p>' +
    '<div class="qs-prog"><div class="' + (mn[0] === mn[1] ? 'is-ok' : '') + '"><span class="sl-label">Minimum</span><b>' + mn[0] + '/' + mn[1] + '</b><small>' + (mn[0] === mn[1] ? 'Streak safe today' : 'The MIN goals keep the streak') + '</small></div>' +
    '<div class="' + (all ? 'is-ok' : '') + '"><span class="sl-label">Full clear</span><b>' + done + '/' + S.quests.length + '</b><small>' + (S.claimed ? 'Reward claimed' : 'Everything: +50 Gold') + '</small></div></div>';
  for (var s = 0; s < SLOTS.length; s++) {
    var sl = SLOTS[s], rows = '';
    for (var j = 0; j < S.quests.length; j++) { if (S.quests[j].slot === sl[0]) { rows += questRow(S.quests[j]); } }
    if (!rows) { continue; }
    h += '<div class="qs-slot' + (sl[0] === ns ? ' is-now' : '') + '"><span>' + sl[1] + '</span><small>' + sl[2] + '</small>' + (sl[0] === ns ? '<i>NOW</i>' : '') + '</div>' + rows;
  }

  if (all && !S.claimed) {
    h += '<div class="sl-claim"><button class="sl-btn sl-btn-wide" onclick="claim()">Claim reward</button></div>';
  } else if (S.claimed) {
    h += '<div class="sl-claimed">Today\'s Daily Quest is complete.<br>The next one arrives at 00:00.</div>';
  }
  if (!S.quests.length) { h += '<div class="sl-empty"><b>No quests today</b>The plan has nothing for today.</div>'; }
  h += '<button class="qs-add" onclick="hbStart()">+ Hidden quest</button>';
  h += '<div class="sl-foot">Resets in <b id="sl-reset">' + toMidnight() + '</b></div>';
  if (S.hard) {
    h += '<div class="sl-foot is-red">WARNING: If the minimum quest is not cleared, an appropriate penalty will follow.</div>';
  } else {
    h += '<div class="sl-foot">Busy day? Clear the ' + mn[1] + ' MIN goals and the streak is kept. Hard Mode is off.</div>';
  }
  return h + '</section>' + linesView() + todoView() + routinesView() + '</div>';
}

function eqSlots(list) {
  var h = '';
  for (var i = 0; i < list.length; i++) {
    var sl = list[i], id = S.equip[sl], it = id ? ITEMS[id] : null;
    h += '<button class="eq-slot' + (id ? ' is-full' : '') + (S.eqSlot === sl ? ' is-sel' : '') + '"' + (it ? ' style="--rc:' + RC[it.r] + '"' : '') +
      ' onclick="selSlot(\'' + sl + '\')" aria-label="' + SLOT_W[sl] + '">' + iconOf(id, sl) + '<small>' + SLOT_N[sl] + '</small>' +
      (it ? '<i class="eq-r">' + it.r + '</i>' : '') + '</button>';
  }
  return h;
}
function eqDetail() {
  var id = S.eqItem, it = id ? ITEMS[id] : null;
  if (!it) {
    return '<div class="eq-detail is-empty">' + (S.eqSlot
      ? SLOT_W[S.eqSlot] + ' is empty. Pick something for it in the bag below.'
      : 'Tap a slot or an item. What you equip shows on your hunter at once.') + '</div>';
  }
  var on = S.equip[it.slot] === id;
  return '<div class="eq-detail" style="--rc:' + RC[it.r] + '"><div class="eq-ic">' + iconOf(id) + '</div>' +
    '<div class="eq-txt"><b>' + it.n + '</b><span>' + it.r + '-Rank · ' + SLOT_W[it.slot] + ' · ' + bonusText(it.b) + '</span><small>' + it.d + '</small></div>' +
    (on ? '<button class="sl-btn sl-btn-ghost sl-btn-sm" onclick="unequip(\'' + id + '\')">Take off</button>'
        : '<button class="sl-btn sl-btn-sm" onclick="equip(\'' + id + '\')">Equip</button>') + '</div>';
}
function gearLine() {
  var t = [];
  for (var i = 0; i < STAT_KEYS.length; i++) { var g = gearOf(STAT_KEYS[i]); if (g) { t.push(STAT_KEYS[i] + ' +' + g); } }
  return t.length ? 'Gear bonus: <b>' + t.join(' · ') + '</b>' : 'No gear bonus yet.';
}
function bagView() {
  var list = [];
  for (var i = 0; i < S.bag.length; i++) { if (ITEMS[S.bag[i]] && fitOk(S.bag[i]) && (!S.eqSlot || ITEMS[S.bag[i]].slot === S.eqSlot)) { list.push(S.bag[i]); } }
  var h = '<section class="sl-win"><div class="sl-win-title">BAG</div><div class="bag-h"><span class="sl-label">' + (S.eqSlot ? SLOT_W[S.eqSlot] : 'All gear') + ' · ' + list.length + '</span>' +
    (S.eqSlot ? '<button class="bag-all" onclick="selSlot(null)">Show all</button>' : '') + '</div>';
  if (!list.length) {
    h += '<div class="sl-empty"><b>Nothing for this slot yet</b>Buy it in the Shop, or find it in a chest.<br><button class="sl-btn sl-btn-sm" style="margin-top:10px" onclick="shopTo(\'gear\')">Open the Shop</button></div>';
  } else {
    h += '<div class="bag-grid">';
    for (var j = 0; j < list.length; j++) {
      var id = list[j], it = ITEMS[id], on = S.equip[it.slot] === id;
      h += '<button class="bag-it' + (S.eqItem === id ? ' is-sel' : '') + '" style="--rc:' + RC[it.r] + '" onclick="selItem(\'' + id + '\')">' +
        (on ? '<i class="bag-on">ON</i>' : '') + '<i class="eq-r">' + it.r + '</i>' + iconOf(id) + '<span>' + it.n + '</span></button>';
    }
    h += '</div>';
  }
  return h + '</section>';
}
function selSlot(sl) {
  SH.tryOn = null;
  if (sl === null || S.eqSlot === sl) { S.eqSlot = null; S.eqItem = null; }
  else { S.eqSlot = sl; S.eqItem = S.equip[sl] || null; }
  render();
}
function selItem(id) { SH.tryOn = null; S.eqItem = id; render(); }
function equip(id) {
  var it = ITEMS[id];
  if (!it || !fitOk(id) || !owned(id)) { toast('NOT AVAILABLE'); return; }
  S.equip[it.slot] = id; S.eqItem = id; SH.tryOn = null;
  render();
  var v = document.getElementById('sl-view');
  if (v.scrollTo) { v.scrollTo({ top: 0, behavior: 'smooth' }); } else { v.scrollTop = 0; }
  if (window.Hero) { window.Hero.flash(it.slot); }
  toast('EQUIPPED');
}
/* fit check (mockup only): puts on every item by itself, one after the other, on a bare hunter */
var fitId = null;
function fitCheck() {
  var ids = Object.keys(ITEMS).filter(fitOk), n = 0;
  clearInterval(fitId);
  function step() {
    if (n >= ids.length) { clearInterval(fitId); fitId = null; toast('FIT CHECK DONE'); return; }
    var id = ids[n], it = ITEMS[id]; n++;
    S.equip = { head: null, chest: null, hands: null, legs: null, feet: null, back: null, main: null, off: null, neck: null, ring: null };
    S.equip[it.slot] = id; S.eqItem = id; S.tab = 'inv';
    render();
    if (window.Hero) { window.Hero.flash(it.slot); }
    toast(esc(it.n) + ' (' + n + '/' + ids.length + ')');
  }
  go('inv'); step();
  fitId = setInterval(step, 2400);
}
function unequip(id) {
  S.equip[ITEMS[id].slot] = null;
  render(); toast('TAKEN OFF');
}

function viewInv() {
  var h = '<div class="sl-page"><div class="sl-head"><div class="sl-head-t">INVENTORY</div></div>' +
    '<section class="sl-win"><div class="sl-win-title">' + esc(S.name) + '</div>' +
    '<div class="eq-wrap"><div class="eq-stage" id="hero-stage"><div class="eq-fallback">Loading the 3D hunter...<small>The first time takes a few seconds.</small></div></div>' +
    '<div class="eq-col is-l">' + eqSlots(SLOT_L) + '</div><div class="eq-col is-r">' + eqSlots(SLOT_R) + '</div>' +
    '<div class="eq-hint">Drag to turn</div></div>' +
    '<div class="eq-bonus">' + gearLine() + '</div>' + tryStrip() + petLine() + (SH.tryOn ? '' : eqDetail()) + '</section>' +
    bagView() +
    '<section class="sl-win"><div class="sl-win-title">GOLD</div><div class="sl-goldbig">' + IC.coin + '<b>' + n0(S.gold) + '</b><span>GOLD</span></div></section>' +
    '<section class="sl-win"><div class="sl-win-title">CHESTS</div>';
  if (S.chests.length === 0) {
    h += '<div class="sl-empty"><b>No chests to open</b>You get one at every level-up, and at streak days 7, 14, 30 and 66.</div>';
  } else {
    for (var i = 0; i < S.chests.length; i++) {
      h += '<div class="sl-chest-row">' + chestPic(S.chests[i], '') + '<div><b>' + esc(chestName(S.chests[i])) + '</b><small>From ' + esc(S.chests[i].from) + '</small></div>' +
        '<button class="sl-btn sl-btn-sm" onclick="openChest(' + i + ')">Open</button></div>';
    }
  }
  if (S.opened.length) {
    var o = S.opened[0];
    h += '<div class="sl-log">Last opened: ' + esc(chestName(o)) + (o.gold ? ', +' + o.gold + ' Gold' : '') + '</div>';
  }
  h += '</section></div>';
  return h;
}

/* ---------- Inventory: the try-on strip and the pet line ---------- */
function tryStrip() {
  if (!SH.tryOn || !ITEMS[SH.tryOn]) { return ''; }
  var id = SH.tryOn, it = ITEMS[id], act;
  if (it.src === 'chest') { act = '<span class="sh-p is-no">Chest only</span>'; }
  else if (!canRank(it.r)) { act = '<span class="sh-p is-no">' + it.r + '-Rank, level ' + RANK_FROM[it.r] + '</span>'; }
  else if (S.gold < it.p) { act = '<span class="sh-p is-no">Need ' + n0(it.p - S.gold) + ' more</span>'; }
  else { act = '<button class="sl-btn sl-btn-sm" onclick="buy(\'' + id + '\')">Buy · ' + n0(it.p) + '</button>'; }
  return '<div class="sh-try" style="--rc:' + RC[it.r] + '"><div><small>TRYING ON · not yours yet</small><b>' + it.n + '</b><span>' + it.r + '-Rank · ' + SLOT_W[it.slot] + ' · ' + bonusText(it.b) + '</span></div>' +
    '<div class="sh-try-b">' + act + '<button class="sl-btn sl-btn-ghost sl-btn-sm" onclick="shopBack(\'' + id + '\')">Back to shop</button></div></div>';
}
function petLine() {
  var p = petOk(S.pet) ? PETS[S.pet] : null;
  return '<button class="sh-pet" onclick="shopTo(\'pets\')"' + (p ? ' style="--rc:' + RC[p.r] + '"' : '') + '>' + IC.paw +
    '<span><small>COMPANION</small><b>' + (p ? p.n + ' · ' + bonusText(p.b) : 'No pet yet') + '</b></span><i>' + (p ? 'Change ›' : 'Pets ›') + '</i></button>';
}

/* ---------- Shop: gear by rank, pets, titles, chests (job 113, 23 Dec; the rules are in Rules: buy, buyPet, buyTitle, buyCrate) ---------- */
function shopTo(tab) { SH.tab = tab; go('shop'); }
function shopTab(tab) { SH.tab = tab; document.getElementById('sl-view').scrollTop = 0; render(); }
function shopRank(r) { SH.rank = r; render(); }
function shopBack(id) { SH.tab = 'gear'; SH.rank = ITEMS[id].r; go('shop'); }
function shopRow(id) {
  var it = ITEMS[id], st;
  if (owned(id)) { st = '<span class="sh-p is-own">' + (S.equip[it.slot] === id ? 'ON' : 'OWNED') + '</span>'; }
  else if (it.src === 'chest') { st = '<span class="sh-p is-no">CHEST ONLY</span>'; }
  else { st = coinP(it.p).replace('sh-p', 'sh-p' + (!canRank(it.r) || S.gold < it.p ? ' is-dim' : '')); }
  return '<button class="sh-row" style="--rc:' + RC[it.r] + '" onclick="shopItem(\'' + id + '\')"><span class="sh-ic">' + iconOf(id) + '</span>' +
    '<span class="sh-t"><b>' + it.n + '</b><span>' + SLOT_W[it.slot] + ' · ' + bonusText(it.b) + '</span></span>' + st + '</button>';
}
function shopGear() {
  var mine = rankOf(S.level), cur = SH.rank || mine, h = '<div class="sh-ranks">';
  for (var i = 0; i < RANKS.length; i++) {
    var r = RANKS[i];
    h += '<button class="sh-rk' + (r === cur ? ' is-on' : '') + (canRank(r) ? '' : ' is-lock') + '" style="--rc:' + RC[r] + '" onclick="shopRank(\'' + r + '\')" aria-label="' + r + '-Rank gear">' + r + '</button>';
  }
  h += '</div>';
  var ids = idsOf(cur, 'shop'), drops = idsOf(cur, 'chest'), have = 0, sum = 0;
  for (var j = 0; j < ids.length; j++) { if (owned(ids[j])) { have++; } else { sum += ITEMS[ids[j]].p; } }
  h += '<div class="sh-set"><b style="color:' + RC[cur] + '">' + cur + '-RANK · ' + SETS[cur].toUpperCase() + ' SET</b><span>' + have + ' / ' + ids.length + ' owned</span></div>';
  if (!canRank(cur)) { h += '<div class="sh-lock">Locked. Reach ' + cur + '-Rank (level ' + RANK_FROM[cur] + ') to buy these. You can still look and try them on.</div>'; }
  else if (sum > 0) { h += '<div class="sh-lock is-ok">The rest of this set costs ' + n0(sum) + ' Gold.' + (cur === 'E' || ids.length < 10 ? '' : ' All ten worn together give a title.') + '</div>'; }
  // only items that passed the fit check are shown (Tino's rule)
  if (!ids.length && !drops.length) { h += '<div class="sl-empty">Nothing of this rank is ready yet. It comes with a later update.</div>'; }
  for (var k = 0; k < ids.length; k++) { h += shopRow(ids[k]); }
  if (drops.length) {
    h += '<div class="sh-sub">CHEST ONLY · drops from ' + cur + '-Rank chests and up</div>';
    for (var m = 0; m < drops.length; m++) { h += shopRow(drops[m]); }
  }
  return h;
}
function shopItem(id) {
  var it = ITEMS[id], act, note = '';
  if (!it || !fitOk(id)) { return; }
  if (owned(id)) {
    act = S.equip[it.slot] === id ? '<button class="sl-btn sl-btn-ghost" disabled>Wearing it</button>'
      : '<button class="sl-btn" onclick="closeOv();S.tab=\'inv\';S.eqSlot=\'' + it.slot + '\';equip(\'' + id + '\')">Equip</button>';
  } else if (it.src === 'chest') {
    act = '<button class="sl-btn sl-btn-ghost" disabled>Not for sale</button>';
    note = 'Only chests drop this: ' + it.r + '-Rank chests and up, and the Shop chests of that rank.';
  } else if (!canRank(it.r)) {
    act = '<button class="sl-btn sl-btn-ghost" disabled>Locked</button>';
    note = 'Reach ' + it.r + '-Rank (level ' + RANK_FROM[it.r] + ') to buy it. You are level ' + S.level + '.';
  } else if (S.gold < it.p) {
    act = '<button class="sl-btn sl-btn-ghost" disabled>Buy · ' + n0(it.p) + '</button>';
    note = 'You need ' + n0(it.p - S.gold) + ' more Gold.';
  } else {
    act = '<button class="sl-btn" onclick="buy(\'' + id + '\')">Buy · ' + n0(it.p) + ' Gold</button>';
    note = 'You have ' + n0(S.gold) + ' Gold. After this: ' + n0(S.gold - it.p) + '.';
  }
  var now = S.equip[it.slot] ? ITEMS[S.equip[it.slot]] : null;
  sheet(it.r + '-RANK ' + SLOT_N[it.slot],
    '<div class="sh-big" style="--rc:' + RC[it.r] + '"><div class="sh-ic">' + iconOf(id) + '</div><div class="sh-t"><b>' + it.n + '</b><span>' + bonusText(it.b) + '</span><span>' + it.d + '</span></div></div>' +
    '<p class="sl-sys" style="text-align:left;font-size:12.5px">Now in this slot: ' + (now ? now.n + ' (' + bonusText(now.b) + ')' : 'nothing') + '.' + (note ? '<br>' + note : '') + '</p>' +
    '<div class="sl-row2">' + (owned(id) ? '<button class="sl-btn sl-btn-ghost" onclick="closeOv()">Close</button>' : '<button class="sl-btn sl-btn-ghost" onclick="tryOn(\'' + id + '\')">Try on</button>') + act + '</div>');
}
/* try on: the Inventory with the item on the hunter and the "Trying on" strip; never equipped until bought */
function tryOn(id) {
  if (!ITEMS[id] || !fitOk(id)) { return; }
  closeOv();
  S.tab = 'inv'; S.eqSlot = null; S.eqItem = null; SH.tryOn = id;
  render();
  document.getElementById('sl-view').scrollTop = 0;
  if (window.Hero) { window.Hero.flash(ITEMS[id].slot); }
}
function buy(id) {
  var it = ITEMS[id], r = Rules.buy(PLAN, S, CAT, id, window.FIT_PASS || null);
  if (!r.ok) { toast(r.why === 'gold' ? 'NOT ENOUGH GOLD' : r.why === 'locked' ? 'LOCKED' : r.why === 'owned' ? 'ALREADY YOURS' : 'NOT FOR SALE'); return; }
  SH.tryOn = null;
  render();
  showOv('<div class="sl-dim"></div><div class="sl-center"><section class="sl-win"><div class="sl-win-title">SYSTEM</div>' +
    '<div class="sl-loot"><b style="color:' + RC[it.r] + '">' + it.n + '</b><span>[Item bought. −' + n0(it.p) + ' Gold. You have ' + n0(S.gold) + ' left.]</span></div>' +
    '<div class="sl-row2"><button class="sl-btn sl-btn-ghost" onclick="closeOv()">Later</button>' +
    '<button class="sl-btn" onclick="closeOv();S.tab=\'inv\';S.eqSlot=\'' + it.slot + '\';equip(\'' + id + '\')">Equip now</button></div></section></div>');
}
function shopPets() {
  var h = '<p class="sl-sys" style="text-align:left;font-size:12.5px">One pet follows your hunter. It adds a small bonus to your stats.</p>', n = 0;
  for (var id in PETS) {
    if (!petOk(id)) { continue; }
    var p = PETS[id], has = S.pets.indexOf(id) >= 0, st;
    n++;
    if (has) {
      st = S.pet === id ? '<button class="sl-btn sl-btn-ghost sl-btn-sm" onclick="setPet(null)">Following</button>'
        : '<button class="sl-btn sl-btn-sm" onclick="setPet(\'' + id + '\')">Follow me</button>';
    } else if (!p.p) { st = '<span class="sh-p is-no">EARNED</span>'; }
    else if (!canRank(p.r)) { st = '<span class="sh-p is-no">' + p.r + '-Rank</span>'; }
    else if (S.gold < p.p) { st = coinP(p.p).replace('sh-p', 'sh-p is-dim'); }
    else { st = '<button class="sl-btn sl-btn-sm" onclick="buyPet(\'' + id + '\')">' + n0(p.p) + '</button>'; }
    h += '<div class="sh-row" style="--rc:' + RC[p.r] + '"><span class="sh-ic">' + IC.paw.replace(/stroke="[^"]*"/, 'stroke="currentColor"') + '</span>' +
      '<span class="sh-t"><b>' + p.n + '</b><span>' + p.r + '-Rank · ' + bonusText(p.b) + '</span><span>' + (has || p.p ? p.d : p.how) + '</span></span>' + st + '</div>';
  }
  // only pets that passed the fit check are shown (Tino's rule)
  if (!n) { h += '<div class="sl-empty">No pet is ready yet. They come with a later update.</div>'; }
  return h;
}
function buyPet(id) {
  var p = PETS[id], r = Rules.buyPet(PLAN, S, CAT, id, window.FIT_PASS || null);
  if (!r.ok) { return; }
  render(); toast(esc(p.n).toUpperCase() + ' JOINED YOU');
}
function setPet(id) { if (!Rules.setPet(S, id)) { return; } render(); toast(id ? 'NOW FOLLOWING YOU' : 'PET SENT HOME'); }
function shopTitles() {
  var h = '<p class="sl-sys" style="text-align:left;font-size:12.5px">Your title stands under your name on Status. It is a name only, with no stats. Most are earned in real life.</p>';
  for (var id in TITLES) {
    var t = TITLES[id], has = hasTitle(id), st;
    if (has) {
      st = S.title === id ? '<span class="sh-p is-own">IN USE</span>' : '<button class="sl-btn sl-btn-sm" onclick="useTitle(\'' + id + '\')">Use</button>';
    } else if (!t.p) { st = '<span class="sh-p is-no">LOCKED</span>'; }
    else if (!canRank(t.r)) { st = '<span class="sh-p is-no">' + t.r + '-Rank</span>'; }
    else if (S.gold < t.p) { st = coinP(t.p).replace('sh-p', 'sh-p is-dim'); }
    else { st = '<button class="sl-btn sl-btn-sm" onclick="buyTitle(\'' + id + '\')">' + n0(t.p) + '</button>'; }
    h += '<div class="sh-row is-title" style="--rc:' + RC[t.r] + '"><span class="sh-ic">' + t.r + '</span>' +
      '<span class="sh-t"><b>' + t.n + '</b><span>' + (t.p ? 'Sold in the Shop' : t.how) + '</span></span>' + st + '</div>';
  }
  return h;
}
function buyTitle(id) {
  var t = TITLES[id], r = Rules.buyTitle(PLAN, S, CAT, id);
  if (!r.ok) { return; }
  render(); toast('TITLE: ' + esc(t.n).toUpperCase());
}
function useTitle(id) { if (Rules.useTitle(S, CAT, id)) { render(); toast('TITLE CHANGED'); } }
function crateLoot(c) { return Rules.crateLeft(S, CAT, c.id, window.FIT_PASS || null); }
function shopChests() {
  var kinds = [
    ['Rank chest', 'At every level-up. Gold, and 4 times in 10 an item of your rank or lower.', ''],
    ['Starting chest', 'When the starting quests are done. Always a first item.', ''],
    ['Streak chest', 'At streak days 7, 14, 30 and 66. More gold and always an item. Days 7, 30 and 66 bring a pet.', CHESTS.streak.col],
    ['Hard Mode chest', '14 Hard Mode days in a row. Brings the Thunder Hawk.', CHESTS.hard.col]
  ];
  var h = '<div class="sh-sub" style="margin-top:0">SOLD HERE · one item you do not own, no gold</div>';
  for (var i = 0; i < CRATES.length; i++) {
    var c = CRATES[i], left = crateLoot(c).length, why = Rules.crateWhy(PLAN, S, CAT, c.id, window.FIT_PASS || null, S.day), st;
    if (why === 'locked') { st = '<span class="sh-p is-no">' + c.need + '-Rank</span>'; }
    else if (why === 'all found') { st = '<span class="sh-p is-own">ALL FOUND</span>'; }
    else if (why === 'tomorrow') { st = '<span class="sh-p is-no">TOMORROW</span>'; }
    else if (why) { st = coinP(c.p).replace('sh-p', 'sh-p is-dim'); }
    else { st = '<button class="sl-btn sl-btn-sm" onclick="buyCrate(' + i + ')">' + n0(c.p) + '</button>'; }
    h += '<div class="sh-row is-chest" style="--rc:' + c.col + '"><span class="sh-ic">' + chestSvg('') + '</span>' +
      '<span class="sh-t"><b>' + c.n + '</b><span>An item of rank ' + c.ranks.join(' or ') + ' · ' + left + ' left to find</span><span>One a day. Chest-only items can be inside.</span></span>' + st + '</div>';
  }
  h += '<div class="sh-sub">EARNED · never sold</div>';
  for (var j = 0; j < kinds.length; j++) {
    h += '<div class="sh-row is-chest" style="--rc:' + (kinds[j][2] || 'var(--sys-2)') + '"><span class="sh-ic">' + chestSvg('') + '</span>' +
      '<span class="sh-t"><b>' + kinds[j][0] + '</b><span>' + kinds[j][1] + '</span></span><span class="sh-p is-no">EARNED</span></div>';
  }
  return h;
}
function buyCrate(i) {
  var r = Rules.buyCrate(PLAN, S, CAT, CRATES[i].id, window.FIT_PASS || null, S.day);
  if (!r.ok) { return; }
  render();
  openChest(r.index);
}
function viewShop() {
  var tabs = [['gear', 'Gear'], ['pets', 'Pets'], ['titles', 'Titles'], ['chests', 'Chests']], t = '';
  for (var i = 0; i < tabs.length; i++) {
    t += '<button class="hb-chip' + (SH.tab === tabs[i][0] ? ' is-on' : '') + '" onclick="shopTab(\'' + tabs[i][0] + '\')">' + tabs[i][1] + '</button>';
  }
  var body = SH.tab === 'pets' ? shopPets() : SH.tab === 'titles' ? shopTitles() : SH.tab === 'chests' ? shopChests() : shopGear();
  return '<div class="sl-page"><div class="sl-head"><div class="sl-head-t">SHOP</div></div>' +
    '<section class="sl-win"><div class="sl-win-title">SHOP</div>' +
    '<div class="sl-goldbig" style="padding:0 0 4px">' + IC.coin + '<b style="font-size:30px">' + n0(S.gold) + '</b><span>GOLD · ' + rankOf(S.level) + '-RANK</span></div>' +
    '<div class="sh-tabs">' + t + '</div>' + body + '</section></div>';
}

/* ================= actions ================= */
function toast(t) {
  var el = document.getElementById('sl-toast');
  el.innerHTML = t; el.classList.add('is-on');
  clearTimeout(toast.t);
  toast.t = setTimeout(function () { el.classList.remove('is-on'); }, 1600);
}

function gain(exp, stat) {
  var r = Rules.gain(PLAN, S, exp, stat);
  if (r.statUp) { setTimeout(function () { toast(r.statUp + ' +1'); }, 1700); }
  if (r.to > r.from) {
    setTimeout(function () { showLevelUp(r.from, r.to, r.oldRank); }, 450);
    // a new rank: from today the quests get harder; today's progress is kept
    if (r.rank !== r.oldRank) { Rules.refresh(PLAN, S, S.day); }
  }
}

function complete(q) {
  if (!q || q.done) { return; }
  q.done = true;
  S.gold += q.gold;
  toast('+' + q.exp + ' EXP · +' + q.gold + ' GOLD');
  gain(q.exp, q.stat);
  checkMin();
  Rules.morning(S);   // every morning quest done: a day for the title Early Riser
  render();
}
// the minimum quest: when the MIN goals are cleared, today counts for the streak
function checkMin() {
  // the streak chest (days 7, 14, 30, 66) and the Hard Mode chest (every 14 Hard Mode days in a row) come from Rules.keepMin
  var k = Rules.keepMin(S, PLAN);
  if (!k) { return; }
  setTimeout(function () { toast('MINIMUM CLEARED · STREAK ' + S.streak + (k.mile || k.hard ? ' · CHEST' : '')); }, 1800);
}
function cleanDay(id) { var q = Q(id); if (!q || q.done) { return; } q.clean += 1; S.clean[q.id] = q.clean; complete(q); }
function startDone(id) {
  var s = null, left = 0;
  for (var i = 0; i < S.start.length; i++) { if (S.start[i].id === id) { s = S.start[i]; } }
  if (!s || s.done) { return; }
  s.done = true; s.doneDay = S.day;   // quests can come "after" it (Rules.isDue)
  for (var j = 0; j < S.start.length; j++) { if (!S.start[j].done) { left++; } }
  if (s.gold) { S.gold += s.gold; }
  toast('+' + s.exp + ' EXP' + (s.gold ? ' · +' + s.gold + ' GOLD' : ''));
  gain(s.exp, null);
  if (!left) {
    // the starting chest: 50 Gold and always a first item (the Red Headband or the Lucky Coin)
    S.chests.push(Rules.newChest('start', 'E', 'the starting quests'));
    setTimeout(function () { toast('STARTING QUESTS DONE · CHEST'); }, 1700);
  }
  render();
}
function rDone(id, pick) {
  for (var i = 0; i < S.routines.length; i++) {
    var r = S.routines[i];
    if (r.id !== id || r.done) { continue; }
    // a routine that asks (for example where): the answer and the last one stay on this phone
    if (r.ask && pick === undefined) {
      var last = Store.priv.picks[r.id], b = '';
      for (var j = 0; j < r.ask.length; j++) {
        b += '<button class="sl-btn' + (last && last.v === r.ask[j] ? ' sl-btn-ghost' : '') + '" onclick="rDone(\'' + r.id + '\',' + j + ')">' + esc(r.ask[j]) + '</button>';
      }
      sheet('ROUTINE', '<p class="sl-sys" style="text-align:left">' + (last ? 'Last time: <b>' + esc(last.v) + '</b> (' + esc(last.d) + '). Pick another one this time.' : 'Which one this time?') + '</p>' +
        '<div class="ap-pick">' + b + '</div><p class="sl-foot">Kept on this phone only.</p>');
      return;
    }
    if (r.ask && pick !== undefined) { Store.priv.picks[r.id] = { v: r.ask[pick], d: S.day }; Store.savePriv(); closeOv(); }
    r.done = true; S.gold += 2; toast('+5 EXP · ROUTINE'); gain(5, r.stat);
  }
  render();
}

/* craving: a 5-minute timer to ride it out */
var cravId = null, cravLeft = 300, cravAt = 0, CR_C = 2 * Math.PI * 54;
function craving(id) {
  cravLeft = 300; cravAt = Date.now();
  showOv('<div class="sl-dim"></div><div class="sl-center"><section class="sl-win"><div class="sl-win-title">CRAVING</div>' +
    '<p class="sl-sys">[Hold on. A craving rises, peaks and fades within minutes.]</p>' +
    '<div class="cr-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" class="cr-bg"/><circle id="cr-arc" cx="60" cy="60" r="54" class="cr-fg" stroke-dasharray="' + CR_C.toFixed(1) + '" stroke-dashoffset="0"/></svg>' +
    '<b id="cr-t">05:00</b><small id="cr-b">Breathe in</small></div>' +
    '<ul class="sl-rw" id="cr-tips"><li>Drink a glass of water</li><li>Walk to another room</li><li>Slow breaths: in for 4, out for 6</li></ul>' +
    '<div class="sl-row2" id="cr-btns"><button class="sl-btn sl-btn-ghost" onclick="closeOv()">Stop</button>' +
    '<button class="sl-btn sl-btn-ghost" onclick="askSlip(' + (id ? '\'' + id + '\'' : 'null') + ')">I slipped</button></div></section></div>');
  clearInterval(cravId);
  cravId = setInterval(cravTick, 1000);
}
function cravTick() {
  cravLeft = Math.max(0, 300 - Math.floor((Date.now() - cravAt) / 1000 * (window.LRPG_FAST || 1)));
  var t = document.getElementById('cr-t'), a = document.getElementById('cr-arc'), b = document.getElementById('cr-b');
  if (!t) { clearInterval(cravId); return; }
  t.textContent = mmss(cravLeft);
  a.setAttribute('stroke-dashoffset', (CR_C * (1 - cravLeft / 300)).toFixed(1));
  b.textContent = (Math.floor(cravLeft / 40) % 2) ? 'Breathe out' : 'Breathe in';
  if (cravLeft === 0 && document.getElementById('cr-btns')) {
    clearInterval(cravId);
    b.textContent = 'Passed';
    document.getElementById('cr-tips').innerHTML = '<li>' + IC.flame + 'You held. The craving passed, and today can still be clean.</li>';
    document.getElementById('cr-btns').innerHTML = '<button class="sl-btn" style="grid-column:1/-1" onclick="cravDone()">+10 EXP · Sense</button>';
  }
}
function cravDone() { closeOv(); toast('+10 EXP · CRAVING BEATEN'); gain(10, 'SEN'); render(); }
function askSlip(id) {
  var q = id ? Q(id) : null;
  if (!q) { for (var i = 0; i < S.quests.length; i++) { if (S.quests[i].kind === 'quit') { q = S.quests[i]; break; } } }
  if (!q) { closeOv(); return; }
  showOv('<div class="sl-dim"></div><div class="sl-center"><section class="sl-win"><div class="sl-win-title">SYSTEM</div>' +
    '<p class="sl-sys" style="font-size:15px">Log a slip on <b>' + qName(q) + '</b>?<br>The clean-day counter starts again at 0. Your level, EXP and streak stay as they are.</p>' +
    '<div class="sl-row2"><button class="sl-btn sl-btn-ghost" onclick="closeOv()">Cancel</button><button class="sl-btn" onclick="slip(\'' + q.id + '\')">Log slip</button></div></section></div>');
}
function slip(id) {
  var q = Q(id); q.clean = 0; S.clean[q.id] = 0;
  if (q.done) { q.done = false; S.gold = Math.max(0, S.gold - q.gold); }
  closeOv(); toast('SLIP LOGGED · START AGAIN TOMORROW'); render();
}

/* PIN: shows the real names of hidden quests and routines on this phone */
var pinBuf = '', pinNew = null;
function togglePin() {
  if (S.pinOpen) { S.pinOpen = false; toast('REAL NAMES HIDDEN'); render(); return; }
  pinBuf = ''; pinNew = null;
  var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'], k = '';
  for (var i = 0; i < keys.length; i++) {
    k += keys[i] === '' ? '<span></span>' : '<button class="pin-k" onclick="pinKey(\'' + keys[i] + '\')" aria-label="' + (keys[i] === 'del' ? 'Delete' : keys[i]) + '">' + (keys[i] === 'del' ? '&larr;' : keys[i]) + '</button>';
  }
  showOv('<div class="sl-dim"></div><div class="sl-center"><section class="sl-win" id="pin-win"><div class="sl-win-title">PIN</div>' +
    '<p class="sl-sys">Type your PIN to show the real names of hidden quests and routines. They hide again when you tap the lock.</p>' +
    '<div class="pin-dots" id="pin-dots"><i></i><i></i><i></i><i></i></div><div class="pin-msg" id="pin-msg">' +
    (DEMO ? 'Demo PIN: 1234' : (Store.priv.pinHash ? 'Type your PIN.' : 'No PIN yet: choose 4 digits.')) + '</div>' +
    '<div class="pin-pad">' + k + '</div><div style="margin-top:12px"><button class="sl-btn sl-btn-ghost sl-btn-wide" onclick="closeOv()">Cancel</button></div></section></div>');
}
function pinKey(k) {
  if (k === 'del') { pinBuf = pinBuf.slice(0, -1); } else if (pinBuf.length < 4) { pinBuf += k; }
  var dots = document.getElementById('pin-dots').children, msg = document.getElementById('pin-msg');
  for (var i = 0; i < 4; i++) { dots[i].className = i < pinBuf.length ? 'is-on' : ''; }
  if (pinBuf.length < 4) { return; }
  var typed = pinBuf; pinBuf = '';
  for (var j = 0; j < 4; j++) { dots[j].className = ''; }
  function open() { S.pinOpen = true; closeOv(); toast('REAL NAMES SHOWN'); render(); }
  function bad(t) {
    msg.textContent = t; msg.className = 'pin-msg is-bad';
    var w = document.getElementById('pin-win');
    w.classList.remove('pin-bad'); void w.offsetWidth; w.classList.add('pin-bad');
  }
  if (DEMO) { if (typed === '1234') { open(); } else { bad('Wrong PIN. Try again.'); } return; }
  // the PIN is kept on this phone only, as a hash
  Store.sha256('lrpg-pin:' + typed).then(function (h) {
    if (!Store.priv.pinHash) {
      if (pinNew === null) { pinNew = h; msg.textContent = 'Type the same 4 digits again.'; msg.className = 'pin-msg'; return; }
      if (pinNew !== h) { pinNew = null; bad('Not the same. Choose 4 digits again.'); return; }
      Store.priv.pinHash = h; Store.savePriv(); toast('PIN SET'); open(); return;
    }
    if (h === Store.priv.pinHash) { open(); } else { bad('Wrong PIN. Try again.'); }
  }, function () { bad('This browser cannot check a PIN.'); });
}

/* hidden-quest builder: template, names, settings, check */
function hbStart() { S.hb = { step: 1, tpl: null, real: '', cover: '', stat: 'SEN', slot: 'pm', target: '', steps: ['', ''], gap: '2' }; drawHb(false); }
function hbSet(k, v) { S.hb[k] = v; drawHb(true); }
function hbGo(d) {
  if (d > 0 && S.hb.step === 3 && S.hb.tpl === 'project' && !hbSteps(S.hb).length) { toast('TYPE A STEP FIRST'); return; }
  S.hb.step += d; drawHb(true);
}
/* project steps: the typed names, empty ones left out (they never leave this phone) */
function hbSteps(b) { return (b.steps || []).map(function (x) { return String(x || '').trim(); }).filter(function (x) { return x; }); }
function hbAddStep() {
  if (S.hb.steps.length >= 8) { return; }
  S.hb.steps.push(''); drawHb(true);
  var f = document.querySelectorAll('.hb-step'); if (f.length) { f[f.length - 1].focus(); }
}
/* Enter in a step field: on to the next field, or a new one after the last typed step */
function hbStepKey(e, i) {
  if (e.key !== 'Enter') { return; }
  e.preventDefault();
  var f = document.querySelectorAll('.hb-step');
  if (i + 1 < f.length) { f[i + 1].focus(); } else if (String(S.hb.steps[i] || '').trim() && S.hb.steps.length < 8) { hbAddStep(); } else { e.target.blur(); }
}
function hbChips(key, list) {
  var h = '<div class="hb-chips">';
  for (var i = 0; i < list.length; i++) {
    h += '<button class="hb-chip' + (S.hb[key] === list[i][0] ? ' is-on' : '') + '" onclick="hbSet(\'' + key + '\',\'' + list[i][0] + '\')">' + list[i][1] + '</button>';
  }
  return h + '</div>';
}
function hbStart0(b) { var n = parseInt(b.target, 10); return isNaN(n) || n < 1 ? (b.tpl === 'timer' ? 10 : 10) : n; }
function drawHb(still) {
  var b = S.hb, body = '', nav = '', dots = '';
  for (var d = 1; d <= 4; d++) { dots += '<i class="' + (b.step >= d ? 'is-on' : '') + '"></i>'; }
  var back = '<button class="sl-btn sl-btn-ghost" onclick="' + (b.step === 1 ? 'closeOv()' : 'hbGo(-1)') + '">' + (b.step === 1 ? 'Cancel' : 'Back') + '</button>';
  if (b.step === 1) {
    body = '<p class="sl-sys" style="text-align:left">The real name stays on this phone. The online store, the code and the office only see the cover name and "hidden quest done".</p>' +
      '<div class="sl-label" style="margin-top:14px">1 · Pick a template</div><div class="sl-modes">';
    for (var k in TPL) {
      body += '<button class="sl-mode' + (b.tpl === k ? ' is-on' : '') + '" onclick="hbSet(\'tpl\',\'' + k + '\')"><b>' + TPL[k].n.toUpperCase() + '</b><p>' + TPL[k].d + '</p></button>';
    }
    body += '</div>';
    nav = back + '<button class="sl-btn" onclick="hbGo(1)"' + (b.tpl ? '' : ' disabled style="opacity:.4"') + '>Next</button>';
  }
  if (b.step === 2) {
    body = '<div class="sl-label">2 · Names</div>' +
      '<label class="hb-f">Real name<small>only on this phone</small><input class="sl-field" maxlength="40" placeholder="What it really is" value="' + esc(b.real) + '" oninput="S.hb.real=this.value" autocomplete="off"></label>' +
      '<label class="hb-f">Cover name<small>what the screen shows</small><input class="sl-field" maxlength="24" placeholder="For example: Project Shadow" value="' + esc(b.cover) + '" oninput="S.hb.cover=this.value" autocomplete="off"></label>' +
      hbChips('cover', [['Side quest', 'Side quest'], ['Training B', 'Training B'], ['Night watch', 'Night watch']]);
    nav = back + '<button class="sl-btn" onclick="hbGo(1)">Next</button>';
  }
  if (b.step === 3) {
    var tgt = '';
    if (b.tpl === 'quit') { tgt = '<div class="hb-f">Quit date</div>' + hbChips('target', [['today', 'Today'], ['tomorrow', 'Tomorrow'], ['monday', 'Next Monday']]); }
    if (b.tpl === 'daily') { tgt = '<label class="hb-f">Tiny start<small>so small you cannot fail</small><input class="sl-field" maxlength="30" placeholder="For example: 2 minutes" value="' + esc(b.target) + '" oninput="S.hb.target=this.value"></label>'; }
    if (b.tpl === 'count') { tgt = '<label class="hb-f">Starting target<small>per day</small><input class="sl-field" type="number" inputmode="numeric" placeholder="10" value="' + esc(b.target) + '" oninput="S.hb.target=this.value"></label>'; }
    if (b.tpl === 'timer') { tgt = '<label class="hb-f">Starting minutes<small>per day</small><input class="sl-field" type="number" inputmode="numeric" placeholder="10" value="' + esc(b.target) + '" oninput="S.hb.target=this.value"></label>'; }
    if (b.tpl === 'project') {
      tgt = '<div class="hb-f">Steps, in order<small>only on this phone</small>';
      for (var si = 0; si < b.steps.length; si++) {
        tgt += '<input class="sl-field hb-step" maxlength="60" placeholder="Step ' + (si + 1) + (si === 0 ? ': for example, find out how' : '') + '" value="' + esc(b.steps[si]) + '" oninput="S.hb.steps[' + si + ']=this.value" onkeydown="hbStepKey(event,' + si + ')" enterkeyhint="' + (si < b.steps.length - 1 ? 'next' : 'done') + '" autocomplete="off">';
      }
      tgt += '</div>' + (b.steps.length < 8 ? '<button class="qs-add hb-addstep" onclick="hbAddStep()">+ Step</button>' : '') +
        '<div class="hb-f">Days between steps</div>' + hbChips('gap', [['1', 'Next day'], ['2', '2 days'], ['3', '3 days'], ['7', '1 week']]);
    }
    body = '<div class="sl-label">3 · Settings</div><div class="hb-f">Stat it trains</div>' +
      hbChips('stat', [['STR', 'STR'], ['VIT', 'VIT'], ['AGI', 'AGI'], ['INT', 'INT'], ['SEN', 'SEN']]) +
      (b.tpl === 'project' ? '' : '<div class="hb-f">Time slot</div>' + hbChips('slot', [['am', 'Morning'], ['mid', 'Lunch'], ['pm', 'Evening']])) + tgt;
    nav = back + '<button class="sl-btn" onclick="hbGo(1)">Next</button>';
  }
  if (b.step === 4 && b.tpl === 'project') {
    var ps = hbSteps(b), li = '', gn = { '1': 'the day', '2': '2 days', '3': '3 days', '7': 'a week' };
    for (var pi = 0; pi < ps.length; pi++) { li += '<li>' + esc(ps[pi]) + '</li>'; }
    body = '<div class="sl-label">4 · Check</div><dl class="hb-sum">' +
      '<dt>Shows as</dt><dd>' + esc(b.cover.trim() || 'Hidden quest') + '</dd>' +
      '<dt>Real name</dt><dd>' + esc(b.real.trim() || '(none)') + ' <span class="qs-cover">only on this phone</span></dd>' +
      '<dt>Template</dt><dd>Project · ' + b.stat + '</dd>' +
      '<dt>Steps</dt><dd><ol class="hb-list">' + li + '</ol><span class="qs-cover">only on this phone</span></dd>' +
      '<dt>Timing</dt><dd>Step 1 opens today. Each next step opens ' + gn[b.gap] + ' after you clear the one before.</dd>' +
      '<dt>Reward</dt><dd>+15 EXP and +5 Gold a step, and a chest when the last step is done</dd></dl>';
    nav = back + '<button class="sl-btn" onclick="hbSave()">Add quest</button>';
  }
  if (b.step === 4 && b.tpl !== 'project') {
    var lad = '', n0v = hbStart0(b), sn = { am: 'Morning', mid: 'Lunch', pm: 'Evening' };
    for (var r = 0; r < RANKS.length; r++) {
      var v = b.tpl === 'quit' ? [3, 7, 14, 30, 66, 100][r] + ' d' : (b.tpl === 'daily' ? '+' + r : Math.round(n0v * (1 + r * 0.25)) + (b.tpl === 'timer' ? 'm' : ''));
      lad += '<div><b>' + RANKS[r] + '</b>' + v + '</div>';
    }
    body = '<div class="sl-label">4 · Check</div><dl class="hb-sum">' +
      '<dt>Shows as</dt><dd>' + esc(b.cover.trim() || 'Hidden quest') + '</dd>' +
      '<dt>Real name</dt><dd>' + esc(b.real.trim() || '(none)') + ' <span class="qs-cover">only on this phone</span></dd>' +
      '<dt>Template</dt><dd>' + TPL[b.tpl].n + '</dd>' +
      '<dt>Stat · slot</dt><dd>' + b.stat + ' · ' + sn[b.slot] + '</dd></dl>' +
      '<div class="hb-f">' + (b.tpl === 'quit' ? 'Clean-day milestones per rank (each gives a chest)' : (b.tpl === 'daily' ? 'Steps up per rank, from your tiny start' : 'Target per rank')) + '</div>' +
      '<div class="hb-ladder">' + lad + '</div>';
    nav = back + '<button class="sl-btn" onclick="hbSave()">Add quest</button>';
  }
  sheet('NEW HIDDEN QUEST', '<div class="hb-steps">' + dots + '</div>' + body + '<div class="sl-row2">' + nav + '</div>', still);
}
/* a hidden quest: its definition (cover name only) is saved with the game; the real name stays on this phone */
function hbSave() {
  var b = S.hb, n = 1, ids = {};
  (S.custom || []).forEach(function (c) { ids[c.id] = true; });
  while (ids['h' + n]) { n++; }
  var id = 'h' + n, st = hbStart0(b), goal = {};
  var def = { id: id, hidden: true, cover: b.cover.trim() || 'Hidden quest ' + n, tpl: b.tpl, kind: TPL[b.tpl].kind, stat: b.stat, slot: b.slot, exp: 20, gold: 10, created: S.day };
  for (var r = 0; r < RANKS.length; r++) { goal[RANKS[r]] = Math.round(st * (1 + r * 0.25)); }
  if (b.tpl === 'quit') { def.from = b.target === 'tomorrow' ? Rules.addDays(S.day, 1) : (b.target === 'monday' ? nextMonday(S.day) : S.day); }
  if (b.tpl === 'count') { def.goal = goal; def.steps = [1, 5]; }
  if (b.tpl === 'timer') { for (var k in goal) { goal[k] = goal[k] * 60; } def.goal = goal; }
  if (b.tpl === 'daily') { def.tiny = true; }
  /* a project: the game only gets how many steps and the days between; the step names stay on this phone */
  var ps = b.tpl === 'project' ? hbSteps(b) : null;
  if (ps) {
    def = { id: id, hidden: true, cover: b.cover.trim() || 'Hidden project ' + n, tpl: 'project', kind: 'line', stat: b.stat, steps: ps.length, gap: parseInt(b.gap, 10) || 2, exp: 15, gold: 5, created: S.day };
    ps.forEach(function (x, i) { Store.priv.names[id + '.' + (i + 1)] = x; });
    Store.savePriv();
  }
  S.custom = (S.custom || []).concat([def]);
  if (b.real.trim()) { Store.priv.names[id] = b.real.trim(); Store.savePriv(); }
  Rules.refresh(PLAN, S, S.day);
  S.hb = null;
  closeOv(); S.tab = 'quests'; render(); toast(ps ? 'HIDDEN PROJECT ADDED' : 'HIDDEN QUEST ADDED');
}
function nextMonday(day) { for (var i = 1; i <= 7; i++) { var d = Rules.addDays(day, i); if (Rules.weekday(d) === 1) { return d; } } return day; }

/* real-life proof panel on Status */
function proofView() {
  var P = S.proof || { start: {}, days: {} }, st = P.start || {}, day = S.day || Rules.dayKey();
  var dn = S.created ? Rules.daysBetween(S.created, day) + 1 : 1;
  var socialQ = null;
  for (var x = 0; x < S.quests.length; x++) { if (S.quests[x].kind === 'screen' && (!S.quests[x].unit || S.quests[x].unit === ' min')) { socialQ = S.quests[x]; break; } }
  var rows = [
    { n: 'Steps a day', s: st.steps, v: Rules.avg7(P.days || {}, 'steps', day), f: n0, src: '7-day average, from Health', up: true },
    { n: 'Sleep', s: st.sleep, v: Rules.avg7(P.days || {}, 'sleep', day), f: hm, src: '7-day average, from Health', up: true },
    { n: 'Push-ups in one set', s: st.push, v: P.push, f: String, src: 'typed in: tap Log after a test', up: true, log: 'push' },
    { n: 'Social apps a day', s: st.social, v: Rules.avg7(P.days || {}, 'social', day), f: function (y) { return y + ' min'; }, src: 'typed in, 7-day average', up: false }
  ];
  // the 20-minute walk: when a measure asks for it (First Measure) or a number is there
  if (st.walk != null || P.walk != null || proofAsked('walk')) { rows.splice(3, 0, { n: '20-minute walk', s: st.walk, v: P.walk, f: function (y) { return y + ' km'; }, src: 'typed in: tap Log after a test', up: true, log: 'walk' }); }
  var h = '<section class="sl-win"><div class="sl-win-title">REAL-LIFE PROOF</div><div class="pf-day">Day <b>' + dn + '</b> since the Awakening · day 1 against the last 7 days</div>';
  for (var i = 0; i < rows.length; i++) {
    var p = rows[i], has = p.s != null && p.v != null;
    var lg = p.log ? '<button class="ap-rename" onclick="proofLog(\'' + p.log + '\')">Log</button>' : '';
    if (!has) {
      h += '<div class="pf-row"><div class="pf-top"><span>' + p.n + lg + '</span><span><b>' + (p.s != null ? p.f(p.s) + ' &rarr; &mdash;' : (p.v != null ? '&mdash; &rarr; ' + p.f(p.v) : '&mdash;')) + '</b></span></div><div class="pf-src">' + p.src + (p.s == null ? ' · no start number yet' : '') + '</div></div>';
      continue;
    }
    var better = p.up ? p.v > p.s : p.v < p.s, mx = Math.max(p.s, p.v, 1), ch = p.s ? Math.round((p.v - p.s) / p.s * 100) : 0;
    h += '<div class="pf-row"><div class="pf-top"><span>' + p.n + lg + '</span><span><b>' + p.f(p.s) + ' &rarr; ' + p.f(p.v) + '</b><i class="pf-d ' + (better ? 'is-up' : 'is-down') + '">' + (ch > 0 ? '+' : (ch < 0 ? '&minus;' : '')) + Math.abs(ch) + '%</i></span></div>' +
      '<div class="pf-src">' + p.src + '</div><div class="pf-bars"><i style="width:' + pct(p.s, mx) + '%"></i><i style="width:' + pct(p.v, mx) + '%"></i></div></div>';
  }
  for (var j = 0; j < S.quests.length; j++) {
    var q = S.quests[j];
    if (q.kind === 'quit') { h += '<div class="pf-row"><div class="pf-top"><span>' + qName(q) + '</span><span><b>' + q.clean + ' clean days</b></span></div><div class="pf-src">' + (q.hidden ? 'Hidden quest, counted on this phone' : 'Counted from ' + (q.from ? dayText(q.from) : 'your quit day')) + '</div></div>'; }
  }
  return h + '<div class="sl-stat-hint">Faint bar: day 1. Bright bar: now.</div></section>';
}
/* typed-in proof (push-ups in one set, the 20-minute walk): the first number typed is the start, later ones are "now" */
var PROOF_LOG = {
  push: { t: 'PUSH-UPS IN ONE SET', p: 'As many as you can in one go, with good form.', ph: 'push-ups', dec: false },
  walk: { t: '20-MINUTE WALK', p: 'How far you get in 20 minutes at a brisk walk, in km.', ph: 'km', dec: true }
};
/* does a start quest or a quest ask for a number that feeds this proof row */
function proofAsked(k) {
  var defs = ((PLAN && PLAN.start) || []).concat((PLAN && PLAN.quests) || []);
  return defs.some(function (d) { return d.ask && d.ask.type === 'number' && (d.ask.fields || []).some(function (f) { return f.proof === k; }); });
}
function proofLog(k) {
  k = PROOF_LOG[k] ? k : 'push';
  var L = PROOF_LOG[k];
  sheet(L.t, '<p class="sl-sys" style="text-align:left">' + L.p + ' The first number becomes your start.</p>' +
    '<label class="ap-field"><input id="ap-pf" type="text" inputmode="' + (L.dec ? 'decimal' : 'numeric') + '" maxlength="8" enterkeyhint="done" autocomplete="off" placeholder="' + L.ph + '" onkeydown="if(event.key===\'Enter\'){event.preventDefault();proofSave(\'' + k + '\')}"></label>' +
    '<div class="sl-row2" style="margin-top:14px"><button class="sl-btn sl-btn-ghost" onclick="closeOv()">Cancel</button><button class="sl-btn" onclick="proofSave(\'' + k + '\')">Save</button></div>');
}
function proofSave(k) {
  k = PROOF_LOG[k] ? k : 'push';
  var raw = String(document.getElementById('ap-pf').value || '').replace(',', '.').trim();
  var v = PROOF_LOG[k].dec ? Math.round(parseFloat(raw) * 100) / 100 : parseInt(raw, 10);
  if (!raw || isNaN(v) || v < 0) { toast('TYPE A NUMBER'); return; }
  S.proof = S.proof || { start: {}, days: {} }; S.proof.start = S.proof.start || {};
  if (S.proof.start[k] == null) { S.proof.start[k] = v; }
  S.proof[k] = v; closeOv(); render(); toast('LOGGED');
}
function tapDone(id) { complete(Q(id)); }
function cnt(id, d) {
  var q = Q(id);
  q.val = Math.max(0, Math.min(q.goal, q.val + d));
  if (q.val >= q.goal) { complete(q); } else { render(); }
}
/* timers count real seconds, also while the app is closed (it stores when the timer started) */
function timerToggle(id) {
  var q = Q(id);
  if (!q || q.done) { return; }
  if (q.runAt) { q.left = timerLeft(q); q.runAt = null; } else { q.runAt = Date.now(); }
  ensureTick();
  updTimer(q);
  if (!DEMO) { Store.save(S); }
}
function ensureTick() {
  var any = S.quests.some(function (q) { return q.kind === 'timer' && q.runAt && !q.done; });
  if (any && !timerId) { timerId = setInterval(tickAll, 1000); }
  if (!any && timerId) { clearInterval(timerId); timerId = null; }
}
function tickAll() {
  S.quests.forEach(function (q) {
    if (q.kind !== 'timer' || !q.runAt || q.done) { return; }
    if (window.LRPG_FAST) { q.runAt -= 1000 * (window.LRPG_FAST - 1); }
    var l = timerLeft(q);
    updTimer(q);
    if (l === 0) { q.left = 0; q.runAt = null; complete(q); }
  });
  ensureTick();
}
function updTimer(q) {
  var l = timerLeft(q);
  var t = document.getElementById('t-' + q.id); if (t) { t.textContent = mmss(l); }
  var b = document.getElementById('tb-' + q.id); if (b) { b.textContent = timerLabel(q); }
  var bar = document.getElementById('tbar-' + q.id); if (bar) { bar.style.width = pct(q.goal - l, q.goal) + '%'; }
}
function logScreen(id) {
  var q = Q(id || 'social');
  var v = parseInt(q.draft, 10);
  if (isNaN(v) || v < 0) { toast('TYPE THE NUMBER FIRST'); return; }
  q.typed = v; q.failed = v > q.goal;
  if (!q.unit || q.unit === ' min') { S.proof.days[S.day] = Object.assign(S.proof.days[S.day] || {}, { social: v }); if (S.proof.start.social == null) { S.proof.start.social = v; } }
  // typed quests pay once a day (System Audit, 23 Dec: Log, Change, Log again gave stat points each time).
  // The reward follows the last number typed: a corrected number over the limit takes it back.
  var paid = typedPaid();
  if (!q.failed) {
    if (paid[q.id]) { q.done = true; checkMin(); render(); } else { paid[q.id] = true; complete(q); }
  } else {
    if (paid[q.id]) { delete paid[q.id]; takeBack(q); }
    render();
  }
}
function typedPaid() {
  if (!S.paid || S.paid.day !== S.day) { S.paid = { day: S.day, ids: {} }; }
  return S.paid.ids;
}
/* the exact reverse of a quest's reward: gold, EXP (not below level start), today's EXP in the log, and the stat progress */
function takeBack(q) {
  S.gold = Math.max(0, S.gold - q.gold);
  S.exp = Math.max(0, S.exp - q.exp);
  if (S.log && S.log[S.day]) { S.log[S.day].exp = Math.max(0, (S.log[S.day].exp || 0) - q.exp); }
  var st = q.stat && S.stats[q.stat];
  if (st) {
    st.xp -= q.exp * 2;
    while (st.xp < 0 && st.v > 1) { st.xp += 100; st.v -= 1; }
    if (st.xp < 0) { st.xp = 0; }
  }
}
function retype(id) {
  var q = Q(id || 'social');
  q.done = false;   // the reward stays until the new number is logged (logScreen)
  q.draft = q.typed === null ? '' : String(q.typed);
  q.typed = null; q.failed = false; render();
}
/* Health numbers from the Shortcut: today's row clears Health quests by itself; older rows feed the proof */
function applyHealth(rows) {
  if (!S || !S.day || !rows) { return; }
  var changed = false;
  rows.forEach(function (r) {
    var d = String(r.day).slice(0, 10);
    var e = S.proof.days[d] || {};
    if (r.steps != null) { e.steps = r.steps; }
    if (r.sleep_min != null) { e.sleep = r.sleep_min; }
    S.proof.days[d] = e;
    if (d === S.day) {
      S.health = { synced: true, at: r.at ? Rules.timeKey(new Date(r.at)) : nowHM(), steps: r.steps || 0, sleep: r.sleep_min || 0, workout: r.workout_min || 0, mindful: r.mindful_min || 0 };
      changed = true;
    }
  });
  var keys = Object.keys(S.proof.days).sort();
  while (keys.length > 60) { delete S.proof.days[keys.shift()]; }
  if (S.proof.start.steps == null && S.proof.days[S.day] && S.proof.days[S.day].steps) { /* the start stays what the Awakening said */ }
  // the first Health numbers that arrive clear the starting quest "Connect Apple Health" by themselves
  if (rows.some(function (r) { return r.steps != null || r.sleep_min != null; })) {
    (S.start || []).forEach(function (s) { if (s.auto === 'health' && !s.done) { startDone(s.id); } });
  }
  if (changed) { checkHealth(); }
  render();
}
function checkHealth() {
  if (!S.health.synced) { return; }
  for (var i = 0; i < S.quests.length; i++) {
    var q = S.quests[i];
    if (q.kind === 'health' && !q.done && (S.health[q.src] || 0) >= q.goal) { complete(q); }
  }
}
function pm(k, d) {
  var p = S.pending[k] || 0;
  if (d > 0 && S.points - pendingSum() <= 0) { return; }
  p = Math.max(0, p + d);
  if (p) { S.pending[k] = p; } else { delete S.pending[k]; }
  render();
}
function confirmPoints() {
  var t = pendingSum();
  if (!t) { return; }
  for (var k in S.pending) { S.stats[k].v += S.pending[k]; }
  S.points -= t; S.pending = {};
  toast(t + ' POINT' + (t > 1 ? 'S' : '') + ' ASSIGNED');
  render();
}
function penGoal(i, on) {
  S.pen = S.pen || Rules.penaltyQuest(PLAN);
  if (S.pen.goals[i]) { S.pen.goals[i].done = on; }
  render();
}
function penDone() {
  if (S.pen && S.pen.goals.some(function (g) { return !g.done; })) { toast('TICK EVERY GOAL FIRST'); return; }
  S.penDone = true;
  toast(S.penLate ? 'PENALTY CLEARED' : 'PENALTY CLEARED · STREAK KEPT');
  render();
}
function claim() {
  checkMin();
  Rules.fullClear(S);   // +50 Gold once a day, and one more full clear (the title Full Clear Machine at 20)
  var mile = [7, 14, 30, 66].indexOf(S.streak) >= 0;
  render();
  showOv('<div class="sl-dim"></div><div class="sl-burst"></div><div class="sl-center"><section class="sl-win"><div class="sl-win-title">NOTIFICATION</div>' +
    '<div class="sl-big" style="font-size:30px">QUEST COMPLETE</div><p class="sl-sys">[Daily Quest: <b>Preparations to grow stronger</b> is fully cleared.]</p>' +
    '<ul class="sl-rw"><li>' + IC.coin + '+50 Gold for the full clear</li><li>' + IC.flame + 'Streak: ' + S.streak + ' days (kept by the minimum quest)</li>' +
    (mile ? '<li>' + chestSvg('').replace('<svg ', '<svg style="width:22px;height:20px" ') + S.streak + '-day milestone: Streak Chest</li>' : '') + '</ul>' +
    '<div class="sl-row2"><button class="sl-btn sl-btn-ghost" onclick="closeOv()">Close</button>' +
    (mile ? '<button class="sl-btn" onclick="go(\'inv\')">See chest</button>' : '<button class="sl-btn" onclick="go(\'status\')">Status</button>') + '</div></section></div>');
}

/* ================= overlays ================= */
function showOv(html) {
  var o = document.getElementById('sl-ov');
  // a new window: an old toast must not float over it (the same window drawn again keeps its toast)
  if (!o.classList.contains('is-on')) { var tt = document.getElementById('sl-toast'); if (tt) { tt.classList.remove('is-on'); } clearTimeout(toast.t); }
  o.innerHTML = html; o.classList.add('is-on');
}
function closeOv() { clearInterval(cravId); var o = document.getElementById('sl-ov'); o.classList.remove('is-on'); o.innerHTML = ''; }
// still: the same sheet drawn again (a choice inside it), so it does not slide in a second time
function sheet(title, body, still) {
  var st = still ? ' is-still' : '';
  var top = still && document.querySelector('.sl-sheet') ? document.querySelector('.sl-sheet').scrollTop : 0;
  showOv('<div class="sl-dim' + st + '" onclick="closeOv()"></div><div class="sl-sheet' + st + '"><div class="sl-sheet-h"><h3>' + title + '</h3><button class="sl-x" onclick="closeOv()" aria-label="Close">&times;</button></div>' + body + '</div>');
  if (top) { document.querySelector('.sl-sheet').scrollTop = top; }
}

function showLevelUp(from, to, oldR) {
  var r = rankOf(to);
  var pts = (to - from) * 3;
  showOv('<div class="sl-dim"></div><div class="sl-burst"></div><div class="sl-center"><section class="sl-win"><div class="sl-win-title">NOTIFICATION</div>' +
    '<div class="sl-big">LEVEL UP!</div><div class="sl-lv">Lv. ' + from + ' &rarr; <b>' + to + '</b></div>' +
    '<ul class="sl-rw"><li>' + IC.up + '+' + pts + ' stat points to assign</li>' +
    '<li>' + chestSvg('').replace('<svg ', '<svg style="width:22px;height:20px" ') + (to - from > 1 ? (to - from) + ' chests' : r + '-Rank Chest') + ' received</li></ul>' +
    (r !== oldR ? '<div class="sl-rankup">RANK UP · You are now a ' + r + '-Rank Hunter</div><p class="sl-sys" style="margin-top:4px">The Daily Quest gets harder from tomorrow.</p>' : '') +
    '<div class="sl-row2"><button class="sl-btn sl-btn-ghost" onclick="closeOv()">Later</button><button class="sl-btn" onclick="go(\'status\')">Assign points</button></div>' +
    '</section></div>');
}

/* a chest of any kind (Rules.fillChest): rank, starting, streak (flame), Hard Mode (red), Supply Crate (grey),
   Hunter's Cache (blue), Monarch's Vault (gold). What is inside is decided once, when it is first opened, and kept */
function openChest(i) {
  var c = S.chests[i];
  if (!c) { return; }
  if (c.gold == null) {
    Rules.fillChest(PLAN, S, CAT, c, window.FIT_PASS || null);
    if (!DEMO) { Store.save(S); }
  }
  if (c.item && !fitOk(c.item)) { c.item = null; }
  if (c.pet && !petOk(c.pet)) { c.pet = null; }
  showOv('<div class="sl-dim"></div><div class="sl-center"><section class="sl-win"><div class="sl-win-title">' + esc(chestName(c)).toUpperCase() + '</div>' +
    chestPic(c, 'sl-chestbig is-shake', 'sl-chest') +
    '<div class="sl-loot" id="sl-loot"><span>From ' + c.from + '. Tap Open.</span></div>' +
    '<div class="sl-row2" id="sl-chest-btns"><button class="sl-btn sl-btn-ghost" onclick="closeOv()">Later</button><button class="sl-btn" onclick="crack(' + i + ')">Open</button></div>' +
    '</section></div>');
}
function crack(i) {
  var c = S.chests[i];
  if (!c) { closeOv(); return; }
  var el = document.getElementById('sl-chest');
  el.classList.remove('is-shake'); el.classList.add('is-open');
  var it = c.item ? ITEMS[c.item] : null, pt = c.pet ? PETS[c.pet] : null;
  document.getElementById('sl-loot').innerHTML = (c.nogold ? '' : '<b>+' + n0(c.gold || 0) + ' GOLD</b>') +
    (it ? '<span class="sl-loot-it" style="--rc:' + RC[it.r] + '">+ ' + it.n + ' (' + it.r + '-Rank, ' + SLOT_W[it.slot].toLowerCase() + ')</span>' : '') +
    (pt ? '<span class="sl-loot-it" style="--rc:' + RC[pt.r] + '">+ ' + pt.n + ' (pet, ' + bonusText(pt.b) + ')</span>' : '') +
    (it || pt ? '' : '<span>' + (c.nogold ? 'Nothing inside this time.' : 'Gold only this time.') + '</span>');
  document.getElementById('sl-chest-btns').innerHTML = it
    ? '<button class="sl-btn sl-btn-ghost" onclick="collect(' + i + ',false)">Collect</button><button class="sl-btn" onclick="collect(' + i + ',true)">Equip now</button>'
    : '<button class="sl-btn" style="grid-column:1/-1" onclick="collect(' + i + ',false)">Collect</button>';
}
function collect(i, wear) {
  var c = Rules.collectChest(S, i);   // its gold, item and pet are his; a first pet follows him at once
  closeOv();
  if (!c) { render(); return; }
  if (wear && c.item) { S.tab = 'inv'; S.eqSlot = ITEMS[c.item].slot; equip(c.item); return; }
  toast(c.pet && PETS[c.pet] ? esc(PETS[c.pet].n).toUpperCase() + ' JOINED YOU' : c.gold ? '+' + n0(c.gold) + ' GOLD' : 'IN YOUR BAG');
  render();
}

function openStreak() {
  var days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  var cal = '';
  for (var d = 0; d < 7; d++) { cal += '<div class="sl-cal-h">' + days[d] + '</div>'; }
  // four weeks, Monday to Sunday, ending with this week; from the day log
  var today = S.day || Rules.dayKey(), wd = (Rules.weekday(today) + 6) % 7, first = Rules.addDays(today, -wd - 21);
  for (var j = 0; j < 28; j++) {
    var dd = Rules.addDays(first, j), lg = (S.log || {})[dd];
    var cls = 'sl-day';
    if (dd === today) { cls += S.minKept ? ' is-done is-today' : ' is-today'; }
    else if (dd < today && (!S.created || dd >= S.created)) { cls += lg && lg.min ? ' is-done' : ' is-miss'; }
    else if (dd > today) { cls += ' is-future'; }
    cal += '<div class="' + cls + '">' + (+dd.slice(8)) + '</div>';
  }
  var miles = Rules.MILES;
  var m = '', nextSet = false;
  for (var k = 0; k < miles.length; k++) {
    var got = S.streak >= miles[k];
    var nx = !got && !nextSet; if (nx) { nextSet = true; }
    m += '<div class="sl-mile' + (got ? ' is-got' : '') + (nx ? ' is-next' : '') + '"><b>' + miles[k] + '</b>' + (got ? 'Chest got' : (nx ? (miles[k] - S.streak) + ' to go' : 'Chest')) + '</div>';
  }
  sheet('STREAK',
    '<div class="sl-goldbig" style="padding:6px 0 0">' + IC.flame.replace('<svg ', '<svg style="width:34px;height:34px" ') + '<b style="color:#fff;text-shadow:0 0 14px var(--sys)">' + S.streak + '</b><span>DAYS</span></div>' +
    '<div class="sl-rank-note" style="margin-top:0">Best: ' + S.best + ' days. A day counts when the minimum quest (the MIN goals) is cleared.</div>' +
    '<div class="sl-cal">' + cal + '</div>' +
    '<div class="sl-label" style="margin-top:18px">Milestones</div><div class="sl-miles">' + m + '</div>' +
    '<div class="sl-sep"></div>' + hardRow());
}
function hardRow() {
  return '<div class="sl-setrow"><div><b>Hard Mode</b><small>' + (S.hard
    ? 'On. A missed day gives a penalty quest the next morning. Not done by 21:00: streak back to 0.'
    : 'Off. A missed day only ends the streak. Turn on for a penalty quest after a missed day.') + '</small></div>' +
    '<button class="sl-sw' + (S.hard ? ' is-on' : '') + '" role="switch" aria-checked="' + S.hard + '" onclick="askHard()" aria-label="Hard Mode"></button></div>';
}
function askHard() {
  if (S.hard) {
    showOv('<div class="sl-dim"></div><div class="sl-center"><section class="sl-win"><div class="sl-win-title">SYSTEM</div>' +
      '<p class="sl-sys" style="font-size:15px">Turn off Hard Mode?<br>A missed day will only end the streak. No more penalty quests.</p>' +
      '<div class="sl-row2"><button class="sl-btn sl-btn-ghost" onclick="openStreak()">Cancel</button><button class="sl-btn" onclick="setHard(false)">Turn off</button></div></section></div>');
  } else {
    showOv('<div class="sl-dim"></div><div class="sl-center"><section class="sl-win is-red"><div class="sl-win-title">SYSTEM</div>' +
      '<p class="sl-sys" style="font-size:15px">Turn on <b>Hard Mode</b>?<br>A missed day gives a penalty quest the next morning. If it is not done by 21:00, the streak goes back to 0.</p>' +
      '<div class="sl-row2"><button class="sl-btn sl-btn-ghost" onclick="openStreak()">Cancel</button><button class="sl-btn sl-btn-red" onclick="setHard(true)">Turn on</button></div></section></div>');
  }
}
function setHard(on) {
  S.hard = on;
  // off: a penalty quest already waiting goes too, with its 21:00 deadline (System Audit, 23 Dec)
  if (!on) { S.penalty = false; S.penDone = false; S.penFor = null; S.penLate = false; S.pen = null; }
  render(); openStreak(); toast(on ? 'HARD MODE ON' : 'HARD MODE OFF');
}

function openSync() {
  var hl = S.health, st = Store.status(), ref = Store.projectRef(), sc = Store.config.shortcut || 'Life RPG Health';
  var setup = '';
  if (!DEMO) {
    if (!st.configured) { setup = '<div class="ap-banner is-warn">The online store is set up in the morning. Until then the Shortcut has nowhere to send the numbers.</div>'; }
    else if (!st.signedIn) { setup = '<div class="ap-banner is-warn">Sign in first (Settings › Account).</div>'; }
    else {
      setup = '<div class="sl-label" style="margin-top:14px">For the Shortcut "' + esc(sc) + '"</div>' +
        '<div class="ap-msg">Key (keep it private):</div><code class="ap-code" id="ap-key">' + esc(Store.shortcutKey()) + '</code>' +
        '<div class="ap-msg">Project: <b>' + esc(ref) + '</b> · anon key in the guide.</div>' +
        '<div class="sl-row2" style="margin-top:10px"><button class="sl-btn sl-btn-ghost" onclick="copyText(Store.shortcutKey())">Copy key</button>' +
        '<button class="sl-btn sl-btn-ghost" onclick="copyText(Store.config.anon)">Copy anon key</button></div>' +
        '<div class="ap-msg" id="ap-keymsg">' + (Store.priv.keySent ? 'The key is linked to your login.' : 'Linking the key to your login...') + '</div>';
      if (!Store.priv.keySent) { setTimeout(function () { Store.sendShortcutKey().then(function () { var m = document.getElementById('ap-keymsg'); if (m) { m.textContent = 'The key is linked to your login.'; m.className = 'ap-msg is-ok'; } }, function (e) { var m = document.getElementById('ap-keymsg'); if (m) { m.textContent = e.message; m.className = 'ap-msg is-bad'; } }); }, 50); }
    }
  }
  sheet('APPLE HEALTH',
    '<p class="sl-sys" style="text-align:left">Health numbers come in through the Shortcut <b>' + esc(sc) + '</b>. It runs by itself at 07:00 and 21:00 when the phone is unlocked. Run it now if the numbers are old.</p>' +
    (hl.synced
      ? '<div class="sl-health"><div><b>' + n0(hl.steps) + '</b>Steps</div><div><b>' + hm(hl.sleep) + '</b>Sleep</div><div><b>' + (hl.workout || 0) + ' min</b>Workout</div><div><b>' + (hl.mindful || 0) + ' min</b>Mindful</div></div>' +
        '<div class="sl-rank-note">Last sync today at ' + hl.at + '</div>'
      : '<div class="sl-empty"><b>Not synced today</b>The Shortcut has not sent today\'s numbers yet, perhaps the phone was locked.</div>') +
    '<div style="margin-top:16px"><button class="sl-btn sl-btn-wide" onclick="runSync()">Run Shortcut now</button></div>' + setup);
}
function copyText(t) {
  if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(function () { toast('COPIED'); }, function () { toast('COPY FAILED'); }); }
  else { toast('COPY FAILED'); }
}
/* starts the Shortcut; when the app comes back, it reads the new numbers from the online store */
function runSync() {
  if (DEMO) { S.health.synced = true; S.health.at = nowHM(); S.health.steps += 1100; closeOv(); toast('HEALTH SYNCED'); render(); checkHealth(); return; }
  closeOv();
  syncWanted = true;
  location.href = 'shortcuts://run-shortcut?name=' + encodeURIComponent(Store.config.shortcut || 'Life RPG Health');
}
var syncWanted = false;
document.addEventListener('visibilitychange', function () {
  if (document.visibilityState === 'visible' && syncWanted) { syncWanted = false; setTimeout(function () { Store.pullHealth().then(function (r) { if (r) { toast('HEALTH SYNCED'); } }, function () { toast('NO SIGNAL · TRY AGAIN'); }); }, 1500); }
});

function openSettings() {
  var st = Store.status(), rm = S.remind || {};
  var acc = DEMO ? 'Demo: no account.' : (!st.configured ? 'The online store is set up in the morning. Everything is saved on this phone until then.'
    : (st.signedIn ? 'Signed in' + (st.email ? ' as ' + esc(st.email) : '') + (st.lastSync ? ' · last sync ' + Rules.timeKey(new Date(st.lastSync)) : '') + (st.error ? ' · ' + esc(st.error) : '') : 'Not signed in.'));
  sheet('SETTINGS',
    '<div class="sl-setrow"><div><b>Hunter</b><small>' + esc(S.name) + ' · ' + STATS[S.goal].n + ' is the main goal</small></div><button class="sl-btn sl-btn-ghost sl-btn-sm" onclick="closeOv();startAwk(true)">Change</button></div>' +
    '<div class="sl-setrow"><div><b>Look</b><small>Colours only, kept on this phone.</small></div><div class="ap-looks">' +
      '<button class="sl-btn sl-btn-sm' + (LOOK === 'ember' ? '' : ' sl-btn-ghost') + '" onclick="setLook(\'ember\')">Ember</button>' +
      '<button class="sl-btn sl-btn-sm' + (LOOK === 'blue' ? '' : ' sl-btn-ghost') + '" onclick="setLook(\'blue\')">Blue</button></div></div>' +
    '<div class="sl-setrow"><div><b>Account</b><small id="ap-acc">' + acc + '</small></div>' +
      (!DEMO && st.configured ? (st.signedIn ? '<button class="sl-btn sl-btn-ghost sl-btn-sm" onclick="Store.sync(true).then(function(){openSettings()})">Sync</button>' : '<button class="sl-btn sl-btn-sm" onclick="openSignIn()">Sign in</button>') : '') + '</div>' +
    '<div class="sl-setrow"><div><b>Quest plan</b><small>' + (st.example ? 'Example quests (made up).' : 'Your plan' + (PLAN.note ? '' : '') + ' · ' + PLAN.quests.length + ' quests') + ' Comes from the online store, or load a plan file.</small></div><button class="sl-btn sl-btn-ghost sl-btn-sm" onclick="pickPlan()">Load file</button></div>' +
    '<div class="sl-setrow"><div><b>Daily reminder</b><small>[System] The Daily Quest has arrived.</small></div><input class="ap-time" type="time" value="' + esc(rm.dqAt || '07:00') + '" onchange="setRemind(\'dqAt\',this.value)">' + remindSw('dq') + '</div>' +
    '<div class="sl-setrow"><div><b>Evening check</b><small>Only when the minimum quest is not cleared yet, also on a day you did not open the app.</small></div><input class="ap-time" type="time" value="' + esc(rm.eveAt || '20:00') + '" onchange="setRemind(\'eveAt\',this.value)">' + remindSw('eve') + '</div>' +
    '<div class="sl-setrow"><div><b>Routine reminders</b><small>At each routine\'s own time, with its cover name.</small></div>' + remindSw('routines') + '</div>' +
    '<div class="sl-setrow"><div><b>Reminders on this phone</b><small id="ap-push">Checking...</small></div><button class="sl-btn sl-btn-ghost sl-btn-sm" onclick="turnOnPush()">Turn on</button></div>' +
    '<div class="sl-setrow"><div><b>See a reminder</b><small>What the lock screen shows.</small></div><button class="sl-btn sl-btn-ghost sl-btn-sm" onclick="showLock()">See it</button></div>' +
    '<div class="sl-setrow"><div><b>Apple Health</b><small>Through the Shortcut · ' + (S.health.synced ? 'last sync ' + S.health.at : 'not synced today') + '</small></div><button class="sl-btn sl-btn-ghost sl-btn-sm" onclick="openSync()">Open</button></div>' +
    '<div class="sl-setrow"><div><b>Screen Time</b><small>Typed in each evening on the Daily Quest. Apple lets no web app read it.</small></div></div>' +
    '<div class="sl-setrow"><div><b>Hidden quests</b><small>Real names stay on this phone. Others see the cover name only.</small></div><button class="sl-btn sl-btn-ghost sl-btn-sm" onclick="closeOv();hbStart()">New</button></div>' +
    '<div class="sl-setrow"><div><b>PIN</b><small>4 digits, kept on this phone. Shows the real names of hidden quests and routines.</small></div><button class="sl-btn sl-btn-ghost sl-btn-sm" onclick="togglePin()">' + (S.pinOpen ? 'Hide names' : 'Show names') + '</button></div>' +
    '<div class="sl-setrow"><div><b>Fit check</b><small>Every item on the hunter, with its test numbers.</small></div><a class="sl-btn sl-btn-ghost sl-btn-sm" href="fit.html">Open</a></div>' +
    '<div class="sl-sep" style="margin:4px 0"></div>' + hardRow());
  Store.pushState().then(function (p) {
    var el = document.getElementById('ap-push'); if (!el) { return; }
    var sent = st.pushAt ? ' The online store has it (sent ' + Rules.timeKey(new Date(st.pushAt)) + ').' : '';
    el.textContent = p === 'on' ? 'On.' + sent : (p === 'denied' ? 'Blocked in the iPhone settings (Notifications › Life RPG).' : (p === 'unsupported' ? 'Open Life RPG from the home-screen icon to allow reminders.' : 'Off.'));
  });
}
/* on/off for each reminder (the remind function reads S.remind.dq, .eve and .routines) */
function remindSw(k) {
  var on = !(S.remind && S.remind[k] === false);
  return '<button class="sl-btn sl-btn-sm' + (on ? '' : ' sl-btn-ghost') + '" role="switch" aria-checked="' + on + '" aria-label="' + k + ' reminder" onclick="setRemindOn(\'' + k + '\',' + !on + ')">' + (on ? 'On' : 'Off') + '</button>';
}
function setRemindOn(k, on) {
  if (['dq', 'eve', 'routines'].indexOf(k) < 0) { return; }
  S.remind = S.remind || {}; S.remind[k] = !!on; render(); openSettings(); toast(on ? 'REMINDER ON' : 'REMINDER OFF');
}
/* the look (Ember or blue): saved on this phone, then the page loads again with it (the 3D scene reads it at start) */
function setLook(k) {
  if (k !== 'ember' && k !== 'blue') { return; }
  if (k === LOOK) { return; }
  try { localStorage.setItem('lrpg.look', k); } catch (e) { }
  if (!DEMO && S && S.day) { Store.save(S); }
  history.replaceState(null, '', location.pathname + location.search);
  location.reload();
}
function setRemind(k, v) { if (!/^\d{2}:\d{2}$/.test(v)) { return; } S.remind = S.remind || {}; S.remind[k] = v; render(); toast('SAVED'); }
function turnOnPush() {
  Store.enablePush().then(function () { toast('REMINDERS ON'); openSettings(); }, function (e) { var el = document.getElementById('ap-push'); if (el) { el.textContent = e.message; } });
}
/* the link is copied and pasted, never opened: on the iPhone it opens Safari, which signs in there and uses the link up
   (System Audit, 23 Dec: the old text said "Open the sign-in link") */
var SIGNIN_HOW = 'Press and hold the sign-in link, choose <b>Copy</b>, and paste it here.<br><b>Do not open the link:</b> on the iPhone it opens Safari, which uses it up.';
var SIGNIN_BOX = '<label class="ap-field"><textarea id="ap-link" placeholder="https://...token_hash=..."></textarea></label><div class="ap-msg" id="ap-sm"></div>';
function openSignIn() {
  sheet('SIGN IN', '<p class="sl-sys" style="text-align:left">' + SIGNIN_HOW + '</p>' + SIGNIN_BOX +
    '<div class="sl-row2" style="margin-top:12px"><button class="sl-btn sl-btn-ghost" onclick="signInBack()">Back</button><button class="sl-btn" onclick="doSignIn()">Sign in</button></div>');
}
function signInBack() { if (S && S.day) { openSettings(); } else { closeOv(); } }
var awkIn = false;
function doSignIn() {
  var m = document.getElementById('ap-sm'); m.textContent = 'Signing in...'; m.className = 'ap-msg';
  Store.signInWithLink(document.getElementById('ap-link').value).then(function () {
    if (awkIn) {
      // from the first Awakening screen: his game came from the online store (the Awakening is gone), or there is none yet
      awkIn = false;
      if (awk) { drawAwk(); toast('SIGNED IN · NO GAME ONLINE YET: CARRY ON'); } else { toast('SIGNED IN · YOUR GAME IS LOADED'); }
      return;
    }
    toast('SIGNED IN');
    if (S && S.day) { openSettings(); } else { closeOv(); }
  }, function (e) { m.textContent = e.message; m.className = 'ap-msg is-bad'; });
}
/* first open, not signed in (System Audit, 23 Dec): sign in before a new hunter is made, so a new install loads his real game.
   The sign-in screen is drawn in the Awakening's own place (an overlay would sit behind it). */
function awkSignInLink() {
  if (DEMO || !Store.configured() || Store.status().signedIn || (awk && awk.edit)) { return ''; }
  return '<button class="sl-link" style="align-self:center;margin-top:12px" onclick="awkSignIn()">Played before? Sign in first</button>';
}
function awkSignIn() {
  awkIn = true;
  document.getElementById('sl-awk-host').innerHTML = '<div class="sl-awk"><div class="sl-awk-body"><h2>SIGN IN</h2><p class="sl-sys">' + SIGNIN_HOW + '</p>' + SIGNIN_BOX + '</div>' +
    '<div class="sl-awk-nav"><button class="sl-btn sl-btn-ghost" onclick="awkIn=false;drawAwk()">Back</button><button class="sl-btn" onclick="doSignIn()">Sign in</button></div></div>';
}
/* a plan file (plan.json), for example before the online store exists */
function pickPlan() {
  var inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = function () {
    var f = inp.files && inp.files[0]; if (!f) { return; }
    f.text().then(function (t) { Store.setPlan(JSON.parse(t)); toast('PLAN LOADED'); closeOv(); }).catch(function (e) { toast('NOT A PLAN FILE'); });
  };
  inp.click();
}

function showLock() {
  var d = new Date();
  var ds = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  showOv('<div class="sl-lock" onclick="go(\'quests\')"><div class="sl-lock-d">' + ds + '</div><div class="sl-lock-t">' + esc((S.remind && S.remind.dqAt) || '07:00') + '</div>' +
    '<button class="sl-notif" onclick="go(\'quests\')"><span class="sl-appicon">' + IC.rune + '</span><span><span class="sl-notif-h"><span>Life RPG</span><span>now</span></span>' +
    '<p>[System] The Daily Quest has arrived. ' + S.quests.length + ' goals · resets at midnight.</p></span></button>' +
    '<div class="sl-lock-hint">Tap the message to open the Daily Quest</div></div>');
}

/* demo: force the penalty; app: shown once, the morning after a missed day in Hard Mode */
function showPenalty(demo) {
  if (demo) { S.hard = true; S.penalty = true; S.penDone = false; S.penFor = S.day; S.pen = Rules.penaltyQuest(PLAN); }
  S.tab = 'quests'; render();
  var pq = S.pen || Rules.penaltyQuest(PLAN), li = '';
  pq.goals.forEach(function (g) { li += '<li>' + esc(g.name) + '</li>'; });
  showOv('<div class="sl-dim" style="background:rgba(30,2,8,.82)"></div><div class="sl-center"><section class="sl-win is-red"><div class="sl-win-title">WARNING</div>' +
    '<div class="sl-big is-red">PENALTY QUEST</div>' +
    '<p class="sl-sys">[You did not clear yesterday\'s minimum quest.]</p>' +
    '<ul class="sl-rw">' + li + '<li>Before ' + Rules.PEN_BY + ' today</li><li>If not done: streak back to 0</li></ul>' +
    '<div style="margin-top:16px"><button class="sl-btn sl-btn-red sl-btn-wide" onclick="closeOv()">Accept</button></div></section></div>');
}

/* ================= awakening ================= */
/* first open: the Awakening makes the hunter. From Settings (edit): change name, look, goal and mode only. */
function startAwk(edit) {
  var hs = edit && S ? '' : (Store.health().slice(-1)[0] || null);
  awk = { step: edit ? 1 : 0, edit: !!edit, name: S && S.name !== 'KAITO' ? S.name : '', look: S ? S.look : 0, goal: S ? S.goal : 'STR',
    steps: hs && hs.steps ? String(hs.steps) : '', sleep: hs && hs.sleep_min ? (hs.sleep_min / 60).toFixed(1) : '', social: '', hard: S ? S.hard : true };
  drawAwk();
}
function drawAwk() {
  var a = awk, host = document.getElementById('sl-awk-host');
  if (!a) { host.innerHTML = ''; return; }
  var dots = '';
  for (var i = 1; i <= 5; i++) { dots += '<i class="' + (a.step >= i ? 'is-on' : '') + '"></i>'; }
  var b = '', nav = '';
  var back = '<button class="sl-btn sl-btn-ghost" onclick="awkGo(-1)">Back</button>';
  if (a.edit && a.step === 1) { back = '<button class="sl-btn sl-btn-ghost" onclick="awk=null;drawAwk()">Cancel</button>'; }
  if (a.step === 0) {
    b = '<section class="sl-win"><div class="sl-win-title">NOTIFICATION</div><div class="sl-big" style="font-size:28px">AWAKENING</div>' +
      '<p class="sl-sys" style="font-size:15px">[You have qualified to become a <b>Player</b>.]<br><br>The System will give you a Daily Quest each day. Clear it to gain EXP, Gold and chests.<br><br>Will you accept?</p></section>';
    nav = '<div class="sl-awk-nav is-one"><button class="sl-btn sl-btn-wide" onclick="awkGo(1)">Accept</button></div>' + awkSignInLink();
  }
  if (a.step === 1) {
    b = '<h2>YOUR NAME</h2><p class="sl-sys">The name the System calls you.</p>' +
      '<input class="sl-field" maxlength="16" placeholder="Hunter name" value="' + esc(a.name) + '" oninput="awk.name=this.value" autocomplete="off" enterkeyhint="next" onkeydown="if(event.key===\'Enter\'){event.preventDefault();awkName()}">';
    nav = '<div class="sl-awk-nav">' + back + '<button class="sl-btn" onclick="awkName()">Next</button></div>';
  }
  if (a.step === 2) {
    b = '<h2>YOUR LOOK</h2><p class="sl-sys">Pick a hair style. Gear from chests changes the rest.</p><div class="sl-looks">';
    for (var l = 0; l < 3; l++) { b += '<button class="sl-look' + (a.look === l ? ' is-on' : '') + '" onclick="awk.look=' + l + ';drawAwk()">' + lookSvg(l) + '</button>'; }
    b += '</div>';
    nav = '<div class="sl-awk-nav">' + back + '<button class="sl-btn" onclick="awkGo(1)">Next</button></div>';
  }
  if (a.step === 3) {
    var gt = { STR: 'Get stronger', VIT: 'Sleep, eat and drink better', AGI: 'Move more', INT: 'Learn more', SEN: 'Focus, less screen time' };
    b = '<h2>MAIN GOAL</h2><p class="sl-sys">This stat starts 3 points higher, and gets more quests.</p><div class="sl-goals">';
    for (var g = 0; g < STAT_KEYS.length; g++) {
      var k = STAT_KEYS[g];
      b += '<button class="sl-goal' + (a.goal === k ? ' is-on' : '') + '" onclick="awk.goal=\'' + k + '\';drawAwk()"><span class="sl-hex">' + k + '</span><span><b>' + gt[k] + '</b><small>' + STATS[k].n + ' · ' + STATS[k].d + '</small></span></button>';
    }
    b += '</div>';
    nav = '<div class="sl-awk-nav">' + back + '<button class="sl-btn" onclick="awkGo(1)">Next</button></div>';
  }
  if (a.step === 4 && a.edit) { a.step = 5; }
  if (a.step === 4) {
    b = '<h2>STARTING NUMBERS</h2><p class="sl-sys">Your day 1 for Real-life proof. Look them up in Apple Health and Screen Time (a normal day). Leave one empty if you do not know.</p><div class="sl-start">' +
      '<label><span>Steps a day<small>Health › Steps</small></span><input class="sl-num" type="number" inputmode="numeric" value="' + esc(a.steps) + '" oninput="awk.steps=this.value"></label>' +
      '<label><span>Hours of sleep<small>Health › Sleep</small></span><input class="sl-num" type="number" inputmode="decimal" step="0.1" value="' + esc(a.sleep) + '" oninput="awk.sleep=this.value"></label>' +
      '<label><span>Social apps, minutes a day<small>Settings › Screen Time</small></span><input class="sl-num" type="number" inputmode="numeric" value="' + esc(a.social) + '" oninput="awk.social=this.value"></label>' +
      '</div>';
    nav = '<div class="sl-awk-nav">' + back + '<button class="sl-btn" onclick="awkGo(1)">Next</button></div>';
  }
  if (a.step === 5) {
    b = '<h2>MODE</h2><p class="sl-sys">You can change this later under Streak.</p><div class="sl-modes">' +
      '<button class="sl-mode' + (!a.hard ? ' is-on' : '') + '" onclick="awk.hard=false;drawAwk()"><b>NORMAL</b><p>A missed day only ends the streak.</p></button>' +
      '<button class="sl-mode is-hard' + (a.hard ? ' is-on' : '') + '" onclick="awk.hard=true;drawAwk()"><b>HARD MODE</b><p>A missed day gives a penalty quest the next morning. Not done by 21:00: streak back to 0.</p></button></div>';
    nav = '<div class="sl-awk-nav">' + (a.edit ? '<button class="sl-btn sl-btn-ghost" onclick="awk.step=3;drawAwk()">Back</button>' : back) + '<button class="sl-btn" onclick="awkGo(1)">Next</button></div>';
  }
  if (a.step === 6) {
    b = '<div class="sl-burst"></div><section class="sl-win"><div class="sl-win-title">NOTIFICATION</div><div class="sl-big" style="font-size:26px">AWAKENING COMPLETE</div>' +
      '<div style="display:grid;place-items:center;margin:10px 0">' + lookSvg(a.look).replace('<svg ', '<svg style="width:90px;height:108px;filter:drop-shadow(0 0 8px var(--sys))" ') + '</div>' +
      '<p class="sl-sys" style="font-size:15px"><b>' + esc(a.name || 'Hunter') + '</b>' + (a.edit ? '' : ' · Level 1 · E-Rank') + '<br>Main goal: ' + STATS[a.goal].n + '<br><br>' + (a.edit ? '[The System has noted the change.]' : '[The System has prepared your Daily Quest.]') + '</p></section>';
    nav = '<div class="sl-awk-nav is-one"><button class="sl-btn sl-btn-wide" onclick="awkDone()">Begin</button></div>';
  }
  host.innerHTML = '<div class="sl-awk">' + (a.step > 0 && a.step < 6 ? '<div class="sl-awk-steps">' + dots + '</div>' : '') +
    '<div class="sl-awk-body">' + b + '</div>' + nav + '</div>';
}
function awkGo(d) { awk.step += d; drawAwk(); }
function awkName() {
  if (!awk.name.trim()) { toast('TYPE A NAME FIRST'); return; }
  awkGo(1);
}
function awkDone() {
  var a = awk, nm = a.name.trim().toUpperCase() || 'HUNTER';
  function num(x, f) { var n = parseFloat(x); return isNaN(n) || n < 0 ? null : Math.round(n * (f || 1)); }
  if (a.edit && S) {
    if (S.goal !== a.goal) { S.stats[S.goal].v = Math.max(1, S.stats[S.goal].v - 3); S.stats[a.goal].v += 3; }
    S.name = nm; S.look = a.look; S.goal = a.goal; S.hard = a.hard;
  } else {
    S = Rules.newHunter(PLAN, { name: nm, look: a.look, goal: a.goal, hard: a.hard, steps: num(a.steps), sleep: num(a.sleep, 60), social: num(a.social) }, Rules.dayKey());
    S.tab = 'status'; S.pending = {}; S.eqSlot = null; S.eqItem = null; S.pinOpen = false; S.hb = null;
    applyHealth(Store.health());
  }
  awk = null; drawAwk();
  S.tab = 'status'; render();
  toast(a.edit ? 'SAVED' : 'WELCOME, PLAYER');
}

/* ================= demo jumps (mockup only) ================= */
var JUMPS = [
  ['Awakening (first open)', function () { closeOv(); startAwk(); }],
  ['Status', function () { reset(); go('status'); }],
  ['Status: 3 points to assign', function () { reset(); S.points = 3; go('status'); }],
  ['Daily Quest', function () { reset(); go('quests'); }],
  ['Real-life proof (Status)', function () { reset(); go('status'); var v = document.getElementById('sl-view'); v.scrollTop = 300; }],
  ['Starting quests (first days)', function () { reset(); for (var i = 1; i < S.start.length; i++) { S.start[i].done = false; } Rules.refresh(PLAN, S, S.day); go('quests'); }],
  ['Minimum quest cleared', function () { reset(); S.exp = 0; go('quests'); Q('x-push').val = Q('x-push').goal; complete(Q('x-push')); complete(Q('x-read')); S.health.steps = 8200; checkHealth(); }],
  ['All goals cleared: claim', function () { reset(); allDone(); checkMin(); go('quests'); }],
  ['Craving timer', function () { reset(); go('quests'); craving('h1'); }],
  ['Hidden quest builder', function () { reset(); go('quests'); hbStart(); }],
  ['PIN: show real names', function () { reset(); go('quests'); togglePin(); }],
  ['Routines', function () { reset(); go('quests'); var v = document.getElementById('sl-view'); v.scrollTop = v.scrollHeight; }],
  ['To-dos: side quests', function () { reset(); go('quests'); var v = document.getElementById('sl-view'), w = document.getElementById('td-win'); if (w) { v.scrollTop = w.offsetTop - 20; } }],
  ['New to-do: pick a date', function () { reset(); go('quests'); tdStart(); tdSet('when', 'pick'); }],
  ['Level up', function () { reset(); S.exp = need(S.level) - 20; go('quests'); complete(Q('x-read')); Q('x-push').val = Q('x-push').goal; complete(Q('x-push')); }],
  ['Rank up (E to D)', function () { reset(); S.level = 9; S.exp = need(9) - 10; go('quests'); complete(Q('x-read')); }],
  ['Inventory: gear and 3D hunter', function () { reset(); demoBag(); go('inv'); }],
  ['No gear on (bare hunter)', function () {
    reset(); S.equip = { head: null, chest: null, hands: null, legs: null, feet: null, back: null, main: null, off: null, neck: null, ring: null }; go('inv');
  }],
  ['Fit check: every item in turn', function () { reset(); fitCheck(); }],
  ['Load my own hunter (.vrm file)', function () { go('inv'); if (window.Hero && window.Hero.pickVRM) { window.Hero.pickVRM(); } }],
  ['Full gear on', function () {
    reset(); demoBag(); S.bag.push('cloak');
    S.equip = { head: 'hood', chest: 'coat', hands: 'gaunt', legs: 'cargo', feet: 'boots', back: 'cloak', main: 'sword', off: 'killer', neck: 'pendant', ring: 'ring' };
    go('inv');
  }],
  ['Open a chest (drops a cloak)', function () { reset(); S.chests.push(Rules.newChest('streak', 'A', 'the 14-day streak', { day: 14, item: 'cloak' })); go('inv'); openChest(0); }],
  // the shop (job 113): the mockup's seven jumps, made-up states only
  ['Shop: gear, E-Rank hunter with 340 Gold', function () { reset(); shopTo('gear'); }],
  ['Shop: S-Rank hunter with 60,000 Gold', function () { reset(); richHunter(); shopTo('gear'); }],
  ['Shop: try on before buying', function () {
    reset(); richHunter();
    // the Monarch's Crown; until it has passed the fit check, the dearest item that has
    var ids = Object.keys(ITEMS).filter(function (id) { return ITEMS[id].src === 'shop' && !owned(id) && fitOk(id); });
    var id = fitOk('mcrown') ? 'mcrown' : ids[ids.length - 1];
    if (id) { tryOn(id); } else { shopTo('gear'); }
  }],
  ['Shop: full Monarch set on (gives a title)', function () {
    reset(); richHunter();
    var ids = idsOf('S', 'shop');
    for (var i = 0; i < ids.length; i++) { S.bag.push(ids[i]); S.equip[ITEMS[ids[i]].slot] = ids[i]; }
    S.title = 'monarch'; S.pets.push('shade'); S.pet = 'shade'; go('inv');
  }],
  ['Shop: pets', function () { reset(); richHunter(); S.pets = ['slime', 'bat', 'owl']; S.pet = 'owl'; shopTo('pets'); }],
  ['Shop: titles', function () { reset(); richHunter(); shopTo('titles'); }],
  ['Shop: chests (buy a Supply Crate)', function () { reset(); shopTo('chests'); }],
  ['Streak and Hard Mode', function () { reset(); go('quests'); openStreak(); }],
  ['Penalty quest', function () { reset(); showPenalty(true); }],
  ['Health not synced', function () { reset(); S.health.synced = false; Q('x-sleep').done = false; go('quests'); }],
  ['Screen Time over limit', function () { reset(); var q = Q('x-social'); q.typed = q.goal + 10; q.failed = true; go('quests'); }],
  ['System reminder', function () { reset(); go('quests'); showLock(); }],
  // asks and quest lines (job 113 tweaks)
  ['Starting quest: First Measure', function () { reset(); S.start.forEach(function (s) { if (s.ask) { s.done = false; } }); Rules.refresh(PLAN, S, S.day); go('quests'); var a = S.start.filter(function (s) { return s.ask; })[0]; if (a) { askOpen('s:' + a.id); } }],
  ['Quest lines', function () { reset(); go('quests'); var v = document.getElementById('sl-view'), w = document.getElementById('ql-win'); if (w) { v.scrollTop = w.offsetTop - 20; } }],
  ['Quest line: choose from the list', function () { reset(); go('quests'); askOpen('l:x-l1:compare'); }],
  ['Quest line: pick a date', function () { reset(); S.lines['x-l1'].done = { scout: Rules.addDays(S.day, -4), compare: Rules.addDays(S.day, -2) }; S.facts.club = 'Parkrun Crew'; go('quests'); askOpen('l:x-l1:join'); }],
  ['Hidden project: type the steps', function () { reset(); go('quests'); hbStart(); S.hb.tpl = 'project'; S.hb.cover = 'Project Atlas'; S.hb.steps = ['Find a teacher', 'Book a first lesson', '']; S.hb.step = 3; drawHb(false); }],
  ['Settings', function () { reset(); go('status'); openSettings(); }]
];
function reset() { clearInterval(timerId); timerId = null; clearInterval(fitId); fitId = null; SH.tab = 'gear'; SH.rank = null; SH.tryOn = null; var keep = { name: S.name, look: S.look, goal: S.goal }; initState(); S.name = keep.name; S.look = keep.look; S.goal = keep.goal; document.getElementById('sl-awk-host').innerHTML = ''; closeOv(); }
function allDone() {
  for (var i = 0; i < S.quests.length; i++) {
    var q = S.quests[i];
    if (q.kind === 'count') { q.val = q.goal; }
    if (q.kind === 'timer') { q.left = 0; q.runAt = null; }
    if (q.kind === 'screen') { q.typed = Math.max(0, q.goal - 10); q.failed = false; }
    if (q.kind === 'health') { S.health[q.src] = Math.max(S.health[q.src] || 0, q.goal); }
    if (q.kind === 'quit' && !q.done) { q.clean += 1; S.clean[q.id] = q.clean; }
    q.done = true;
  }
}
function jumpButtons() {
  var h = '<button class="mk-look" onclick="setLook(\'' + (LOOK === 'ember' ? 'blue' : 'ember') + '\')">' +
    (LOOK === 'ember' ? 'Look: Ember · show the blue one' : 'Look: blue · show the Ember one') + '</button>';
  for (var i = 0; i < JUMPS.length; i++) { h += '<button onclick="jump(' + i + ')">' + JUMPS[i][0] + '</button>'; }
  return h;
}
function jump(i) { JUMPS[i][1](); }
/* demo states for the shop (made up, as the mockup) */
function demoBag() { S.bag = ['shirt', 'cargo', 'runners', 'dagger', 'hood', 'helm', 'plate', 'coat', 'wraps', 'gaunt', 'greaves', 'boots', 'fang', 'sword', 'shield', 'killer', 'tome', 'pendant', 'ring']; }
function richHunter() { S.level = 72; S.exp = 600; S.gold = 60000; S.streak = 40; S.best = 40; demoBag(); S.titles = ['new', 'early', 'clear']; }
function openDemo() {
  showOv('<div class="sl-dim" onclick="closeOv()"></div><div class="sl-sheet mk-demo-sheet"><div class="sl-sheet-h"><h3>MOCKUP DEMO</h3><button class="sl-x" onclick="closeOv()" aria-label="Close">&times;</button></div>' +
    '<p class="sl-sys" style="text-align:left;font-size:12.5px">Not part of the app. Jump to a screen or state. Example quests are made up; the timer runs 30 times faster.</p>' +
    '<div class="mk-jumps">' + jumpButtons() + '</div></div>');
}

/* ================= start ================= */
function settle() {
  S.tab = S.tab || 'status'; S.pending = {}; S.eqSlot = null; S.eqItem = null; S.pinOpen = false; S.hb = null;
  S.custom = S.custom || []; S.clean = S.clean || {}; S.log = S.log || {}; S.opened = S.opened || [];
  S.todos = S.todos || []; S.tdN = S.tdN || 1; S.td = null;
  S.proof = S.proof || { start: {}, push: null, days: {} }; S.proof.days = S.proof.days || {};
  S.remind = S.remind || { dq: true, dqAt: '07:00', eve: true, eveAt: '20:00', routines: true };
  Rules.upgrade(S);   // a save from before the shop: the Iron Dagger, the first title, pets and Shop chests
  SH.tryOn = null;
}
/* a new day since the app was last open (or while it is open): close the old day, make today */
function newDay(first) {
  if (!S || !S.day) { return; }
  var ev = Rules.rollover(PLAN, S, Rules.dayKey());
  if (ev.missed === 0 && !ev.penaltyFailed) { return; }
  render();
  if (ev.penalty) { showPenalty(false); }
  else if (ev.streakLost) { toast('STREAK LOST · START AGAIN TODAY'); }
}
function openTab() {
  var t = new URLSearchParams(location.search).get('tab');
  if (t && ['status', 'quests', 'inv', 'shop'].indexOf(t) >= 0 && S) { go(t); }
}
/* the start-up rollover's news of this phone's own copy, shown once the first sync did not bring a newer game (or after 6 s) */
var startEv = null;
function showStartEv() {
  var ev = startEv; startEv = null;
  if (!ev || !S || !S.day) { return; }
  if (ev.penalty && S.penalty && !S.penDone) { showPenalty(false); } else if (ev.streakLost) { toast('STREAK LOST · START AGAIN TODAY'); }
}
function sinceText(iso) {
  var d = Rules.dayKey(new Date(iso));
  if (d === Rules.dayKey()) { return Rules.timeKey(new Date(iso)); }
  var p = d.split('-'); return (+p[2]) + ' ' + ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][+p[1] - 1];
}
function startApp() {
  if (DEMO) {
    document.body.classList.add('is-demo');
    if (!window.LRPG_FAST) { window.LRPG_FAST = 30; }
    initState(); render();
  } else {
    S = Store.load();
    if (S && S.day) {
      settle();
      startEv = Rules.rollover(PLAN, S, Rules.dayKey());
      Rules.refresh(PLAN, S, S.day);
      render(); ensureTick(); openTab();
      // signed in with signal: the online store may hold a newer game (another device, a copy in Safari). Its news counts,
      // not this copy's, so this copy's "streak lost" or penalty waits for the first sync (System Audit, 23 Dec)
      if (Store.status().signedIn && navigator.onLine !== false) { setTimeout(showStartEv, 6000); } else { showStartEv(); }
    } else {
      S = null;
      startAwk();
    }
  }
  // every second: the reset clock, the 21:00 penalty deadline, and midnight
  setInterval(function () {
    var el = document.getElementById('sl-reset'); if (el) { el.textContent = toMidnight(); }
    if (!S || !S.day || DEMO) { return; }
    if (S.day !== Rules.dayKey()) { newDay(false); return; }
    if (Rules.penaltyLate(S, Date.now())) { render(); toast('PENALTY NOT DONE · STREAK BACK TO 0'); }
  }, 1000);
  if (DEMO) { return; }
  Store.on(function (type, data) {
    if (type === 'plan') {
      PLAN = data; RANK_FROM = Rules.ranks(PLAN);
      if (S && S.day) { Rules.refresh(PLAN, S, S.day); render(); }
    }
    if (type === 'state' && data && data.day) {
      // the online store had a game this phone had not seen (another device, Safari, a new install): it replaces this copy
      var tab = S ? S.tab : 'status';
      startEv = null;
      S = data; settle(); S.tab = tab;
      if (awk && !awk.edit) { awk = null; drawAwk(); }
      if (document.querySelector('#sl-ov .is-red')) { closeOv(); }   // a penalty shown from the old copy
      newDay(false); Rules.refresh(PLAN, S, S.day); render(); ensureTick();
      var ll = Store.lastLoad();
      toast(ll && ll.dropped ? 'NEWER GAME LOADED · CHANGES MADE ONLY ON THIS PHONE' + (ll.since ? ' SINCE ' + sinceText(ll.since) : '') + ' WERE DROPPED' : 'GAME LOADED FROM THE ONLINE STORE');
    }
    if (type === 'sync' && startEv) { showStartEv(); }
    if (type === 'health') { applyHealth(data); }
    if (type === 'auth' || type === 'sync') {
      // redraw for the banner, but never while something is being typed
      var ae = document.activeElement;
      if (S && S.day && !(ae && /INPUT|TEXTAREA/.test(ae.tagName))) { render(); }
    }
    if (type === 'toast') { toast(esc(data)); }
    if (type === 'error') { toast(esc(String(data).toUpperCase().slice(0, 60))); }
  });
  if (navigator.serviceWorker) {
    navigator.serviceWorker.addEventListener('message', function (e) {
      if (e.data && e.data.tab && S) { go(e.data.tab); }
      if (e.data && e.data.resub) { Store.resendPush(true); }   // the push subscription changed: send the new one
    });
  }
  Store.fromUrl().then(function () { return Store.sync(); });
}
startApp();
