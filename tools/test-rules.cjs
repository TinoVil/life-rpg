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
eq(S.quests.length, EX.quests.filter(q => !q.after && !q.from && !q.every).length, 'every example quest that waits for nothing is due on day 1');
ok(!S.quests.some(q => { const d = EX.quests.find(x => x.id === q.def); return d && (d.after || d.every || d.from); }), 'quests that build on others are not due on day 1');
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

// ---- answers, quest lines, and quests that build on others (job 113 tweaks, 23 Dec)
// a date in a definition can be an answer: '@key'
eq(R.dateOf('@stopDay', { facts: { stopDay: '2027-01-04' } }), '2027-01-04', 'an answered date');
eq(R.dateOf('@stopDay', { facts: {} }), null, 'a date not answered yet: null');
eq(R.dateOf('@club', { facts: { club: 'Parkrun Crew' } }), null, 'an answer that is not a date: null');
eq(R.dateOf('2027-01-04', {}), '2027-01-04', 'a plain date');
ok(!R.isDue({ from: '@stopDay' }, '2027-03-01', 'E', { facts: {} }), 'from a date not answered: not due');
ok(!R.isDue({ from: '@stopDay' }, '2027-01-03', 'E', { facts: { stopDay: '2027-01-04' } }), 'before the answered date: not due');
ok(R.isDue({ from: '@stopDay' }, '2027-01-04', 'E', { facts: { stopDay: '2027-01-04' } }), 'from the answered date: due');
ok(!R.isDue({ until: '@endDay' }, '2027-01-04', 'E', { facts: {} }), 'until a date not answered: not due');
ok(R.isDue({ until: '@endDay' }, '2027-01-04', 'E', { facts: { endDay: '2027-01-04' } }) && !R.isDue({ until: '@endDay' }, '2027-01-05', 'E', { facts: { endDay: '2027-01-04' } }), 'until the answered date');
// a quest whose name and date come from answers is made with them
let Sq = R.newHunter(EX, { name: 'Q', goal: 'VIT' }, T0);
ok(!Sq.quests.some(q => q.id === 'x-sweets'), 'a quest from an answered date: not there before the answer');
Sq.facts.resetDay = R.addDays(T0, 3);
R.refresh(EX, Sq, R.addDays(T0, 3));
ok(Sq.quests.some(q => q.id === 'x-sweets'), 'and there from that date');
// after a starting quest, and every 14 days
const AGAIN = EX.quests.find(q => q.id === 'x-again');
let Sa = R.newHunter(EX, { name: 'A', goal: 'STR' }, T0);
ok(!R.isDue(AGAIN, R.addDays(T0, 60), 'E', Sa, EX), 'after a starting quest that is not done: never due');
const m4 = Sa.start.find(s => s.id === 'x-s4'); m4.done = true; m4.doneDay = T0;
R.refresh(EX, Sa, T0);
eq(Sa.start.find(s => s.id === 'x-s4').doneDay, T0, 'a refresh keeps the day a starting quest was done');
ok(!R.isDue(AGAIN, T0, 'E', Sa, EX) && !R.isDue(AGAIN, R.addDays(T0, 13), 'E', Sa, EX), 'every 14 after the First Measure: not before 14 days');
ok(R.isDue(AGAIN, R.addDays(T0, 14), 'E', Sa, EX), 'due 14 days after the First Measure');
Sa.last['x-again'] = R.addDays(T0, 16);
ok(!R.isDue(AGAIN, R.addDays(T0, 29), 'E', Sa, EX) && R.isDue(AGAIN, R.addDays(T0, 30), 'E', Sa, EX), 'then 14 days after it was last done');
ok(R.isDue({ id: 'z', after: 'x-s4' }, R.addDays(T0, 1), 'E', Sa, EX) && !R.isDue({ id: 'z', after: 'x-s4' }, T0, 'E', Sa, EX), 'after: from the day after');
// rollover writes the day each quest was last done
let Sl = R.newHunter(EX, { name: 'L', goal: 'STR' }, T0);
Sl.quests.find(q => q.id === 'x-read').done = true;
R.rollover(EX, Sl, R.addDays(T0, 1));
ok(Sl.last['x-read'] === T0 && !Sl.last['x-push'], 'rollover: the day each done quest was last done');
// the day counts: every MIN goal; on a day without MIN goals, one cleared quest (System Audit #5)
ok(!R.dayKept({ quests: [{ min: true, done: true }, { min: true, done: false }, { done: true }] }), 'one MIN goal open: the day does not count');
ok(R.dayKept({ quests: [{ min: true, done: true }, { done: false }] }), 'every MIN goal cleared: the day counts');
ok(R.dayKept({ quests: [{ done: true }, { done: false }] }) && !R.dayKept({ quests: [{ done: false }] }) && !R.dayKept({ quests: [] }), 'no MIN goals: one cleared quest counts, none does not');

