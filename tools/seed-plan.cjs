// Puts the quest plan into the database for one login, from a plan.json kept OUTSIDE this repo.
// node tools/seed-plan.cjs "<path to plan.json>" <email>
// Prints only counts, never the plan's contents (they are personal).
'use strict';
const fs = require('fs');
const { env } = require('./sb.cjs');
const E = env(), URL = E.SUPABASE_URL, SVC = E.SUPABASE_SERVICE_KEY;
const [file, emailArg] = process.argv.slice(2);
const email = String(emailArg || '').trim().toLowerCase();
const KINDS = ['tap', 'count', 'timer', 'health', 'screen', 'quit'], STATS = ['STR', 'VIT', 'AGI', 'INT', 'SEN'], SLOTS = ['am', 'mid', 'pm'];
const RANKS = ['E', 'D', 'C', 'B', 'A', 'S'];

function check(p) {
  const errs = [];
  if (!p || p.v !== 1) errs.push('v must be 1');
  if (!Array.isArray(p.quests) || !p.quests.length) errs.push('quests must be a non-empty list');
  const ids = new Set();
  for (const list of ['start', 'quests', 'routines']) {
    for (const x of p[list] || []) {
      if (!x.id) { errs.push(list + ': an item has no id'); continue; }
      if (ids.has(x.id)) errs.push('id used twice: ' + x.id);
      ids.add(x.id);
    }
  }
  for (const q of p.quests || []) {
    if (KINDS.indexOf(q.kind) < 0) errs.push(q.id + ': kind ' + q.kind);
    if (STATS.indexOf(q.stat) < 0) errs.push(q.id + ': stat ' + q.stat);
    if (SLOTS.indexOf(q.slot) < 0) errs.push(q.id + ': slot ' + q.slot);
    if (q.kind === 'health' && ['steps', 'sleep', 'workout', 'mindful'].indexOf(q.src) < 0) errs.push(q.id + ': health needs src');
    if (['count', 'timer', 'health', 'screen'].indexOf(q.kind) >= 0) {
      if (!q.goal || RANKS.some(r => typeof q.goal[r] !== 'number')) errs.push(q.id + ': goal needs a number for every rank E..S');
    }
    if (q.days && (!Array.isArray(q.days) || q.days.some(d => d < 0 || d > 6))) errs.push(q.id + ': days are 0..6');
    if (q.from && !/^\d{4}-\d{2}-\d{2}$/.test(q.from)) errs.push(q.id + ': from is YYYY-MM-DD');
  }
  for (const r of p.routines || []) {
    if (!r.cover) errs.push(r.id + ': a routine needs a cover name');
    if (!/^\d{2}:\d{2}$/.test(String(r.time || ''))) errs.push(r.id + ': time is HH:MM');
  }
  return errs;
}

module.exports = { check };
if (require.main === module) (async () => {
  if (!file || !email) { console.log('usage: node tools/seed-plan.cjs "<plan.json>" <email>'); process.exit(1); }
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
  console.log('plan saved: ' + plan.quests.length + ' quests, ' + (plan.start || []).length + ' starting quests, ' + (plan.routines || []).length + ' routines');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
