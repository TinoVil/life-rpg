// Checks the pretend server (tools/pretend-server.cjs) and the reminder rules (supabase/functions/remind/due.ts).
// node tools/test-pretend.cjs        (all in memory; no real database)
'use strict';
const path = require('path');
const { pathToFileURL } = require('url');
const P = require('./pretend-server.cjs');
const { check: checkPlan } = require('./seed-plan.cjs');
let pass = 0, fail = 0;
const ok = (c, name, got) => { if (c) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name + (got !== undefined ? ' -> ' + JSON.stringify(got).slice(0, 300) : '')); } };

(async () => {
  const s = await P.start();
  async function call(method, p, { token, key = s.anonKey, body, prefer } = {}) {
    const h = { 'Content-Type': 'application/json' };
    if (key) h.apikey = key;
    h.Authorization = 'Bearer ' + (token || key);
    if (prefer) h.Prefer = prefer;
    const r = await fetch(s.url + p, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) });
    const t = await r.text(); let j; try { j = t ? JSON.parse(t) : null; } catch { j = t; }
    return { status: r.status, body: j, headers: r.headers };
  }
  try {
    // ---- sign-in with the pasted link
    const A = s.makeUser('a@example.com'), B = s.makeUser('b@example.com');
    const bad = await call('POST', '/auth/v1/verify', { body: { type: 'magiclink', token_hash: 'nope' } });
    ok(bad.status === 403, 'a wrong link is refused', bad.status);
    const va = await call('POST', '/auth/v1/verify', { body: { type: 'magiclink', token_hash: A.tokenHash } });
    ok(va.status === 200 && va.body.access_token && va.body.refresh_token && va.body.user.id === A.id, 'the link signs in', va.body);
    const again = await call('POST', '/auth/v1/verify', { body: { type: 'magiclink', token_hash: A.tokenHash } });
    ok(again.status === 403, 'a link works once', again.status);
    const vb = await call('POST', '/auth/v1/verify', { body: { type: 'email', token_hash: B.tokenHash } });
    let ta = va.body.access_token, ra = va.body.refresh_token; const tb = vb.body.access_token;
    const me = await call('GET', '/auth/v1/user', { token: ta });
    ok(me.status === 200 && me.body.email === 'a@example.com', 'who am I');
    const noKey = await call('GET', '/rest/v1/saves?select=*', { key: null, token: ta });
    ok(noKey.status === 401, 'no apikey: refused', noKey.status);
    const opt = await fetch(s.url + '/rest/v1/saves', { method: 'OPTIONS' });
    ok(opt.status === 204 && opt.headers.get('access-control-allow-origin') === '*' && /prefer/.test(opt.headers.get('access-control-allow-headers')), 'CORS preflight');

    // ---- saves: own row, newer wins, clock cut back
    const t1 = new Date(Date.now() - 60e3).toISOString(), t0 = new Date(Date.now() - 120e3).toISOString();
    const up = await call('POST', '/rest/v1/saves', { token: ta, prefer: 'resolution=merge-duplicates,return=representation', body: { data: { level: 3 }, updated_at: t1 } });
    ok(up.status === 201 && up.body.length === 1 && up.body[0].user_id === A.id && up.body[0].data.level === 3, 'save without user_id gets my id', up.body);
    const older = await call('POST', '/rest/v1/saves', { token: ta, prefer: 'resolution=merge-duplicates,return=representation', body: { data: { level: 1 }, updated_at: t0 } });
    ok(older.status === 201 && older.body.length === 0, 'an older save is skipped', older.body);
    const g = await call('GET', '/rest/v1/saves?select=data,updated_at', { token: ta });
    ok(g.body.length === 1 && g.body[0].data.level === 3 && g.body[0].updated_at === t1 && g.body[0].user_id === undefined, 'read back: newer kept, only the columns asked', g.body);
    const future = await call('POST', '/rest/v1/saves', { token: ta, prefer: 'resolution=merge-duplicates,return=representation', body: { data: { level: 4 }, updated_at: '2099-01-01T00:00:00Z' } });
    ok(future.body[0].updated_at < '2099', 'a clock far ahead is cut back', future.body);
    const dup = await call('POST', '/rest/v1/saves', { token: ta, body: { data: {} } });
    ok(dup.status === 409, 'insert without merge on an existing row: 409', dup.status);
    const other = await call('GET', '/rest/v1/saves?select=*', { token: tb });
    ok(Array.isArray(other.body) && other.body.length === 0, 'another login sees nothing');
    const steal = await call('POST', '/rest/v1/saves', { token: tb, prefer: 'resolution=merge-duplicates', body: { user_id: A.id, data: {} } });
    ok(steal.status === 403, 'another login cannot write my row', steal.status);
    // the rules of 0002_save_safety.sql: nothing sets the hunter back, even with a newer time stamp
    const B0 = await call('POST', '/rest/v1/saves', { token: tb, prefer: 'resolution=merge-duplicates,return=representation', body: { data: { level: 5, created: '2026-12-20' }, updated_at: new Date(Date.now() - 30e3).toISOString() } });
    ok(B0.status === 201 && B0.body.length === 1, 'save at level 5', B0.body);
    const lower = await call('POST', '/rest/v1/saves', { token: tb, prefer: 'resolution=merge-duplicates,return=representation', body: { data: { level: 4, created: '2026-12-20' }, updated_at: new Date(Date.now() - 20e3).toISOString() } });
    ok(lower.status === 201 && lower.body.length === 0, 'a newer save with a lower level is skipped', lower.body);
    const younger = await call('POST', '/rest/v1/saves', { token: tb, prefer: 'resolution=merge-duplicates,return=representation', body: { data: { level: 6, created: '2026-12-23' }, updated_at: new Date(Date.now() - 10e3).toISOString() } });
    ok(younger.status === 201 && younger.body.length === 0, 'a newer save of a younger hunter (a new Awakening) is skipped', younger.body);
    const higher = await call('POST', '/rest/v1/saves', { token: tb, prefer: 'resolution=merge-duplicates,return=representation', body: { data: { level: 6, created: '2026-12-20' }, updated_at: new Date(Date.now() - 5e3).toISOString() } });
    ok(higher.status === 201 && higher.body.length === 1 && s.db.saves.get(B.id).data.level === 6, 'a newer save further on is taken', higher.body);
    const anonR = await call('GET', '/rest/v1/saves?select=*');
    ok(Array.isArray(anonR.body) && anonR.body.length === 0, 'anon reads nothing');
    const anonW = await call('POST', '/rest/v1/saves', { body: { data: {} } });
    ok(anonW.status === 401, 'anon cannot write', anonW.status);

    // ---- plan
    await call('POST', '/rest/v1/plan', { token: ta, prefer: 'resolution=merge-duplicates', body: { data: { v: 1, quests: [] }, updated_at: new Date().toISOString() } });
    const pl = await call('GET', '/rest/v1/plan?select=data,updated_at', { token: ta });
    ok(pl.body.length === 1 && pl.body[0].data.v === 1, 'plan saved and read');

    // ---- Health from the Shortcut
    const key = 'k-' + 'x'.repeat(30);
    const sk0 = await call('POST', '/rest/v1/rpc/set_shortcut_key', { body: { key_hash: s.sha(key) } });
    ok(sk0.status === 401, 'anon cannot set a Shortcut key', sk0.status);
    const sk = await call('POST', '/rest/v1/rpc/set_shortcut_key', { token: ta, body: { key_hash: s.sha(key) } });
    ok(sk.status === 200 && sk.body === 'ok', 'set the Shortcut key', sk.body);
    const today = new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10);
    const ph = await call('POST', '/rest/v1/rpc/post_health', { body: { key, day: today, steps: 4200, sleep_min: 430, workout_min: null, mindful_min: 5 } });
    ok(ph.status === 200 && ph.body === 'ok', 'the Shortcut posts with the anon key', ph);
    const ph2 = await call('POST', '/rest/v1/rpc/post_health', { body: { key, day: today, steps: 6100 } });
    ok(ph2.status === 200, 'a second post');
    const hr = await call('GET', '/rest/v1/health?select=*&day=gte.' + today + '&order=day.asc', { token: ta });
    ok(hr.body.length === 1 && hr.body[0].steps === 6100 && hr.body[0].sleep_min === 430 && hr.body[0].mindful_min === 5 && hr.body[0].workout_min === null, 'nulls keep the old numbers', hr.body);
    await call('POST', '/rest/v1/rpc/post_health', { body: { key, day: today, steps: 3000, sleep_min: 400 } });
    const hr2 = await call('GET', '/rest/v1/health?select=*&day=gte.' + today, { token: ta });
    ok(hr2.body[0].steps === 6100 && hr2.body[0].sleep_min === 400, 'fewer steps later the same day keep the higher number; sleep is replaced', hr2.body);
    ok((await call('GET', '/rest/v1/health?select=*', { token: tb })).body.length === 0, 'another login sees no Health');
    ok((await call('POST', '/rest/v1/rpc/post_health', { body: { key: 'wrong-key-wrong-key', day: today, steps: 1 } })).status === 400, 'a wrong key is refused');
    ok((await call('POST', '/rest/v1/rpc/post_health', { body: { key, day: '2020-01-01', steps: 1 } })).status === 400, 'an old day is refused');
    ok((await call('POST', '/rest/v1/rpc/post_health', { body: { key, day: today, steps: -5 } })).status === 400, 'a negative number is refused');
    ok((await call('POST', '/rest/v1/health', { token: ta, body: { day: today, steps: 1 } })).status === 403, 'the phone cannot write Health directly');
    await call('POST', '/rest/v1/rpc/set_shortcut_key', { token: ta, body: { key_hash: s.sha('a-new-key-a-new-key') } });
    ok((await call('POST', '/rest/v1/rpc/post_health', { body: { key, day: today, steps: 1 } })).status === 400, 'a replaced key stops working');

    // ---- push subscriptions
    const sub = { endpoint: 'https://push.example/abc', p256dh: 'p', auth: 'a', ua: 'test' };
    ok((await call('POST', '/rest/v1/push_subs', { token: ta, prefer: 'resolution=merge-duplicates', body: sub })).status === 201, 'save the push subscription');
    ok((await call('POST', '/rest/v1/push_subs', { token: ta, prefer: 'resolution=merge-duplicates', body: sub })).status === 201, 'saving it again is fine');
    ok((await call('POST', '/rest/v1/push_subs', { token: tb, prefer: 'resolution=merge-duplicates', body: sub })).status === 403, 'another login cannot take it');
    ok((await call('DELETE', '/rest/v1/push_subs?endpoint=eq.' + encodeURIComponent(sub.endpoint), { token: ta })).status === 204 && s.db.subs.size === 0, 'delete it');
    ok((await call('GET', '/rest/v1/shortcut_keys?select=*', { token: ta })).status === 403, 'Shortcut keys cannot be read');

    // ---- expired login, refresh, offline, busy
    s.db.expire(A.id);
    const ex = await call('GET', '/rest/v1/saves?select=*', { token: ta });
    ok(ex.status === 401 && /expired/.test(ex.body.message), 'an expired login gets 401', ex.body);
    const rf = await call('POST', '/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: ra } });
    ok(rf.status === 200 && rf.body.access_token && rf.body.refresh_token !== ra, 'refresh gives a new session');
    ok((await call('POST', '/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: ra } })).status === 400, 'an old refresh token works once');
    ta = rf.body.access_token; ra = rf.body.refresh_token;
    ok((await call('GET', '/rest/v1/saves?select=*', { token: ta })).status === 200, 'the new token works');
    const tbRf = vb.body.refresh_token;
    s.db.end(B.id);
    ok((await call('POST', '/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: tbRf } })).status === 400, 'a login that ended: refresh is refused');
    s.db.busy = true;
    ok((await call('GET', '/rest/v1/saves?select=*', { token: ta })).status === 503, 'busy: 503');
    s.db.busy = false; s.db.offline = true;
    let threw = false;
    try { await fetch(s.url + '/rest/v1/saves', { headers: { apikey: s.anonKey } }); } catch { threw = true; }
    ok(threw, 'offline: the call fails like no signal');
    s.db.offline = false;
    ok((await call('GET', '/rest/v1/saves?select=*', { token: ta })).status === 200, 'back online');
    ok(s.db.log.length > 20, 'requests are logged');
  } finally { await s.close(); }

  // ---- the plan check of seed-plan
  ok(checkPlan({ v: 1, quests: [{ id: 'a', kind: 'tap', stat: 'STR', slot: 'am' }] }).length === 0, 'a small plan is accepted');
  ok(checkPlan({ v: 1, quests: [{ id: 'a', kind: 'count', stat: 'STR', slot: 'am', goal: { E: 1 } }] }).length > 0, 'a count without every rank is refused');
  ok(checkPlan({ v: 1, quests: [{ id: 'a', kind: 'tap', stat: 'STR', slot: 'am' }], routines: [{ id: 'a', cover: 'x', time: '20:00' }] }).length > 0, 'an id used twice is refused');

  // ---- reminder rules
  const { dueFor } = await import(pathToFileURL(path.join(__dirname, '..', 'supabase', 'functions', 'remind', 'due.ts')).href);
  const at = (date, hhmm) => new Date(date + 'T' + hhmm + ':00+02:00');
  const base = { day: '2026-12-28', remind: { dq: true, dqAt: '07:00', eve: true, eveAt: '20:00', routines: true },
    routines: [{ id: 'r1', cover: 'Night routine', days: [0, 1, 2, 3, 4, 5, 6], time: '21:30' }, { id: 'r2', cover: 'Monday morning', days: [1], time: '07:30' }],
    log: {} };
  const keys = (d) => d.map(x => x.key.split(':')[0] + (x.key.split(':')[2] && x.key.split(':')[0] === 'rt' ? ':' + x.key.split(':')[2] : '')).sort().join(',');
  // 2026-12-28 is a Monday
  ok(keys(dueFor('u', base, null, at('2026-12-28', '07:05'))) === 'dq', '07:05 Monday: the Daily Quest only', dueFor('u', base, null, at('2026-12-28', '07:05')));
  ok(keys(dueFor('u', base, null, at('2026-12-28', '07:40'))) === 'dq,rt:r2', '07:40 Monday: also the Monday routine');
  ok(keys(dueFor('u', base, null, at('2026-12-29', '07:40'))) === 'dq', '07:40 Tuesday: no Monday routine');
  ok(keys(dueFor('u', base, null, at('2026-12-28', '08:30'))) === '', '08:30: nothing (more than 60 minutes late)');
  ok(dueFor('u', base, null, at('2026-12-28', '07:05'))[0].key === 'dq:u:2026-12-28', 'key holds user and day');
  ok(keys(dueFor('u', base, at('2026-12-28', '12:00').toISOString(), at('2026-12-28', '20:10'))) === 'eve', '20:10, saved today, minimum not cleared: evening check');
  const ev = dueFor('u', base, at('2026-12-28', '12:00').toISOString(), at('2026-12-28', '20:10'))[0];
  ok(ev.body === '[System] Minimum quest not cleared. 4 hours left.', 'evening text', ev.body);
  ok(keys(dueFor('u', Object.assign({}, base, { log: { '2026-12-28': { min: true } } }), at('2026-12-28', '12:00').toISOString(), at('2026-12-28', '20:10'))) === '', 'minimum cleared: no evening check');
  ok(keys(dueFor('u', base, at('2026-12-27', '12:00').toISOString(), at('2026-12-28', '20:10'))) === 'eve', 'the app not opened today: the evening check still comes (System Audit, 23 Dec)');
  ok(keys(dueFor('u', Object.assign({}, base, { remind: { eveAt: '23:50' }, routines: [] }), null, at('2026-12-29', '00:10'))) === '', 'no evening check after midnight for the day before');
  ok(keys(dueFor('u', Object.assign({}, base, { remind: { eve: false } }), null, at('2026-12-28', '20:10'))) === '', 'evening check switched off: nothing');
  ok(keys(dueFor('u', Object.assign({}, base, { remind: { routines: false } }), null, at('2026-12-28', '21:35'))) === '', 'routine reminders switched off: nothing');
  ok(keys(dueFor('u', base, null, at('2026-12-28', '21:35'))) === 'rt:r1', '21:35: the nightly routine');
  ok(dueFor('u', base, null, at('2026-12-28', '21:35'))[0].body === '[System] Routine: Night routine', 'routine text has the cover name only');
  const done = Object.assign({}, base, { routines: [Object.assign({}, base.routines[0], { done: true })] });
  ok(keys(dueFor('u', done, null, at('2026-12-28', '21:35'))) === '', 'a routine done today is not reminded');
  const late = Object.assign({}, base, { remind: { dqAt: '23:50' }, routines: [] });
  const mid = dueFor('u', late, null, at('2026-12-29', '00:05'));
  ok(mid.length === 1 && mid[0].key === 'dq:u:2026-12-28', 'a reminder at 23:50 is still sent by the run just after midnight, for that day', mid);
  ok(dueFor('u', Object.assign({}, base, { remind: { dq: false, eve: false, routines: false } }), null, at('2026-12-28', '07:40')).length === 0, 'everything off: nothing');
  ok(dueFor('u', {}, null, at('2026-12-28', '07:01')).length === 1, 'an empty save gets the defaults (Daily Quest at 07:00)');

  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('ERROR', e); process.exit(1); });