// quest lines: a step opens its gap after the step before was done, and not before an answered date
const CLUB = EX.lines.find(L => L.id === 'x-l1'), KITCHEN = EX.lines.find(L => L.id === 'x-l2');
let Sx = R.newHunter(EX, { name: 'X', goal: 'AGI' }, T0);
let r = R.lineState(CLUB, Sx, T0);
ok(r.cur === 0 && r.open && !r.isNew && r.n === 0 && r.total === 4, 'a new line: step 1 open (not NEW)');
ok(!Sx.quests.some(q => q.id === 'x-l1'), 'a quest line is not a daily quest');
Sx.facts.clubs = ['Club A', 'Club B'];
let d = R.doStep(EX, Sx, 'x-l1', T0);
ok(d && d.exp === 10 && d.gold === 5 && d.stat === 'AGI' && !d.complete && Sx.lines['x-l1'].done.scout === T0, 'step 1 done: its reward, marked with the day');
r = R.lineState(CLUB, Sx, T0);
ok(r.cur === 1 && !r.open && r.opens === R.addDays(T0, 2) && r.wait === 2, 'step 2 waits 2 days');
ok(R.doStep(EX, Sx, 'x-l1', R.addDays(T0, 1)) === null, 'a step that is not open cannot be done');
r = R.lineState(CLUB, Sx, R.addDays(T0, 2));
ok(r.open && r.isNew, 'step 2 opens on its day, NEW that day');
ok(R.lineState(CLUB, Sx, R.addDays(T0, 3)).open && !R.lineState(CLUB, Sx, R.addDays(T0, 3)).isNew, 'a step stays open after its day, no longer NEW');
let nx = R.lineNext(CLUB, Sx, R.lineState(CLUB, Sx, T0), T0, 2);
ok(nx.length === 2 && nx[0].i === 2 && nx[0].opens === R.addDays(T0, 4) && nx[1].opens === null, 'Next: step 3 two days after step 2, step 4 waits for its date');
// done 3 days late: the next gap counts from the day it was done
Sx.facts.club = 'Club B';
R.doStep(EX, Sx, 'x-l1', R.addDays(T0, 5));
eq(R.lineState(CLUB, Sx, R.addDays(T0, 5)).opens, R.addDays(T0, 7), 'a late step: the next one opens its gap after the day it was done');
Sx.facts.clubStart = R.addDays(T0, 12);
R.doStep(EX, Sx, 'x-l1', R.addDays(T0, 7));
r = R.lineState(CLUB, Sx, R.addDays(T0, 7));
ok(r.cur === 3 && r.opens === R.addDays(T0, 12) && r.wait === 5, 'a step on an answered date: opens that day (gap 0)');
eq(R.doneDayOf('x-l1', EX, Sx), null, 'a line not finished: no done day');
const chests0 = Sx.chests.length;
d = R.doStep(EX, Sx, 'x-l1', R.addDays(T0, 12));
ok(d.complete && Sx.chests.length === chests0 + 1 && Sx.chests[chests0].tier === 'E-Rank' && Sx.chests[chests0].from === 'the quest line Join a running club', 'the last step: line complete, a chest of the current rank');
r = R.lineState(CLUB, Sx, R.addDays(T0, 12));
ok(r.complete && r.doneDay === R.addDays(T0, 12) && r.n === 4, 'a finished line keeps the day it was finished');
ok(R.doStep(EX, Sx, 'x-l1', R.addDays(T0, 13)) === null, 'a finished line gives nothing more');
eq(R.doneDayOf('x-l1', EX, Sx), R.addDays(T0, 12), 'the day a line was finished');
// a quest "after" a line: from the next of its weekdays after that day
const CLUBQ = EX.quests.find(q => q.id === 'x-club');
const afterDays = []; for (let i = 0; i <= 20; i++) { if (R.isDue(CLUBQ, R.addDays(T0, i), 'E', Sx, EX)) { afterDays.push(i); } }
ok(afterDays.length > 0 && afterDays[0] > 12 && afterDays.every(i => [2, 6].indexOf(R.weekday(R.addDays(T0, i))) >= 0), 'a quest after a line: only after it was finished, on its weekdays (got days ' + afterDays.join(',') + ')');
// a step the day before an answered date (offset -1), and waiting for an answer
let Sk = R.newHunter(EX, { name: 'K', goal: 'VIT' }, T0);
Sk.facts.resetDay = R.addDays(T0, 5);
R.doStep(EX, Sk, 'x-l2', T0);
R.doStep(EX, Sk, 'x-l2', R.addDays(T0, 1));
eq(R.lineState(KITCHEN, Sk, R.addDays(T0, 1)).opens, R.addDays(T0, 4), 'offset -1: the day before the answered date');
delete Sk.facts.resetDay;
r = R.lineState(KITCHEN, Sk, R.addDays(T0, 1));
ok(r.opens === null && !r.open && r.wait === null, 'a step on a date not answered: it waits for the answer');
Sk.facts.resetDay = R.addDays(T0, 2);
eq(R.lineState(KITCHEN, Sk, R.addDays(T0, 1)).opens, R.addDays(T0, 1), 'an early date: never before the step\'s own gap');

