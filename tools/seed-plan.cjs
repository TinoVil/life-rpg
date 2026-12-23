// Puts the quest plan into the database for one login, from a plan.json kept OUTSIDE this repo.
// node tools/seed-plan.cjs "<path to plan.json>" <email>
// Prints only counts, never the plan's contents (they are personal).
'use strict';
const fs = require('fs');
// The keys are only read when it runs as a tool, so the tests can use check() without touching .env.local.
const { env } = require('./sb.cjs');
const KINDS = ['tap', 'count', 'timer', 'health', 'screen', 'quit'], STATS = ['STR', 'VIT', 'AGI', 'INT', 'SEN'], SLOTS = ['am', 'mid', 'pm'];
const RANKS = ['E', 'D', 'C', 'B', 'A', 'S'];
const ASKS = ['date', 'text', 'list', 'number', 'pick'];
const ID = /^[A-Za-z0-9_-]+$/, KEY = /^[A-Za-z0-9_]+$/, DAY = /^\d{4}-\d{2}-\d{2}$/;

// a quest that asks: the answers it gives (keys), and a pick only from a list asked before it
function checkAsk(where, a, asked, lists, errs) {
  if (!a || typeof a !== 'object') { errs.push(where + ': ask must be an object'); return; }
  if (ASKS.indexOf(a.type) < 0) { errs.push(where + ': ask type ' + a.type); return; }
  if (a.type === 'number') {
    if (!Array.isArray(a.fields) || !a.fields.length) { errs.push(where + ': a number ask needs fields'); return; }
    for (const f of a.fields) { if (!KEY.test(String(f.key || ''))) errs.push(where + ': a number field needs a key'); else asked.add(f.key); if (f.proof && ['push', 'walk'].indexOf(f.proof) < 0) errs.push(where + ': proof is push or walk'); }
    return;
  }
  if (!KEY.test(String(a.key || ''))) { errs.push(where + ': ask needs a key (letters, digits, _)'); return; }
  if (a.type === 'pick' && !lists.has(a.from)) errs.push(where + ': pick from "' + a.from + '" must be a list asked before it');
  if (a.type === 'date' && ((a.min != null && typeof a.min !== 'number') || (a.max != null && typeof a.max !== 'number') || (a.min != null && a.max != null && a.min > a.max))) errs.push(where + ': date min and max are days from today, min <= max');
  if (a.type === 'list') lists.add(a.key);
  if (a.type === 'date') asked.add('@' + a.key);
  asked.add(a.key);
}

