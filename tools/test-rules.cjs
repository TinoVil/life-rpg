// Tests for js/rules.js (no screen). Run: node tools/test-rules.cjs [path to a plan.json]
'use strict';
const path = require('path');
const fs = require('fs');
const R = require(path.join(__dirname, '..', 'js', 'rules.js'));

// the example plan is a browser file: read it into a fake window
const win = {};
new Function('window', fs.readFileSync(path.join(__dirname, '..', 'js', 'plan-example.js'), 'utf8'))(win);
const EX = win.EXAMPLE_PLAN;
const realPath = process.argv[2];
const REAL = realPath && fs.existsSync(realPath) ? JSON.parse(fs.readFileSync(realPath, 'utf8')) : null;

let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) { pass++; } else { fail++; console.log('FAIL', msg); } }
function eq(a, b, msg) { ok(JSON.stringify(a) === JSON.stringify(b), msg + ' (got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b) + ')'); }

// ---- days in SA time
eq(R.dayKey(Date.UTC(2026, 11, 23, 21, 59)), '2026-12-23', '21:59 UTC is still 23:59 SA');
eq(R.dayKey(Date.UTC(2026, 11, 23, 22, 0)), '2026-12-24', '22:00 UTC is 00:00 SA the next day');
eq(R.timeKey(Date.UTC(2026, 11, 23, 5, 7)), '07:07', 'SA time');
eq(R.addDays('2026-12-31', 1), '2027-01-01', 'add a day over the year end');
eq(R.daysBetween('2026-12-23', '2026-12-26'), 3, 'days between');
eq(R.weekday('2026-12-28'), 1, '28 Dec 2026 is a Monday');
eq(R.toMidnight(Date.UTC(2026, 11, 23, 21, 59, 0)), 60, 'one minute to midnight');

// ---- levels and ranks
eq(R.need(1, EX), 75, 'EXP for level 1');
eq(R.need(4, EX), 150, 'EXP for level 4');
eq([1, 9, 10, 19, 20, 35, 50, 70, 99].map(l => R.rankOf(l, EX)).join(''), 'EEDDCBASS', 'ranks by level');
eq(R.goalFor({ goal: { E: 5, C: 9 } }, 'D'), 5, 'goal falls back to the lower rank');
eq(R.goalFor({ goal: { C: 9 } }, 'E'), 9, 'goal falls back upward when no lower rank has one');

// ---- due days
ok(R.isDue({ days: [1, 4] }, '2026-12-28', 'E'), 'Monday quest due on Monday');
ok(!R.isDue({ days: [1, 4] }, '2026-12-29', 'E'), 'Monday quest not due on Tuesday');
ok(!R.isDue({ fromRank: 'C' }, '2026-12-28', 'D'), 'from rank C not due at D');
ok(R.isDue({ fromRank: 'C' }, '2026-12-28', 'B'), 'from rank C due at B');
ok(!R.isDue({ toRank: 'D' }, '2026-12-28', 'C'), 'until rank D not due at C');
eq(R.daysText([4, 1]), 'Mon, Thu', 'days text');
eq(R.daysText([1]), 'Mondays', 'one day text');

// ---- a new hunter
const T0 = '2026-12-23';
let S = R.newHunter(EX, { name: 'TEST', goal: 'STR', hard: true, steps: 5000 }, T0);
eq(S.stats.STR.v, 13, 'main goal +3');
eq(S.quests.length, EX.quests.length, 'every example quest due on day 1');
eq(S.level, 1, 'level 1');
eq(S.proof.start.steps, 5000, 'start steps kept');
ok(S.routines.length === 2 && S.routines[0].hidden, 'routines are made, hidden');

// ---- the minimum quest and the streak
function clearMin(S) { S.quests.forEach(q => { if (q.min) { q.done = true; } }); return R.keepMin(S); }
let k = clearMin(S);
ok(k && S.streak === 1 && S.minKept, 'minimum cleared: streak 1');
ok(R.keepMin(S) === null, 'keepMin only once a day');

// next day, kept: no penalty
let ev = R.rollover(EX, S, R.addDays(T0, 1));
eq([ev.missed, ev.penalty, ev.streakLost], [0, false, false], 'kept day: nothing missed');
eq(S.day, R.addDays(T0, 1), 'new day');
ok(S.quests.every(q => !q.done), 'quests reset');
ok(S.log[T0].min === true, 'yesterday logged as kept');
S.streak = 2; // day 1 (T0+1) is left not cleared

// Hard Mode: a missed day gives a penalty quest, streak kept for now
ev = R.rollover(EX, S, R.addDays(T0, 2)); // day 2 not cleared
ok(ev.missed === 1 && ev.penalty && !ev.streakLost, 'missed one day in Hard Mode: penalty, streak kept for now');
eq(S.streak, 2, 'streak still 2 until 21:00');
ok(S.pen && S.pen.goals.length === EX.penalty.goals.length, 'penalty quest made from the plan');
eq(S.penFor, R.addDays(T0, 2), 'penalty is for today');
// 20:59 SA on that day: not late; 21:00: late, streak 0
const pday = R.addDays(T0, 2).split('-').map(Number);
const at = (h, m) => Date.UTC(pday[0], pday[1] - 1, pday[2], h - 2, m);
ok(!R.penaltyLate(S, at(20, 59)), 'not late at 20:59');
ok(R.penaltyLate(S, at(21, 0)), 'late at 21:00');
eq(S.streak, 0, 'late penalty: streak 0');
ok(!R.penaltyLate(S, at(21, 5)), 'late only counted once');

// a penalty done in time keeps the streak
S.streak = 5; S.penLate = false; S.penDone = true;
ev = R.rollover(EX, S, R.addDays(T0, 3));
ok(!ev.penaltyFailed, 'penalty done: not failed');
ok(ev.penalty, 'but day 3 was missed too: a new penalty');
eq(S.streak, 5, 'streak kept with the penalty done');
ok(!S.penLate, 'penLate reset on a new day');

// a penalty not done by the next day: failed
ev = R.rollover(EX, S, R.addDays(T0, 4));
ok(ev.penaltyFailed && ev.streakLost && S.streak === 0, 'penalty never done: streak 0');

// whole days not opened in Hard Mode: streak 0 at once, plus a penalty
S.streak = 4; S.penalty = false; clearMin(S);
ev = R.rollover(EX, S, R.addDays(T0, 8));
ok(ev.missed === 3 && ev.penalty && ev.streakLost && S.streak === 0, 'three days not opened: streak 0 and a penalty (got ' + JSON.stringify(ev) + ')');
ok(S.log[R.addDays(T0, 6)] && S.log[R.addDays(T0, 6)].min === false, 'skipped days logged as missed');

// Normal mode: a missed day only ends the streak, no penalty
S = R.newHunter(EX, { name: 'N', goal: 'INT', hard: false }, T0);
clearMin(S);
R.rollover(EX, S, R.addDays(T0, 1));
ev = R.rollover(EX, S, R.addDays(T0, 2));
ok(!ev.penalty && ev.streakLost && S.streak === 0 && !S.pen, 'Normal mode: streak 0, no penalty');

// rollover on the same day changes nothing
const before = JSON.stringify(S);
R.rollover(EX, S, S.day);
eq(JSON.stringify(S), before, 'same day: no change');

// streak milestone
S = R.newHunter(EX, { name: 'M', goal: 'STR', hard: true }, T0);
S.streak = 6; k = clearMin(S);
ok(k.mile && S.streak === 7 && S.best === 7, '7-day milestone');

// ---- EXP, level-ups, chests, stat points
S = R.newHunter(EX, { name: 'X', goal: 'STR' }, T0);
let g = R.gain(EX, S, 75, 'STR');
ok(g.to === 2 && S.exp === 0 && S.points === 3 && S.chests.length === 1, 'level up: 3 points and a chest');
eq(S.stats.STR.v, 14, '75 EXP on STR gives +1 STR (13 + 1)');
S.level = 9; S.exp = R.need(9, EX) - 1;
g = R.gain(EX, S, 1, null);
ok(g.oldRank === 'E' && g.rank === 'D', 'rank up E to D at level 10');
eq(S.chests[S.chests.length - 1].tier, 'D-Rank', 'chest of the new rank');
g = R.gain(EX, S, 1000, null);
ok(g.to > 11, 'a big gain makes several levels');

// refresh at a new rank keeps today's progress and raises the goals
S = R.newHunter(EX, { name: 'Y', goal: 'STR' }, T0);
const push = S.quests.find(q => q.id === 'x-push'); push.val = 15;
S.level = 10; R.refresh(EX, S, T0);
const push2 = S.quests.find(q => q.id === 'x-push');
ok(push2.goal === 30 && push2.val === 15, 'rank D: goal 30, progress 15 kept');

// ---- chests
const ITEMS = { shirt: { r: 'E' }, hood: { r: 'E' }, helm: { r: 'C' }, cloak: { r: 'A' } };
let seq = [0.5, 0.1, 0.0]; const rnd = () => seq.shift();
let c = R.rollChest('E-Rank', ITEMS, { hood: true, helm: true, cloak: true }, [], rnd);
ok(c.gold === 75 && c.item === 'hood', 'E chest: gold and the only E item (got ' + JSON.stringify(c) + ')');
seq = [0.5, 0.9]; c = R.rollChest('E-Rank', ITEMS, null, [], rnd);
ok(c.item === null, 'no item at 60%+');
seq = [0, 0, 0]; c = R.rollChest('S-Rank', ITEMS, { helm: true }, [], rnd);
ok(c.item === 'helm', 'only fit-passed items drop');
seq = [0, 0, 0]; c = R.rollChest('S-Rank', ITEMS, { helm: true }, ['helm'], rnd);
ok(c.item === null, 'items already owned do not drop');
for (let i = 0; i < 500; i++) { const r2 = R.rollChest('A-Rank', ITEMS, null, []); if (r2.item) { ok(r2.item !== 'shirt', 'starters never drop'); } }

// ---- proof
eq(R.avg7({ '2026-12-23': { steps: 100 }, '2026-12-22': { steps: 300 }, '2026-12-10': { steps: 9999 } }, 'steps', '2026-12-23'), 200, '7-day average');

// ---- to-dos
eq(R.todoState({ day: '2026-12-25', done: false }, '2026-12-23'), 'upcoming', 'to-do before its day: upcoming');
eq(R.todoState({ day: '2026-12-23', done: false }, '2026-12-23'), 'today', 'to-do on its day: today');
eq(R.todoState({ day: '2026-12-20', done: false }, '2026-12-23'), 'late', 'to-do after its day: late');
eq(R.todoState({ day: '2026-12-20', done: true }, '2026-12-23'), 'done', 'done to-do');
S = R.newHunter(EX, { name: 'TD', goal: 'INT', hard: true }, T0);
ok(Array.isArray(S.todos) && S.tdN === 1, 'a new hunter has an empty to-do list');
S.todos = [
  { id: 't1', day: T0, done: true, doneDay: T0 },                // done today: gone tomorrow
  { id: 't2', day: R.addDays(T0, -3), done: false },             // late: stays
  { id: 't3', day: R.addDays(T0, 1), done: false },              // tomorrow: stays, becomes today
  { id: 't4', day: R.addDays(T0, -2), done: true, doneDay: R.addDays(T0, 1) } // done tomorrow (clock): stays one more day
];
clearMin(S); const stk = S.streak;
ev = R.rollover(EX, S, R.addDays(T0, 1));
eq(S.todos.map(t => t.id).join(','), 't2,t3,t4', 'new day: done to-dos of past days go, open ones stay');
eq(R.todoState(S.todos[1], S.day), 'today', 'tomorrow\'s to-do is today\'s side quest');
ok(!ev.penalty && S.streak === stk, 'a late to-do costs nothing: no penalty, streak kept');
ok(R.minState(S)[1] > 0 && S.quests.every(q => !/^t\d/.test(q.id)), 'to-dos are not quests (not in the minimum or the full clear)');

// ---- the real plan (when given): every quest has a goal at every rank, ids unique, no names on routines
if (REAL) {
  const ids = new Set();
  REAL.quests.forEach(q => {
    ok(!ids.has(q.id), 'unique id ' + q.id); ids.add(q.id);
    ok(['tap', 'count', 'timer', 'health', 'screen', 'quit'].includes(q.kind), 'known kind ' + q.id);
    if (['count', 'timer', 'health', 'screen'].includes(q.kind)) {
      R.RANKS.forEach(r => ok(R.goalFor(q, r) != null, q.id + ' has a goal at ' + r));
    }
  });
  (REAL.routines || []).forEach(r => ok(!r.name && r.cover, 'routine ' + r.id + ' has a cover name only'));
  ok(REAL.penalty && REAL.penalty.goals.length > 0, 'penalty goals');
  // a full week at every rank makes quests every day
  R.RANKS.forEach(rank => {
    for (let i = 0; i < 7; i++) {
      const d = R.addDays('2026-12-28', i);
      const Sx = { level: R.ranks(REAL)[rank], custom: [] };
      ok(R.todayQuests(REAL, Sx, d).length > 0, 'quests on ' + d + ' at ' + rank);
      ok(R.todayQuests(REAL, Sx, d).some(q => q.min), 'a minimum quest on ' + d + ' at ' + rank);
    }
  });
  const H = R.newHunter(REAL, { name: 'T', goal: 'SEN', hard: true }, '2026-12-24');
  console.log('real plan, day 1 (' + H.quests.length + ' quests): ' + H.quests.map(q => q.id + (q.min ? '*' : '')).join(', '));
}

console.log((fail ? 'FAILED ' : 'ALL PASSED ') + pass + ' passed, ' + fail + ' failed' + (REAL ? ' (with the real plan)' : ''));
process.exit(fail ? 1 : 0);