// a hidden project made on the phone: only the number of steps and the gap are in the game; no names at all
let Sp = R.newHunter(EX, { name: 'P', goal: 'INT' }, T0);
Sp.custom.push({ id: 'h7', hidden: true, cover: 'Project Test', tpl: 'project', kind: 'line', stat: 'INT', steps: 3, gap: 1, exp: 15, gold: 5, created: T0 });
R.refresh(EX, Sp, T0);
const PL = R.lineById(EX, Sp, 'h7');
ok(PL && PL.hidden && PL.project && PL.steps.length === 3 && PL.steps.every(s => s.name === '') && PL.cover === 'Project Test', 'a project is a line with 3 nameless steps');
ok(PL.steps[0].gap === 0 && PL.steps[1].gap === 1 && PL.steps[2].gap === 1, 'its gap between steps');
ok(!Sp.quests.some(q => q.id === 'h7'), 'a project is not a daily quest');
ok(R.linesOf(EX, Sp).length === EX.lines.length + 1, 'its line comes after the plan\'s lines');
R.doStep(EX, Sp, 'h7', T0); R.doStep(EX, Sp, 'h7', R.addDays(T0, 1));
d = R.doStep(EX, Sp, 'h7', R.addDays(T0, 2));
ok(d.complete && Sp.chests[Sp.chests.length - 1].from === 'the quest line Project Test', 'a project done: a chest, named by its cover');
ok(JSON.stringify(Sp).indexOf('"name":"Project') < 0, 'a project has no name in the game');
eq(R.lineById(EX, Sp, 'h7').steps.length, 3, 'projects cap at 8 steps and keep their count');
eq(R.linesOf(EX, { custom: [{ id: 'h9', kind: 'line', steps: 20 }] }).pop().steps.length, 8, 'at most 8 steps');

// an old save (from before answers and lines): it loads, rolls over and gets the new parts
let So = R.newHunter(EX, { name: 'O', goal: 'STR' }, T0);
delete So.facts; delete So.lines; delete So.last;
So.start.forEach(s => { s.done = true; delete s.doneDay; });
R.rollover(EX, So, R.addDays(T0, 20));
ok(So.facts && So.lines && So.last && So.day === R.addDays(T0, 20), 'an old save: facts, lines and last are added');
ok(So.quests.some(q => q.id === 'x-again'), 'an old save: a starting quest done without a day counts from the first day');
ok(R.lineState(CLUB, So, So.day).open, 'an old save: its quest lines start at step 1');

// a plan check before it goes into the database (tools/seed-plan.cjs)
const SEED = require(path.join(__dirname, 'seed-plan.cjs'));
eq(SEED.check(EX), [], 'the example plan passes the check');
const BAD = JSON.parse(JSON.stringify(EX));
BAD.lines[0].steps[1].ask.from = 'nope';
BAD.lines[1].steps[2].on = 'never';
BAD.quests.find(q => q.id === 'x-club').after = 'zz';
BAD.quests.find(q => q.id === 'x-again').every = 0;
BAD.quests.find(q => q.id === 'x-sweets').from = '@nothing';
BAD.quests.find(q => q.id === 'x-push').ask = { type: 'text', key: 'a' };
BAD.quests.push({ id: 'x-hid', hidden: true, cover: 'C', name: 'Real name', kind: 'tap', stat: 'SEN', slot: 'pm' });
BAD.quests.push({ id: 'x-brace', name: 'Meet {nobody}', kind: 'tap', stat: 'SEN', slot: 'pm' });
const be = SEED.check(BAD);
['pick from "nope"', 'on "never"', 'after "zz"', 'every is whole days', 'from "@nothing"', 'only a tap quest can ask', 'cover name only', '{nobody}'].forEach(w => ok(be.some(e => e.indexOf(w) >= 0), 'the check finds: ' + w + ' (got ' + JSON.stringify(be) + ')'));

/* a plan over 30 days, as a player would play it: every answer given, every step done on the day it opens, every quest
   done. Generic (no quest names here: this file is public), so it runs on the example plan and on the real one. */
