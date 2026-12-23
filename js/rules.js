/* Life RPG game rules: no screen, no storage. Browser: window.Rules. Node: require('./rules.js').
   Days are in South African time (UTC+2, no daylight saving); a day starts at 00:00. See CONTRACT.md. */
(function (root, make) {
  if (typeof module === 'object' && module.exports) { module.exports = make(); } else { root.Rules = make(); }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var RANKS = ['E', 'D', 'C', 'B', 'A', 'S'];
  var DEF_RANKS = { E: 1, D: 10, C: 20, B: 35, A: 50, S: 70 };
  var DEF_EXP = { base: 50, per: 25 };
  var MILES = [7, 14, 30, 66];
  var STARTERS = ['shirt', 'cargo', 'runners'];
  var EMPTY_EQ = { head: null, chest: null, hands: null, legs: null, feet: null, back: null, main: null, off: null, neck: null, ring: null };
  var PEN_BY = '21:00';          // a penalty quest must be done by then, the day after the missed day
  var SA = 2 * 3600 * 1000;

  function pad(n) { return String(n).padStart(2, '0'); }
  /* the SA date of a moment */
  function dayKey(t) { var d = new Date((t instanceof Date ? t.getTime() : (t == null ? Date.now() : t)) + SA); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  /* the SA time of a moment, HH:MM */
  function timeKey(t) { var d = new Date((t instanceof Date ? t.getTime() : (t == null ? Date.now() : t)) + SA); return pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()); }
  function dayMs(day) { var p = day.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
  function addDays(day, n) { var d = new Date(dayMs(day) + n * 86400000); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  function daysBetween(a, b) { return Math.round((dayMs(b) - dayMs(a)) / 86400000); }
  function weekday(day) { return new Date(dayMs(day)).getUTCDay(); }   // 0 = Sunday
  /* seconds left until the next 00:00 SA */
  function toMidnight(t) { var now = t == null ? Date.now() : t; var next = dayMs(addDays(dayKey(now), 1)) - SA; return Math.max(0, Math.floor((next - now) / 1000)); }

  function ranks(plan) { return (plan && plan.ranks) || DEF_RANKS; }
  function need(level, plan) { var e = (plan && plan.exp) || DEF_EXP; return e.base + e.per * level; }
  function rankOf(level, plan) { var r = 'E', R = ranks(plan); for (var i = 0; i < RANKS.length; i++) { if (level >= R[RANKS[i]]) { r = RANKS[i]; } } return r; }
  /* the target of a quest at a rank: the rank's own value, else the nearest lower rank that has one */
  function goalFor(def, rank) {
    if (!def.goal) { return null; }
    if (typeof def.goal === 'number') { return def.goal; }
    for (var i = RANKS.indexOf(rank); i >= 0; i--) { if (def.goal[RANKS[i]] != null) { return def.goal[RANKS[i]]; } }
    for (var j = 0; j < RANKS.length; j++) { if (def.goal[RANKS[j]] != null) { return def.goal[RANKS[j]]; } }
    return null;
  }
  /* answers (job 113 tweaks, 23 Dec): a quest can ask for what it needs; the answer is kept in S.facts[key] and later
     quests build on it. A date in a definition is 'YYYY-MM-DD', or '@key' for an answer (null while not answered). */
  var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  function isRef(v) { return typeof v === 'string' && v.charAt(0) === '@'; }
  function dateOf(v, S) {
    if (!v) { return null; }
    if (isRef(v)) { var f = S && S.facts ? S.facts[v.slice(1)] : null; return DATE_RE.test(f || '') ? f : null; }
    return DATE_RE.test(v) ? v : null;
  }
  /* due on a day: weekdays, ranks, dates (or answers), "after" a start quest or quest line was finished
     (from the day after), and "every" N days since it was last done (or since that finish) */
  function isDue(def, day, rank, S, plan) {
    if (def.days && def.days.length && def.days.indexOf(weekday(day)) < 0) { return false; }
    if (rank && def.fromRank && RANKS.indexOf(rank) < RANKS.indexOf(def.fromRank)) { return false; }
    if (rank && def.toRank && RANKS.indexOf(rank) > RANKS.indexOf(def.toRank)) { return false; }
    if (def.from) { var f = dateOf(def.from, S); if (f ? day < f : isRef(def.from)) { return false; } }
    if (def.until) { var u = dateOf(def.until, S); if (u ? day > u : isRef(def.until)) { return false; } }
    var anchor = null;
    if (def.after) { anchor = doneDayOf(def.after, plan, S); if (!anchor || day <= anchor) { return false; } }
    if (def.every) {
      var last = (S && S.last && S.last[def.id]) || anchor || (S && S.created) || null;
      if (anchor && last < anchor) { last = anchor; }
      if (last && daysBetween(last, day) < def.every) { return false; }
    }
    return true;
  }
  /* the day a start quest or a quest line was finished (null while it is not) */
  function doneDayOf(id, plan, S) {
    if (!S) { return null; }
    var st = S.start || [];
    for (var i = 0; i < st.length; i++) { if (st[i].id === id) { return st[i].done ? (st[i].doneDay || S.created || '2000-01-01') : null; } }
    var L = lineById(plan, S, id);
    return L ? lineState(L, S).doneDay : null;
  }

  /* quest lines: steps that open one at a time, a few days apart. plan.lines, plus hidden projects made on the phone
     (S.custom with kind 'line': only the number of steps is saved; their names stay on the phone). State: S.lines[id].done[stepId] = day */
  function projectLine(c) {
    var n = Math.max(1, Math.min(8, c.steps || 1)), steps = [];
    for (var i = 1; i <= n; i++) { steps.push({ id: 's' + i, name: '', gap: i === 1 ? 0 : (c.gap == null ? 2 : c.gap), exp: c.exp || 15, gold: c.gold || 5 }); }
    return { id: c.id, name: '', cover: c.cover || 'Hidden project', hidden: true, project: true, stat: c.stat || 'SEN', steps: steps };
  }
  function linesOf(plan, S) {
    var out = ((plan && plan.lines) || []).slice();
    ((S && S.custom) || []).forEach(function (c) { if (c.kind === 'line') { out.push(projectLine(c)); } });
    return out;
  }
  function lineById(plan, S, id) { var ls = linesOf(plan, S); for (var i = 0; i < ls.length; i++) { if (ls[i].id === id) { return ls[i]; } } return null; }
  /* the day a step opens: its gap (default 2 days) after the step before it was done, and not before its date
     ("on": the key of a date answer, plus "offset" days). null: it waits for an answer that is not there yet. */
  function stepOpens(s, i, prevDone, S) {
    var d = i === 0 ? '2000-01-01' : (prevDone ? addDays(prevDone, s.gap == null ? 2 : s.gap) : null);
    if (!d) { return null; }
    if (s.on) {
      var f = dateOf('@' + s.on, S);
      if (!f) { return null; }
      var o = addDays(f, s.offset || 0);
      if (o > d) { d = o; }
    }
    return d;
  }
  /* where a line stands on a day: steps done (n of total), the step to do (cur), when it opens, open today, new today */
  function lineState(L, S, today) {
    var rec = S && S.lines && S.lines[L.id], done = (rec && rec.done) || {}, steps = L.steps || [];
    var r = { id: L.id, total: steps.length, n: 0, cur: -1, opens: null, open: false, isNew: false, wait: null, complete: false, doneDay: null };
    var prev = null, last = null;
    for (var i = 0; i < steps.length; i++) {
      var d = done[steps[i].id];
      if (d) { r.n++; if (!last || d > last) { last = d; } if (r.cur < 0) { prev = d; } continue; }
      if (r.cur < 0) { r.cur = i; }
    }
    if (r.cur < 0) { r.complete = steps.length > 0; r.doneDay = r.complete ? last : null; return r; }
    r.opens = stepOpens(steps[r.cur], r.cur, prev, S);
    if (today) {
      r.open = !!r.opens && r.opens <= today;
      r.wait = r.opens ? Math.max(0, daysBetween(today, r.opens)) : null;
      r.isNew = r.open && r.cur > 0 && r.opens === today;
    }
    return r;
  }
  /* the steps after the one to do, and when each would open if every step is done on the day it opens */
  function lineNext(L, S, r, today, max) {
    var out = [], steps = L.steps || [], d = r.opens && r.opens > today ? r.opens : today;
    for (var i = r.cur + 1; i < steps.length && out.length < (max || 2); i++) {
      var o = stepOpens(steps[i], i, d, S);
      out.push({ i: i, step: steps[i], opens: o });
      if (o) { d = o; }
    }
    return out;
  }
  /* the open step of a line is done: marks it, and a finished line gives a chest of the current rank */
  function doStep(plan, S, lineId, day) {
    var L = lineById(plan, S, lineId); if (!L) { return null; }
    var r = lineState(L, S, day); if (r.complete || !r.open) { return null; }
    var s = L.steps[r.cur];
    S.lines = S.lines || {}; S.lines[L.id] = S.lines[L.id] || {}; S.lines[L.id].done = S.lines[L.id].done || {};
    S.lines[L.id].done[s.id] = day;
    var after = lineState(L, S, day);
    if (after.complete) { S.chests = S.chests || []; S.chests.push({ tier: rankOf(S.level, plan) + '-Rank', from: 'the quest line ' + (L.hidden ? L.cover : L.name) }); }
    return { line: L, step: s, index: r.cur, exp: s.exp || 15, gold: s.gold == null ? 5 : s.gold, stat: s.stat || L.stat || null, complete: after.complete };
  }
  var DAYN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function daysText(days) {
    if (!days || !days.length || days.length === 7) { return 'Daily'; }
    var s = days.slice().sort(function (a, b) { return ((a + 6) % 7) - ((b + 6) % 7); });
    if (s.length === 1) { return DAYN[s[0]] + 'days'; }
    return s.map(function (d) { return DAYN[d]; }).join(', ');
  }
  function nextDue(days, day) {
    for (var i = 1; i <= 7; i++) { var d = addDays(day, i); if (!days || !days.length || days.indexOf(weekday(d)) >= 0) { return i === 1 ? 'tomorrow' : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][weekday(d)]; } }
    return '';
  }

  /* one quest for today, from its definition (plan quest or a hidden quest made on the phone) */
  function makeQuest(def, rank, S) {
    var q = { id: def.id, def: def.id, name: def.name || '', kind: def.kind, stat: def.stat, slot: def.slot || 'pm', min: !!def.min,
      exp: def.exp || 15, gold: def.gold || 10, done: false };
    if (def.hidden) { q.hidden = true; q.cover = def.cover || 'Hidden quest'; q.tpl = def.tpl; q.name = ''; }
    if (def.ask) { q.ask = def.ask; }
    if (def.how) { q.how = def.how; }
    var g = goalFor(def, rank);
    if (def.kind === 'count') { q.goal = g || 10; q.val = 0; q.steps = def.steps || [1, 5]; q.unit = def.unit || ''; }
    if (def.kind === 'timer') { q.goal = g || 600; q.left = q.goal; q.runAt = null; }
    if (def.kind === 'health') { q.src = def.src || 'steps'; q.goal = g || 6000; }
    if (def.kind === 'screen') { q.goal = g == null ? 60 : g; q.typed = null; q.draft = ''; q.failed = false; q.unit = def.unit || ' min'; q.hint = def.hint || 'from Settings › Screen Time, in the evening'; }
    if (def.kind === 'quit') { q.clean = (S && S.clean && S.clean[def.id]) || 0; q.from = dateOf(def.from, S); }
    return q;
  }
  function allDefs(plan, S) { return ((plan && plan.quests) || []).concat((S && S.custom) || []); }
  function todayQuests(plan, S, day) {
    var rank = rankOf(S.level, plan), out = [];
    // hidden projects (kind 'line') are quest lines, not daily quests
    allDefs(plan, S).forEach(function (def) { if (def.kind !== 'line' && isDue(def, day, rank, S, plan)) { out.push(makeQuest(def, rank, S)); } });
    return out;
  }
  function todayRoutines(plan, S, day) {
    var done = {}; (S.routines || []).forEach(function (r) { if (r.done && S.day === day) { done[r.id] = true; } });
    return ((plan && plan.routines) || []).map(function (r) {
      return { id: r.id, cover: r.cover || 'Routine', hidden: true, days: r.days || [], daysText: daysText(r.days), time: r.time || '08:00', stat: r.stat || 'VIT',
        ask: r.ask || null, due: isDue(r, day), done: !!done[r.id], next: nextDue(r.days, day) };
    });
  }
  /* starting quests keep the day they were done (doneDay), for quests that come "after" them */
  function startQuests(plan, S) {
    var done = {}; (S.start || []).forEach(function (s) { if (s.done) { done[s.id] = s.doneDay || true; } });
    return ((plan && plan.start) || []).map(function (s) {
      var o = { id: s.id, name: s.name, how: s.how || 'Tap when it is done.', exp: s.exp || 30, gold: s.gold || 0, done: !!done[s.id] };
      if (typeof done[s.id] === 'string') { o.doneDay = done[s.id]; }
      if (s.ask) { o.ask = s.ask; }
      if (s.auto) { o.auto = s.auto; }
      return o;
    });
  }
  /* the plan changed (a new version came in): today's quests again, keeping what was already done today */
  function refresh(plan, S, day) {
    S.facts = S.facts || {}; S.lines = S.lines || {}; S.last = S.last || {};
    S.start = startQuests(plan, S);
    var old = {}; (S.quests || []).forEach(function (q) { old[q.id] = q; });
    S.quests = todayQuests(plan, S, day).map(function (q) {
      var o = old[q.id];
      if (!o || o.kind !== q.kind) { return q; }
      ['done', 'val', 'left', 'runAt', 'typed', 'draft', 'failed'].forEach(function (k) { if (o[k] !== undefined) { q[k] = o[k]; } });
      if (q.kind === 'count' && q.val > q.goal) { q.val = q.goal; }
      return q;
    });
    S.routines = todayRoutines(plan, S, day);
    return S;
  }

  function minState(S) {
    var t = 0, d = 0;
    (S.quests || []).forEach(function (q) { if (q.min) { t++; if (q.done) { d++; } } });
    return [d, t];
  }
  /* the day counts for the streak: every MIN goal cleared; on a day without MIN goals, one cleared quest (System Audit, 23 Dec) */
  function dayKept(S) {
    var m = minState(S);
    if (m[1] > 0) { return m[0] === m[1]; }
    return (S.quests || []).some(function (q) { return q.done; });
  }
  function logDay(S, day, extra) {
    S.log = S.log || {};
    var e = S.log[day] || { min: false, full: false, exp: 0 };
    for (var k in extra) { e[k] = extra[k]; }
    S.log[day] = e;
    var keys = Object.keys(S.log).sort();
    while (keys.length > 120) { delete S.log[keys.shift()]; }
  }

  /* a new day: close the old one, then make today. Returns what happened, for the screen. */
  function rollover(plan, S, today) {
    var ev = { missed: 0, penalty: false, penaltyFailed: false, streakLost: false };
    if (!S.day || S.day >= today) { return ev; }
    var day = S.day;
    // the day S is about
    var kept = !!S.minKept || dayKept(S);
    logDay(S, day, { min: kept, full: !!S.claimed });
    // the day each quest was last done, for quests that come back "every" N days
    S.last = S.last || {};
    (S.quests || []).forEach(function (q) { if (q.done && q.def) { S.last[q.def] = day; } });
    if (S.penalty && !S.penDone) { ev.penaltyFailed = true; S.streak = 0; ev.streakLost = true; }
    S.penalty = false; S.penDone = false; S.penFor = null; S.penLate = false; S.pen = null;
    if (!kept) { ev.missed++; }
    // days the app was not opened at all count as missed
    var gap = daysBetween(day, today) - 1;
    for (var i = 1; i <= gap; i++) { logDay(S, addDays(day, i), { min: false, full: false }); ev.missed++; }
    if (ev.missed > 0) {
      if (S.hard) { S.penalty = true; S.penDone = false; S.penFor = today; ev.penalty = true; if (gap > 0) { S.streak = 0; ev.streakLost = true; } }
      else { if (S.streak > 0) { ev.streakLost = true; } S.streak = 0; }
    }
    // today
    S.day = today; S.minKept = false; S.claimed = false;
    S.health = { synced: false, at: null, steps: 0, sleep: 0, workout: 0, mindful: 0 };
    S.quests = []; S.routines = [];
    // to-dos: a done one goes away after its day; open ones stay (a late one costs nothing)
    if (S.todos) { S.todos = S.todos.filter(function (t) { return !t.done || (t.doneDay || t.day) >= today; }); }
    refresh(plan, S, today);
    if (S.penalty) { S.pen = penaltyQuest(plan); }
    return ev;
  }
  /* a to-do on a day: 'upcoming' before its day, 'today' on it, 'late' after it while not done, 'done' */
  function todoState(t, today) {
    if (t.done) { return 'done'; }
    if (t.day > today) { return 'upcoming'; }
    return t.day === today ? 'today' : 'late';
  }
  /* Hard Mode: not done by 21:00 on its day, the streak goes back to 0 (no gold is taken: Tino's choice) */
  function penaltyLate(S, now) {
    if (!S.penalty || S.penDone || S.penLate) { return false; }
    if (dayKey(now) !== S.penFor) { return false; }
    if (timeKey(now) < PEN_BY) { return false; }
    S.penLate = true; S.streak = 0;
    return true;
  }
  function penaltyQuest(plan) {
    var p = (plan && plan.penalty) || {};
    return { name: p.name || 'Penalty quest', goals: (p.goals || []).map(function (g) { return { name: g.name, done: false }; }), by: PEN_BY };
  }

  /* the minimum quest is cleared: today counts for the streak */
  function keepMin(S) {
    if (S.minKept) { return null; }
    if (!dayKept(S)) { return null; }
    S.minKept = true; S.streak = (S.streak || 0) + 1;
    if (S.streak > (S.best || 0)) { S.best = S.streak; }
    logDay(S, S.day, { min: true });
    var mile = MILES.indexOf(S.streak) >= 0;
    return { streak: S.streak, mile: mile };
  }

  /* EXP: level-ups give 3 points and a chest of the new rank */
  function gain(plan, S, exp, stat) {
    var oldL = S.level, oldR = rankOf(S.level, plan), statUp = null;
    S.exp += exp;
    if (S.log && S.day) { logDay(S, S.day, { exp: ((S.log[S.day] && S.log[S.day].exp) || 0) + exp }); }
    if (stat && S.stats[stat]) {
      var st = S.stats[stat];
      st.xp += exp * 2;
      while (st.xp >= 100) { st.xp -= 100; st.v += 1; statUp = stat; }
    }
    while (S.exp >= need(S.level, plan)) {
      S.exp -= need(S.level, plan); S.level += 1; S.points += 3;
      S.chests.push({ tier: rankOf(S.level, plan) + '-Rank', from: 'Level ' + S.level });
    }
    return { from: oldL, to: S.level, oldRank: oldR, rank: rankOf(S.level, plan), statUp: statUp };
  }

  /* chests: gold, and sometimes an item that passed the fit check, of the chest's rank or lower, not yet owned */
  var GOLD_BASE = { E: 50, D: 90, C: 140, B: 200, A: 280, S: 400 };
  function rollChest(tier, items, pass, bag, rnd) {
    rnd = rnd || Math.random;
    var t = (tier || 'E').charAt(0), base = GOLD_BASE[t] || 50;
    var gold = base + Math.floor(rnd() * base), item = null;
    var ti = RANKS.indexOf(t), pool = [];
    for (var id in items) {
      if (STARTERS.indexOf(id) >= 0) { continue; }
      if (pass && !pass[id]) { continue; }
      if (bag && bag.indexOf(id) >= 0) { continue; }
      if (RANKS.indexOf(items[id].r) <= ti) { pool.push(id); }
    }
    if (pool.length && rnd() < 0.4) { item = pool[Math.floor(rnd() * pool.length)]; }
    return { gold: gold, item: item };
  }

  /* a new hunter after the Awakening */
  function newHunter(plan, a, today) {
    var S = {
      v: 1, created: today, day: today, name: a.name, look: a.look || 0, goal: a.goal || 'STR',
      level: 1, exp: 0, gold: 0, points: 0, pending: {},
      stats: { STR: { v: 10, xp: 0 }, VIT: { v: 10, xp: 0 }, AGI: { v: 10, xp: 0 }, INT: { v: 10, xp: 0 }, SEN: { v: 10, xp: 0 } },
      streak: 0, best: 0, hard: !!a.hard, penalty: false, penDone: false, claimed: false, minKept: false,
      chests: [], opened: [], equip: Object.assign({}, EMPTY_EQ, { chest: 'shirt', legs: 'cargo', feet: 'runners' }), bag: STARTERS.slice(),
      health: { synced: false, at: null, steps: 0, sleep: 0, workout: 0, mindful: 0 },
      quests: [], start: [], routines: [], custom: [], clean: {}, log: {}, todos: [], tdN: 1, facts: {}, lines: {}, last: {},
      proof: { start: { steps: a.steps || null, sleep: a.sleep || null, push: null, social: a.social || null }, push: null, days: {} },
      remind: { dq: true, dqAt: '07:00', eve: true, eveAt: '20:00', routines: true }
    };
    S.stats[S.goal].v += 3;
    refresh(plan, S, today);
    return S;
  }

  /* real-life proof: start against the last 7 days */
  function avg7(days, key, today) {
    var t = 0, n = 0;
    for (var i = 0; i < 7; i++) { var d = days[addDays(today, -i)]; if (d && d[key] != null) { t += d[key]; n++; } }
    return n ? Math.round(t / n) : null;
  }

  return { RANKS: RANKS, MILES: MILES, STARTERS: STARTERS, EMPTY_EQ: EMPTY_EQ, PEN_BY: PEN_BY,
    dayKey: dayKey, timeKey: timeKey, addDays: addDays, daysBetween: daysBetween, weekday: weekday, toMidnight: toMidnight,
    need: need, rankOf: rankOf, ranks: ranks, goalFor: goalFor, isDue: isDue, daysText: daysText, nextDue: nextDue,
    makeQuest: makeQuest, todayQuests: todayQuests, todayRoutines: todayRoutines, startQuests: startQuests, refresh: refresh,
    minState: minState, dayKept: dayKept, logDay: logDay, rollover: rollover, todoState: todoState, penaltyLate: penaltyLate, penaltyQuest: penaltyQuest,
    keepMin: keepMin, gain: gain, rollChest: rollChest, newHunter: newHunter, avg7: avg7,
    dateOf: dateOf, doneDayOf: doneDayOf, linesOf: linesOf, lineById: lineById, lineState: lineState, lineNext: lineNext, stepOpens: stepOpens, doStep: doStep };
}));