function check(p) {
  const errs = [];
  if (!p || p.v !== 1) errs.push('v must be 1');
  if (!Array.isArray(p.quests) || !p.quests.length) errs.push('quests must be a non-empty list');
  const ids = new Set();
  for (const list of ['start', 'lines', 'quests', 'routines']) {
    for (const x of p[list] || []) {
      if (!x.id) { errs.push(list + ': an item has no id'); continue; }
      if (!ID.test(x.id)) errs.push(list + ': id ' + x.id + ' may only have letters, digits, - and _');
      if (ids.has(x.id)) errs.push('id used twice: ' + x.id);
      ids.add(x.id);
    }
  }
  // asks, in the order they come: starting quests, quest lines, daily quests
  const asked = new Set(), lists = new Set();
  for (const s of p.start || []) { if (s.ask) checkAsk(s.id, s.ask, asked, lists, errs); if (s.auto && s.auto !== 'health') errs.push(s.id + ': auto is "health"'); }
  for (const L of p.lines || []) {
    if (!L.name) errs.push(L.id + ': a line needs a name');
    if (STATS.indexOf(L.stat) < 0) errs.push(L.id + ': stat ' + L.stat);
    if (!Array.isArray(L.steps) || !L.steps.length) { errs.push(L.id + ': a line needs steps'); continue; }
    const sids = new Set();
    L.steps.forEach((s, i) => {
      const w = L.id + '.' + (s.id || i);
      if (!s.id || !ID.test(s.id)) errs.push(w + ': a step needs an id (letters, digits, - and _)');
      if (sids.has(s.id)) errs.push(w + ': step id used twice'); sids.add(s.id);
      if (!s.name) errs.push(w + ': a step needs a name');
      if (s.gap != null && !(Number.isInteger(s.gap) && s.gap >= 0)) errs.push(w + ': gap is whole days, 0 or more');
      if (s.on && !asked.has('@' + s.on)) errs.push(w + ': on "' + s.on + '" must be a date asked before it');
      if (s.offset != null && !Number.isInteger(s.offset)) errs.push(w + ': offset is whole days');
      if (s.ask) checkAsk(w, s.ask, asked, lists, errs);
    });
  }
  for (const q of p.quests || []) {
    if (q.ask) { if (q.kind !== 'tap') errs.push(q.id + ': only a tap quest can ask'); checkAsk(q.id, q.ask, asked, lists, errs); }
    if (q.after && !(p.start || []).some(s => s.id === q.after) && !(p.lines || []).some(L => L.id === q.after)) errs.push(q.id + ': after "' + q.after + '" is not a starting quest or a quest line');
    if (q.every != null && !(Number.isInteger(q.every) && q.every > 0)) errs.push(q.id + ': every is whole days, 1 or more');
    for (const k of ['from', 'until']) {
      if (q[k] && String(q[k]).charAt(0) === '@' && !asked.has(q[k])) errs.push(q.id + ': ' + k + ' "' + q[k] + '" must be a date asked somewhere');
      if (q[k] && String(q[k]).charAt(0) !== '@' && !DAY.test(q[k])) errs.push(q.id + ': ' + k + ' is YYYY-MM-DD or @key');
    }
    // a hidden quest keeps its real name on the phone: the plan (and so the database) only has its cover name (System Audit, 23 Dec)
    if (q.hidden && q.name) errs.push(q.id + ': a hidden quest has a cover name only, no name');
  }
  for (const r of p.routines || []) { if (r.name) errs.push(r.id + ': a routine has a cover name only, no name'); }
  // a name with {key} shows an answer there: the key must be asked somewhere
  const names = [];
  for (const s of p.start || []) names.push([s.id, s.name]);
  for (const L of p.lines || []) { names.push([L.id, L.name]); for (const s of L.steps || []) names.push([L.id + '.' + s.id, s.name]); }
  for (const q of p.quests || []) names.push([q.id, q.name]);
  for (const [w, n] of names) { for (const m of String(n || '').matchAll(/\{([A-Za-z0-9_]+)\}/g)) { if (!asked.has(m[1])) errs.push(w + ': {' + m[1] + '} in the name is never asked'); } }
  for (const q of p.quests || []) {
    if (KINDS.indexOf(q.kind) < 0) errs.push(q.id + ': kind ' + q.kind);
    if (STATS.indexOf(q.stat) < 0) errs.push(q.id + ': stat ' + q.stat);
    if (SLOTS.indexOf(q.slot) < 0) errs.push(q.id + ': slot ' + q.slot);
    if (q.kind === 'health' && ['steps', 'sleep', 'workout', 'mindful'].indexOf(q.src) < 0) errs.push(q.id + ': health needs src');
    if (['count', 'timer', 'health', 'screen'].indexOf(q.kind) >= 0) {
      if (!q.goal || RANKS.some(r => typeof q.goal[r] !== 'number')) errs.push(q.id + ': goal needs a number for every rank E..S');
    }
    if (q.days && (!Array.isArray(q.days) || q.days.some(d => d < 0 || d > 6))) errs.push(q.id + ': days are 0..6');
  }
  for (const r of p.routines || []) {
    if (!r.cover) errs.push(r.id + ': a routine needs a cover name');
    if (!/^\d{2}:\d{2}$/.test(String(r.time || ''))) errs.push(r.id + ': time is HH:MM');
  }
  return errs;
}

module.exports = { check };
if (require.main === module) (async () => {
  const [file, emailArg] = process.argv.slice(2);
  const email = String(emailArg || '').trim().toLowerCase();
  if (!file || !email) { console.log('usage: node tools/seed-plan.cjs "<plan.json>" <email>'); process.exit(1); }
  const E = env(), URL = E.SUPABASE_URL, SVC = E.SUPABASE_SERVICE_KEY;
  if (!URL || !SVC) { console.log('Run node tools/sb.cjs keys first.'); process.exit(1); }
  const plan = JSON.parse(fs.readFileSync(file, 'utf8'));
  const errs = check(plan);
  if (errs.length) { console.log('The plan has problems, nothing was saved:\n- ' + errs.join('\n- ')); process.exit(1); }
  const h = { apikey: SVC, Authorization: 'Bearer ' + SVC, 'Content-Type': 'application/json' };
  let user = null;
  for (let page = 1; !user && page < 20; page++) {
    const r = await fetch(URL + '/auth/v1/admin/users?page=' + page + '&per_page=100', { headers: h }).then(x => x.json());
    const list = r.users || [];
    user = list.find(u => String(u.email).toLowerCase() === email) || null;
    if (list.length < 100) break;
  }
  if (!user) { console.log('No login with that email. Make it first: node tools/make-link.cjs <email>'); process.exit(1); }
  const r = await fetch(URL + '/rest/v1/plan', {
    method: 'POST', headers: Object.assign({ Prefer: 'resolution=merge-duplicates,return=minimal' }, h),
    body: JSON.stringify({ user_id: user.id, data: plan, updated_at: new Date().toISOString() })
  });
  if (!r.ok) { console.log('FAILED: ' + r.status + ' ' + (await r.text()).slice(0, 200)); process.exit(1); }
  console.log('plan saved: ' + plan.quests.length + ' quests, ' + (plan.start || []).length + ' starting quests, ' + (plan.lines || []).length + ' quest lines, ' + (plan.routines || []).length + ' routines');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