function answer(S, a, day) {
  if (a.type === 'date') { S.facts[a.key] = R.addDays(day, Math.min(Math.max(7, a.min || 0), a.max == null ? 7 : a.max)); }
  if (a.type === 'text') { S.facts[a.key] = 'Answer'; }
  if (a.type === 'list') { S.facts[a.key] = ['Option A', 'Option B']; }
  if (a.type === 'pick') { S.facts[a.key] = (S.facts[a.from] || ['Other'])[0]; }
  if (a.type === 'number') { a.fields.forEach(f => { S.facts[f.key] = 10; }); }
}
function play(plan, D0, n) {
  const H = R.newHunter(plan, { name: 'SIM', goal: 'STR', hard: true }, D0);
  const due = {}, lineDone = {}, answeredOn = {};
  let lineChests = 0;
  for (let i = 0; i < n; i++) {
    const day = R.addDays(D0, i);
    if (i > 0) { const ev = R.rollover(plan, H, day); ok(!ev.penalty, 'play ' + day + ': no penalty'); }
    if (i === 0) { H.start.forEach(s => { if (s.ask) { answer(H, s.ask, day); } s.done = true; s.doneDay = day; }); }
    R.linesOf(plan, H).forEach(L => {
      let st = R.lineState(L, H, day);
      while (!st.complete && st.open) {
        const s = L.steps[st.cur];
        if (s.ask) { answer(H, s.ask, day); if (s.ask.key) { answeredOn[s.ask.key] = day; } }
        const x = R.doStep(plan, H, L.id, day);
        if (x.complete) { lineChests++; lineDone[L.id] = day; }
        st = R.lineState(L, H, day);
      }
    });
    R.refresh(plan, H, day);
    ok(H.quests.length > 0 && H.quests.some(q => q.min), 'play ' + day + ': quests and a MIN goal');
    H.quests.forEach(q => { (due[q.def] = due[q.def] || []).push(day); if (q.ask) { answer(H, q.ask, day); } q.done = true; });
    R.keepMin(H);
  }
  return { H, due, lineDone, answeredOn, lineChests };
}
function checkPlay(plan, label) {
  const D0 = '2026-12-28', N = 30, P = play(plan, D0, N), H = P.H;
  eq(H.streak, N, label + ': every day kept, streak ' + N);
  (plan.lines || []).forEach(L => ok(!!P.lineDone[L.id], label + ': line ' + L.id + ' finished within ' + N + ' days, each step on the day it opens'));
  eq(P.lineChests, (plan.lines || []).length, label + ': a chest for each finished line');
  (plan.quests || []).forEach(q => {
    const days = P.due[q.id] || [];
    // from an answered date: never before it
    if (q.from && q.from.charAt(0) === '@') {
      const f = H.facts[q.from.slice(1)];
      ok(!!f && days.every(x => x >= f), label + ': ' + q.id + ' never before its answered date');
      if (!q.days && !q.fromRank && !q.toRank && !q.after && f <= R.addDays(D0, N - 1)) { eq(days[0], f, label + ': ' + q.id + ' starts on its answered date'); }
    }
    // after a starting quest or a line: only from the day after it was finished
    if (q.after) {
      const anchor = P.lineDone[q.after] || ((plan.start || []).some(s => s.id === q.after) ? D0 : null);
      ok(days.every(x => anchor && x > anchor), label + ': ' + q.id + ' only after ' + q.after + ' was finished');
    }
    // every N days: spaced N days apart, the first N days after what it comes after
    if (q.every) {
      for (let k = 1; k < days.length; k++) { eq(R.daysBetween(days[k - 1], days[k]), q.every, label + ': ' + q.id + ' every ' + q.every + ' days'); }
      ok(days.length >= Math.floor((N - 1) / q.every), label + ': ' + q.id + ' came ' + days.length + ' times in ' + N + ' days');
    }
  });
  const built = (plan.quests || []).filter(q => q.after || q.every || q.from).map(q => q.id + '@' + ((P.due[q.id] || [])[0] ? R.daysBetween(D0, P.due[q.id][0]) + 1 : '-'));
  console.log(label + ', 30 days: lines finished on day ' + Object.keys(P.lineDone).map(k => R.daysBetween(D0, P.lineDone[k]) + 1).join(', ') + '; quests that build on others, first day: ' + built.join(', '));
  return P;
}
checkPlay(EX, 'example plan');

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
  // the plan check, and 30 days of play: answers, quest lines and the quests that build on them
  eq(SEED.check(REAL), [], 'the real plan passes the check');
  ok(!H.quests.some(q => { const x = REAL.quests.find(y => y.id === q.def); return x && (x.after || x.every || (x.from && x.from.charAt(0) === '@')); }), 'real plan, day 1: nothing that waits for an answer or a finished step');
  checkPlay(REAL, 'real plan');
}

console.log((fail ? 'FAILED ' : 'ALL PASSED ') + pass + ' passed, ' + fail + ' failed' + (REAL ? ' (with the real plan)' : ''));
process.exit(fail ? 1 : 0);
