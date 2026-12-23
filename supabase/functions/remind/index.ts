// Called every 5 minutes by the database timer (pg_cron + pg_net), with header x-cron-secret.
// Works out every reminder that is due from each save (due.ts) and sends each one once (table sent).
// A body {"dry": true} only lists what is due: nothing is sent and nothing is marked (for tools/test-db.cjs).
import { dueFor, type Due } from './due.ts';
import { admin, sendTo } from '../_shared/push.ts';

Deno.serve(async (req) => {
  const secret = Deno.env.get('CRON_SECRET');
  if (!secret || req.headers.get('x-cron-secret') !== secret) return new Response('refused', { status: 401 });
  let dry = false;
  try { const b = await req.json(); dry = !!(b && b.dry); } catch { /* no body */ }
  const db = admin();
  const { data: saves, error } = await db.from('saves').select('user_id,data,updated_at');
  if (error) return Response.json({ error: error.message }, { status: 500 });
  const now = new Date();
  // 60 minutes: if the timer misses runs, a reminder still goes out late (once: the sent table) instead of never
  const due: Due[] = [];
  for (const s of saves || []) due.push(...dueFor(s.user_id, s.data || {}, s.updated_at, now, 60));
  if (dry) return Response.json({ at: now.toISOString(), saves: (saves || []).length, due: due.map(d => ({ key: d.key, body: d.body })) });
  const { data: sentRows, error: e2 } = await db.from('sent').select('key').gte('at', new Date(Date.now() - 3 * 864e5).toISOString());
  if (e2) return Response.json({ error: e2.message }, { status: 500 });
  const sent = new Set((sentRows || []).map(r => r.key));
  const out: unknown[] = [];
  for (const m of due) {
    if (sent.has(m.key)) continue;
    const { error: e3 } = await db.from('sent').insert({ key: m.key });
    if (e3) { out.push({ key: m.key, skipped: e3.message }); continue; }   // another run took it
    const r = await sendTo(db, m.user, m);
    // nothing arrived and a phone is still there (not a dead one): free the key so the next run tries again
    if (r.sent === 0 && r.failed > r.removed) await db.from('sent').delete().eq('key', m.key);
    out.push({ key: m.key, ...r });
  }
  await db.from('sent').delete().lt('at', new Date(Date.now() - 60 * 864e5).toISOString());
  return Response.json({ at: now.toISOString(), saves: (saves || []).length, due: due.length, sent: out });
});
