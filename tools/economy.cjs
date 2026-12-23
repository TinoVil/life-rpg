// Life RPG economy check: how much gold a hunter really earns per rank, from a plan, with the game rules.
// Run: node tools/economy.cjs [plan.json] [days]   (no plan: the example plan). Prints only numbers, no quest names.
// Each simulated day: every quest is done with chance p (MIN quests a little more often), routines too,
// the full clear (+50) when all quests are done, chests opened at once (gold only). Three hunters: p = 1, 0.85, 0.7.
const fs = require('fs'), path = require('path');
const Rules = require('../js/rules.js');
const win = {};
new Function('window', fs.readFileSync(path.join(__dirname, '..', 'js', 'plan-example.js'), 'utf8'))(win);
const plan = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2], 'utf8')) : win.EXAMPLE_PLAN;
const DAYS = +(process.argv[3] || 500);
const RANKS = Rules.RANKS;

function rng(seed) { let s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

function run(p, seed) {
  const rnd = rng(seed);
  const day0 = '2027-01-04';
  const S = Rules.newHunter(plan, { name: 'SIM', look: 0, goal: 'STR' }, day0);
  const out = { p, rankDay: { E: 1 }, goldIn: {}, src: { quests: 0, clear: 0, routines: 0, once: 0, chests: 0 }, total: 0 };
  RANKS.forEach(r => { out.goldIn[r] = 0; });
  function gainT(exp, stat, d) {
    Rules.gain(plan, S, exp, stat);
    const ri = RANKS.indexOf(Rules.rankOf(S.level, plan));
    for (let i = 0; i <= ri; i++) { if (out.rankDay[RANKS[i]] == null) { out.rankDay[RANKS[i]] = d; } }
  }
  function earn(g, src) { S.gold += g; out.src[src] += g; out.total += g; out.goldIn[Rules.rankOf(S.level, plan)] += g; }
  function openChests() {
    while (S.chests.length) {
      const c = S.chests.shift();
      let g = Rules.rollChest(c.tier, {}, null, [], rnd).gold;
      if (c.streak) { g = Math.round(g * 1.5); }   // the shop design: a streak chest has 1.5 times a rank chest's gold
      earn(g, 'chests');
    }
  }
  // starting quests and quest-line steps: once, in the first two weeks (small)
  let once = 0;
  (plan.start || []).forEach(s => { once += s.gold || 0; gainT(s.exp || 30, null, 1); });
  (plan.lines || []).forEach(l => (l.steps || []).forEach(st => { once += st.gold || 0; gainT(st.exp || 15, l.stat, 1); }));
  earn(once, 'once');
  S.chests.push({ tier: 'E-Rank', from: 'start' });
  let day = day0;
  for (let d = 1; d <= DAYS; d++) {
    if (d > 1) { day = Rules.addDays(day, 1); Rules.rollover(plan, S, day); }
    let all = true;
    S.quests.forEach(q => {
      if (rnd() < (q.min ? Math.min(1, p + 0.1) : p)) {
        q.done = true; earn(q.gold, 'quests'); gainT(q.exp, q.stat, d);
      } else { all = false; }
    });
    const k = Rules.keepMin(S);
    if (k && k.mile) { S.chests.push({ tier: Rules.rankOf(S.level, plan) + '-Rank', from: 'streak', streak: true }); }
    if (all && S.quests.length) { S.claimed = true; earn(50, 'clear'); }
    (S.routines || []).forEach(r => { if (r.due && rnd() < p) { r.done = true; earn(2, 'routines'); gainT(5, r.stat, d); } });
    openChests();
  }
  out.level = S.level;
  return out;
}

const SET = { E: 620, D: 1540, C: 3570, B: 7120, A: 14200, S: 30600 };   // the six shop sets, from the shop design
const results = [run(1, 7), run(0.85, 11), run(0.7, 13)];
console.log((process.argv[2] ? 'real plan' : 'example plan') + ', ' + DAYS + ' days');
results.forEach(o => {
  console.log('\np = ' + o.p + ': level ' + o.level + ' after ' + DAYS + ' days, ' + o.total + ' gold (' +
    Object.keys(o.src).map(k => k + ' ' + o.src[k]).join(', ') + ')');
  RANKS.forEach((r, i) => {
    const from = o.rankDay[r], next = RANKS[i + 1], to = next && o.rankDay[next] ? o.rankDay[next] : (from != null ? DAYS + 1 : null);
    if (from == null) { console.log('  ' + r + ': not reached'); return; }
    const days = to - from, perDay = days > 0 ? Math.round(o.goldIn[r] / days) : 0;
    console.log('  ' + r + ': from day ' + from + (next && o.rankDay[next] ? ' to ' + o.rankDay[next] : ' (still)') + ', ' + o.goldIn[r] + ' gold in the rank = ' + perDay +
      ' a day; the ' + r + ' set (' + SET[r] + ') is ' + (perDay ? (SET[r] / perDay).toFixed(1) : '-') + ' days of income');
  });
});
