// Checks the real database (project life-rpg) and the deployed function remind with ONE temporary login,
// then removes it and counts what is left.
// node tools/test-db.cjs [--real-login-ok]   (needs .env.local with SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_KEY, CRON_SECRET)
// Without the flag it stops when a real login exists. With it, real data is still never touched: every write goes through
// the temporary login's own token, or uses the service key filtered on the temporary login's id; the rest is only counted,
// and the remind dry run lists what is due without sending or marking anything (only the test login's lines are looked at).
'use strict';
const crypto = require('crypto');
const { env } = require('./sb.cjs');
const E = env(), URL = E.SUPABASE_URL, ANON = E.SUPABASE_ANON_KEY, SVC = E.SUPABASE_SERVICE_KEY;
let pass = 0, fail = 0;
const ok = (c, name, got) => { if (c) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name + (got !== undefined ? ' -> ' + JSON.stringify(got).slice(0, 300) : '')); } };
async function call(method, path, { key = ANON, token, body, prefer, headers = {} } = {}) {
  const r = await fetch(URL + path, { method, headers: Object.assign({ apikey: key, Authorization: 'Bearer ' + (token || key), 'Content-Type': 'application/json' }, prefer ? { Prefer: prefer } : {}, headers), body: body === undefined ? undefined : JSON.stringify(body) });
  const t = await r.text(); let j; try { j = t ? JSON.parse(t) : null; } catch { j = t; }
  return { status: r.status, body: j };
}
const svc = (m, p, o = {}) => call(m, p, Object.assign({ key: SVC }, o));
const sha = s => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const tag = 'lrpg-test-' + crypto.randomBytes(4).toString('hex');

(async () => {
  if (!URL || !ANON || !SVC) { console.log('Run node tools/sb.cjs keys first.'); process.exit(2); }
  const list = await svc('GET', '/auth/v1/admin/users?page=1&per_page=100');
  const others = ((list.body && list.body.users) || []).filter(u => !/^lrpg-test-/.test(String(u.email)));
  if (others.length && !process.argv.includes('--real-login-ok')) { console.log('STOP: a real login exists. Run with --real-login-ok to test beside it (its data is not touched).'); process.exit(2); }
  if (others.length) { console.log('A real login exists: only the temporary login is written to.'); }
  let A = null;
  try {
    const email = tag + '@example.com', password = 'T' + crypto.randomBytes(9).toString('hex') + 'x9!';
    const c = await svc('POST', '/auth/v1/admin/users', { body: { email, password, email_confirm: true } });
    if (c.status !== 200) throw new Error('could not make the test login: ' + c.status + ' ' + JSON.stringify(c.body).slice(0, 200));
    const s = await call('POST', '/auth/v1/token?grant_type=password', { body: { email, password } });
    A = { id: c.body.id, email, token: s.body.access_token };
    ok(!!A.token, 'a temporary login signs in');

    // the pasted email link (the app verifies the token_hash)
    const gl = await svc('POST', '/auth/v1/admin/generate_link', { body: { type: 'magiclink', email } });
    const hashed = gl.body.hashed_token || (gl.body.properties || {}).hashed_token;
    const v = await call('POST', '/auth/v1/verify', { body: { type: 'magiclink', token_hash: hashed } });
    ok(v.status === 200 && !!v.body.access_token, 'a sign-in link signs in (verify with token_hash)', v.status);
    const signup = await call('POST', '/auth/v1/signup', { body: { email: tag + '-new@example.com', password } });
    ok(signup.status >= 400, 'sign-ups are off', signup.status);

    // saves: own row, newer wins, clock cut back
    const t1 = new Date(Date.now() - 60e3).toISOString(), t0 = new Date(Date.now() - 120e3).toISOString();
    const up = await call('POST', '/rest/v1/saves', { token: A.token, prefer: 'resolution=merge-duplicates,return=representation', body: { data: { level: 3 }, updated_at: t1 } });
    ok(up.status === 201 && up.body[0] && up.body[0].user_id === A.id, 'a save without user_id gets the login', up.body);
    const older = await call('POST', '/rest/v1/saves', { token: A.token, prefer: 'resolution=merge-duplicates,return=representation', body: { data: { level: 1 }, updated_at: t0 } });
    // the real database answers 200 with nothing when the trigger skips the row (the pretend server says 201)
    ok((older.status === 201 || older.status === 200) && Array.isArray(older.body) && older.body.length === 0, 'an older save is skipped', older);
    const g = await call('GET', '/rest/v1/saves?select=data,updated_at', { token: A.token });
    ok(g.body.length === 1 && g.body[0].data.level === 3, 'the newer save is kept', g.body);
    const fut = await call('POST', '/rest/v1/saves', { token: A.token, prefer: 'resolution=merge-duplicates,return=representation', body: { data: { level: 4 }, updated_at: '2099-01-01T00:00:00Z' } });
    ok(fut.body[0] && fut.body[0].updated_at < '2099', 'a clock far ahead is cut back', fut.body);
    // 0002: a save that sets the hunter back is skipped like an older one; a replaced save is kept in saves_history
    await svc('DELETE', '/rest/v1/saves?user_id=eq.' + A.id);
    const at = s => new Date(Date.now() + s * 1000).toISOString();
    const put = (data, when) => call('POST', '/rest/v1/saves', { token: A.token, prefer: 'resolution=merge-duplicates,return=representation', body: { data, updated_at: when } });
    const p1 = await put({ level: 5, created: '2026-12-01', gold: 50 }, at(-30));
    ok(p1.status === 201 && p1.body[0] && p1.body[0].data.level === 5, 'progress guard: level 5 saved', p1.status);
    const p2 = await put({ level: 3, created: '2026-12-01', gold: 60 }, at(0));
    ok((p2.status === 200 || p2.status === 201) && Array.isArray(p2.body) && p2.body.length === 0, 'progress guard: a newer save with a lower level is skipped', p2);
    const p3 = await put({ level: 5, created: '2026-12-20', gold: 70 }, at(1));
    ok((p3.status === 200 || p3.status === 201) && Array.isArray(p3.body) && p3.body.length === 0, 'progress guard: a younger hunter (a new Awakening) is skipped', p3);
    const p4 = await put({ level: 6, created: '2026-12-01', gold: 80 }, at(2));
    // (the real database answers 200 when an upsert only updated, 201 when it inserted)
    ok((p4.status === 200 || p4.status === 201) && p4.body[0] && p4.body[0].data.level === 6, 'progress guard: a higher level is saved', p4);
    // the first replaced save (level 3, replaced by the "clock far ahead" one above) is kept; within 2 hours no second copy
    const hist = await svc('GET', '/rest/v1/saves_history?select=data,updated_at&user_id=eq.' + A.id);
    ok(Array.isArray(hist.body) && hist.body.length === 1 && hist.body[0].data.level === 3, 'saves_history keeps the replaced save, at most one copy per 2 hours', hist.body);
    const hRead = await call('GET', '/rest/v1/saves_history?select=*', { token: A.token });
    ok(hRead.status >= 400 || (Array.isArray(hRead.body) && hRead.body.length === 0), 'the phone cannot read saves_history', hRead.status);
    const hAnon = await call('GET', '/rest/v1/saves_history?select=*');
    ok(hAnon.status >= 400 || (Array.isArray(hAnon.body) && hAnon.body.length === 0), 'anon cannot read saves_history', hAnon.status);
    // anon: either refused outright, or an empty list; never a row
    const none = r => r.status >= 400 || (Array.isArray(r.body) && r.body.length === 0);
    const an1 = await call('GET', '/rest/v1/saves?select=*');
    ok(none(an1), 'anon reads no saves', an1);
    ok((await call('POST', '/rest/v1/saves', { body: { data: {} } })).status >= 400, 'anon cannot write a save');

    // plan
    const pl = await call('POST', '/rest/v1/plan', { token: A.token, prefer: 'resolution=merge-duplicates,return=representation', body: { data: { v: 1, quests: [] } } });
    ok(pl.status === 201, 'the plan is saved', pl.status);

    // Health from the Shortcut
    const key = crypto.randomBytes(16).toString('hex');
    ok((await call('POST', '/rest/v1/rpc/set_shortcut_key', { body: { key_hash: sha(key) } })).status >= 400, 'anon cannot set a Shortcut key');
    const sk = await call('POST', '/rest/v1/rpc/set_shortcut_key', { token: A.token, body: { key_hash: sha(key) } });
    ok(sk.status === 200 && sk.body === 'ok', 'set the Shortcut key', sk);
    const today = new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10);
    const ph = await call('POST', '/rest/v1/rpc/post_health', { body: { key, day: today, steps: 4200, sleep_min: 430, workout_min: null, mindful_min: 5 } });
    ok(ph.status === 200 && ph.body === 'ok', 'the Shortcut posts with the anon key', ph);
    await call('POST', '/rest/v1/rpc/post_health', { body: { key, day: today, steps: 6100 } });
    const hr = await call('GET', '/rest/v1/health?select=*&day=gte.' + today + '&order=day.asc', { token: A.token });
    ok(hr.body.length === 1 && hr.body[0].steps === 6100 && hr.body[0].sleep_min === 430 && hr.body[0].mindful_min === 5, 'nulls keep the old numbers', hr.body);
    await call('POST', '/rest/v1/rpc/post_health', { body: { key, day: today, steps: 3000, sleep_min: 400 } });
    const hr2 = await call('GET', '/rest/v1/health?select=*&day=gte.' + today + '&order=day.asc', { token: A.token });
    ok(hr2.body.length === 1 && hr2.body[0].steps === 6100 && hr2.body[0].sleep_min === 400, 'steps only go up within a day (a later run with fewer keeps 6100); sleep is replaced', hr2.body);
    ok((await call('POST', '/rest/v1/rpc/post_health', { body: { key: 'wrong-' + key, day: today, steps: 1 } })).status >= 400, 'a wrong key is refused');
    ok((await call('POST', '/rest/v1/rpc/post_health', { body: { key, day: '2020-01-01', steps: 1 } })).status >= 400, 'an old day is refused');
    ok((await call('POST', '/rest/v1/rpc/post_health', { body: { key, day: today, steps: -5 } })).status >= 400, 'a negative number is refused');
    ok((await call('POST', '/rest/v1/health', { token: A.token, body: { day: today, steps: 1 } })).status >= 400, 'the phone cannot write Health directly');
    const an2 = await call('GET', '/rest/v1/health?select=*');
    ok(none(an2), 'anon reads no Health', an2);
    const keysRead = await call('GET', '/rest/v1/shortcut_keys?select=*', { token: A.token });
    ok(keysRead.status >= 400 || (Array.isArray(keysRead.body) && keysRead.body.length === 0), 'Shortcut keys cannot be read', keysRead.status);

    // push subscriptions
    const sub = { endpoint: 'https://push.example/' + tag, p256dh: 'p', auth: 'a', ua: 'test' };
    ok((await call('POST', '/rest/v1/push_subs', { token: A.token, prefer: 'resolution=merge-duplicates', body: sub })).status === 201, 'save a push subscription');
    const an3 = await call('GET', '/rest/v1/push_subs?select=endpoint');
    ok(none(an3), 'anon reads no subscriptions', an3);
    ok((await call('DELETE', '/rest/v1/push_subs?endpoint=eq.' + encodeURIComponent(sub.endpoint), { token: A.token })).status === 204, 'delete it');

    // the reminder function: refused without the secret; a dry run lists what is due and sends nothing
    const fn = URL + '/functions/v1/remind';
    const r0 = await fetch(fn, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    ok(r0.status === 401, 'remind refuses a call without the secret', r0.status);
    if (E.CRON_SECRET) {
      // the "clock far ahead" save above is stored at now + 5 minutes, so a new save now would be older and skipped: clear it first
      await svc('DELETE', '/rest/v1/saves?user_id=eq.' + A.id);
      await call('POST', '/rest/v1/saves', { token: A.token, prefer: 'resolution=merge-duplicates', body: { data: { remind: { dq: true, dqAt: new Date(Date.now() + 2 * 3600e3 - 5 * 60e3).toISOString().slice(11, 16) } }, updated_at: new Date().toISOString() } });
      const dry = async () => { const r = await fetch(fn, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-cron-secret': E.CRON_SECRET }, body: JSON.stringify({ dry: true }) }); const j = await r.json().catch(() => ({})); return { status: r.status, mine: Array.isArray(j.due) ? j.due.filter(d => String(d.key).indexOf(A.id) >= 0).map(d => d.key) : null }; };
      const r1 = await dry();
      ok(r1.status === 200 && r1.mine && r1.mine.indexOf('dq:' + A.id + ':' + today) >= 0, 'a dry run of remind finds the Daily Quest due 5 minutes ago', r1);
      // the evening check on a day the app was not opened (the save is from yesterday, nothing logged today); then switched off
      const hm5 = new Date(Date.now() + 2 * 3600e3 - 5 * 60e3).toISOString().slice(11, 16);
      const yday = new Date(Date.now() - 22 * 3600e3).toISOString();
      await svc('DELETE', '/rest/v1/saves?user_id=eq.' + A.id);
      await call('POST', '/rest/v1/saves', { token: A.token, prefer: 'resolution=merge-duplicates', body: { data: { level: 1, remind: { dq: false, eve: true, eveAt: hm5, routines: true }, log: {} }, updated_at: yday } });
      const r2 = await dry();
      ok(r2.status === 200 && r2.mine && r2.mine.indexOf('eve:' + A.id + ':' + today) >= 0 && !r2.mine.some(k => /^dq:/.test(k)), 'remind: the evening check comes on a day the app was not opened; the Daily Quest reminder switched off stays quiet', r2);
      await svc('DELETE', '/rest/v1/saves?user_id=eq.' + A.id);
      await call('POST', '/rest/v1/saves', { token: A.token, prefer: 'resolution=merge-duplicates', body: { data: { level: 1, remind: { dq: false, eve: false, eveAt: hm5, routines: true }, log: {} }, updated_at: yday } });
      const r3 = await dry();
      ok(r3.status === 200 && r3.mine && r3.mine.length === 0, 'remind: the evening check switched off stays quiet', r3);
      const sentRows = await svc('GET', '/rest/v1/sent?select=key&key=like.*' + A.id + '*');
      ok(Array.isArray(sentRows.body) && sentRows.body.length === 0, 'the dry runs marked nothing as sent', sentRows.body);
    } else console.log('SKIP remind dry run (CRON_SECRET not in .env.local)');
    ok((await call('POST', '/rest/v1/rpc/ping', { body: {} })).status === 200, 'the wake-up ping works with the anon key');
  } catch (e) {
    fail++; console.log('FAIL ' + e.message);
  } finally {
    if (A) {
      await svc('DELETE', '/rest/v1/push_subs?user_id=eq.' + A.id);
      // the timer (every 5 minutes) may have run during the test and marked a reminder of the temporary login (nothing arrives: it has no phone)
      await svc('DELETE', '/rest/v1/sent?key=like.*' + A.id + '*');
      const d = await svc('DELETE', '/auth/v1/admin/users/' + A.id);
      console.log('temporary login removed: ' + d.status);
      let left = 0;
      for (const t of ['saves', 'saves_history', 'plan', 'health', 'shortcut_keys', 'push_subs']) {
        const r = await svc('GET', '/rest/v1/' + t + '?select=user_id&user_id=eq.' + A.id);
        left += Array.isArray(r.body) ? r.body.length : 0;
      }
      const us = await svc('GET', '/auth/v1/admin/users?page=1&per_page=100');
      const testUsers = ((us.body && us.body.users) || []).filter(u => /^lrpg-test-/.test(String(u.email))).length;
      ok(left === 0 && testUsers === 0, 'nothing of the test is left (rows ' + left + ', test logins ' + testUsers + ')');
    }
  }
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
