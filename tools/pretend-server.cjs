// An in-memory pretend Supabase for tests without a real database: the auth (GoTrue) and REST (PostgREST)
// calls that js/store.js makes, with the same rules as supabase/migrations/0001_liferpg.sql.
//   const P = require('./pretend-server.cjs'); const srv = await P.start();
//   srv.url, srv.anonKey, srv.makeUser(email) -> { id, tokenHash }, srv.db, await srv.close()
// Test switches: srv.db.offline = true (every connection is dropped, like no signal),
//   srv.db.busy = true (503), srv.db.expire(userIdOrEmail) (its access tokens expire; refresh still works),
//   srv.db.end(userIdOrEmail) (the login ends: access tokens expire and refresh is refused),
//   srv.db.delay = ms (every answer comes that much later), srv.db.beforeSave = fn(userId) (runs just before a save is
//   stored, for example to let "another device" save first). Rules of 0002_save_safety.sql: a save with a lower level or a
//   younger hunter is skipped like an older one; Health steps only go up within a day.
'use strict';
const http = require('http');
const crypto = require('crypto');

const ANON = 'pretend-anon-key';
const uuid = () => crypto.randomUUID();
const rnd = () => crypto.randomBytes(18).toString('hex');
const sha = s => crypto.createHash('sha256').update(String(s), 'utf8').digest('hex');
const saToday = () => new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10);
function addDays(d, n) { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }

function start(port) {
  const db = {
    users: new Map(),          // id -> { id, email }
    links: new Map(),          // token_hash -> user id (one use)
    access: new Map(),         // access token -> { user, exp }
    refresh: new Map(),        // refresh token -> user id
    saves: new Map(),          // user id -> { user_id, data, updated_at }
    plan: new Map(),
    health: new Map(),         // user id + '|' + day -> row
    keys: new Map(),           // key_hash -> user id
    subs: new Map(),           // endpoint -> row
    offline: false, busy: false, delay: 0, beforeSave: null,
    guard: true,               // false: the rules of 0002 are off (to show the app protects the save by itself)
    log: [],                   // every request: { method, path, status }
    expire(u) {
      const id = db.users.has(u) ? u : ([...db.users.values()].find(x => x.email === u) || {}).id;
      for (const [t, a] of db.access) if (a.user === id) a.exp = 0;
    },
    end(u) {
      const id = db.users.has(u) ? u : ([...db.users.values()].find(x => x.email === u) || {}).id;
      db.expire(id);
      for (const [t, x] of db.refresh) if (x === id) db.refresh.delete(t);
    }
  };

  function session(userId) {
    const access_token = 'at-' + rnd(), refresh_token = 'rt-' + rnd();
    db.access.set(access_token, { user: userId, exp: Date.now() + 3600e3 });
    db.refresh.set(refresh_token, userId);
    const u = db.users.get(userId);
    return { access_token, refresh_token, expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, token_type: 'bearer', user: { id: u.id, email: u.email, aud: 'authenticated', role: 'authenticated' } };
  }
  function makeUser(email) {
    email = String(email).toLowerCase();
    let u = [...db.users.values()].find(x => x.email === email);
    if (!u) { u = { id: uuid(), email }; db.users.set(u.id, u); }
    const tokenHash = 'th-' + rnd();
    db.links.set(tokenHash, u.id);
    return { id: u.id, tokenHash };
  }

  // who is calling: { role: 'anon' } | { role: 'authenticated', user } | { error: 401 }
  function caller(req) {
    if (req.headers.apikey !== ANON) return { error: 401, body: { message: 'No API key found in request', hint: 'No `apikey` request header or url param was found.' } };
    const a = String(req.headers.authorization || '');
    const tok = a.startsWith('Bearer ') ? a.slice(7) : ANON;
    if (tok === ANON) return { role: 'anon' };
    const s = db.access.get(tok);
    if (!s) return { error: 401, body: { code: 'PGRST301', message: 'JWT could not be decoded' } };
    if (s.exp < Date.now()) return { error: 401, body: { code: 'PGRST301', message: 'JWT expired' } };
    return { role: 'authenticated', user: s.user };
  }

  function pick(row, select) {
    if (!select || select === '*') return Object.assign({}, row);
    const o = {};
    for (const c of select.split(',').map(s => s.trim()).filter(Boolean)) o[c] = row[c];
    return o;
  }
  function filters(qs) {
    const f = [];
    for (const [k, v] of qs) {
      if (['select', 'order', 'limit', 'on_conflict'].includes(k)) continue;
      const m = /^(eq|gte|lte|gt|lt|neq)\.(.*)$/.exec(v);
      if (m) f.push([k, m[1], decodeURIComponent(m[2])]);
    }
    return row => f.every(([k, op, val]) => {
      const x = row[k] == null ? null : String(row[k]);
      if (op === 'eq') return x === val;
      if (op === 'neq') return x !== val;
      if (x == null) return false;
      return op === 'gte' ? x >= val : op === 'lte' ? x <= val : op === 'gt' ? x > val : x < val;
    });
  }
  const pgErr = (code, message) => ({ code, details: null, hint: null, message });

  // saves and plan: own rows only; the newer updated_at wins; a clock far ahead is cut back (as keep_newer);
  // saves: a lower level or a younger hunter is skipped too (as keep_progress)
  const lvl = d => (d && /^[0-9]{1,6}$/.test(String(d.level)) ? Number(d.level) : null);
  const born = d => (d && /^\d{4}-\d{2}-\d{2}$/.test(String(d.created)) ? d.created : null);
  function upsertDoc(table, who, rows, merge) {
    const out = [];
    if (table === 'saves' && typeof db.beforeSave === 'function') { const f = db.beforeSave; db.beforeSave = null; f(who); }
    for (const r of rows) {
      const uid = r.user_id || who;
      if (uid !== who) return { status: 403, body: pgErr('42501', 'new row violates row-level security policy for table "' + table + '"') };
      const cap = new Date(Date.now() + 5 * 60e3).toISOString();
      let at = r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString();
      if (at > cap) at = cap;
      const old = db[table].get(uid);
      if (old && !merge) return { status: 409, body: pgErr('23505', 'duplicate key value violates unique constraint "' + table + '_pkey"') };
      if (old && at < old.updated_at) continue;   // skipped: the stored one is newer
      if (old && table === 'saves' && db.guard) {
        const ol = lvl(old.data), nl = lvl(r.data), ob = born(old.data), nb = born(r.data);
        if (ol != null && nl != null && nl < ol) continue;   // skipped: it would set the level back
        if (ob && nb && nb > ob) continue;                   // skipped: a younger hunter (a new Awakening)
      }
      const row = { user_id: uid, data: r.data == null ? {} : r.data, updated_at: at };
      db[table].set(uid, row); out.push(row);
    }
    return { status: 201, rows: out };
  }

  function rpc(name, c, body) {
    if (name === 'post_health') {
      const { key, day } = body || {};
      const uid = key && String(key).length >= 16 ? db.keys.get(sha(key)) : null;
      if (!uid) return { status: 400, body: pgErr('P0001', 'unknown key') };
      const t = saToday();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(day || '')) || day < addDays(t, -7) || day > addDays(t, 1)) return { status: 400, body: pgErr('22023', 'day out of range') };
      const nums = ['steps', 'sleep_min', 'workout_min', 'mindful_min'];
      for (const n of nums) {
        const v = body[n];
        if (v == null) continue;
        if (!Number.isInteger(v)) return { status: 400, body: pgErr('22P02', 'invalid input syntax for type integer') };
        if (v < 0 || v > (n === 'steps' ? 200000 : 1440)) return { status: 400, body: pgErr('22023', 'number out of range') };
      }
      const k = uid + '|' + day;
      const old = db.health.get(k) || { user_id: uid, day, steps: null, sleep_min: null, workout_min: null, mindful_min: null };
      const row = Object.assign({}, old, { at: new Date().toISOString() });
      for (const n of nums) if (body[n] != null) row[n] = body[n];
      if (old.steps != null && body.steps != null && body.steps < old.steps) row.steps = old.steps;   // steps only go up within a day
      db.health.set(k, row);
      return { status: 200, body: 'ok' };
    }
    if (name === 'set_shortcut_key') {
      if (c.role !== 'authenticated') return { status: 401, body: pgErr('42501', 'permission denied for function set_shortcut_key') };
      const h = body && body.key_hash;
      if (!/^[0-9a-f]{64}$/.test(String(h || ''))) return { status: 400, body: pgErr('22023', 'bad key hash') };
      for (const [kh, u] of db.keys) if (u === c.user) db.keys.delete(kh);
      db.keys.set(h, c.user);
      return { status: 200, body: 'ok' };
    }
    if (name === 'ping') return { status: 200, body: new Date().toISOString() };
    return { status: 404, body: pgErr('PGRST202', 'Could not find the function public.' + name) };
  }

  function handle(req, url, body) {
    const p = url.pathname;
    // ---- auth (GoTrue)
    if (p.startsWith('/auth/v1/')) {
      if (req.headers.apikey !== ANON) return { status: 401, body: { message: 'No API key found in request' } };
      if (p === '/auth/v1/verify' && req.method === 'POST') {
        const uid = body && db.links.get(body.token_hash);
        if (!uid || !['magiclink', 'email'].includes(body.type)) return { status: 403, body: { code: 403, error_code: 'otp_expired', msg: 'Email link is invalid or has expired' } };
        db.links.delete(body.token_hash);
        return { status: 200, body: session(uid) };
      }
      if (p === '/auth/v1/token' && req.method === 'POST' && url.searchParams.get('grant_type') === 'refresh_token') {
        const uid = body && db.refresh.get(body.refresh_token);
        if (!uid) return { status: 400, body: { error: 'invalid_grant', error_description: 'Invalid Refresh Token: Refresh Token Not Found' } };
        db.refresh.delete(body.refresh_token);
        return { status: 200, body: session(uid) };
      }
      if (p === '/auth/v1/user' && req.method === 'GET') {
        const c = caller(req);
        if (c.role !== 'authenticated') return { status: 401, body: { code: 401, error_code: 'bad_jwt', msg: 'invalid JWT' } };
        const u = db.users.get(c.user);
        return { status: 200, body: { id: u.id, email: u.email, aud: 'authenticated', role: 'authenticated' } };
      }
      if (p === '/auth/v1/logout' && req.method === 'POST') {
        const a = String(req.headers.authorization || '').slice(7);
        const s = db.access.get(a);
        if (s) { for (const [t, u] of db.refresh) if (u === s.user) db.refresh.delete(t); db.access.delete(a); }
        return { status: 204 };
      }
      return { status: 404, body: { msg: 'not found' } };
    }
    // ---- REST (PostgREST)
    if (!p.startsWith('/rest/v1/')) return { status: 404, body: { message: 'not found' } };
    const c = caller(req);
    if (c.error) return { status: c.error, body: c.body };
    const name = p.slice('/rest/v1/'.length);
    if (name.startsWith('rpc/')) {
      if (req.method !== 'POST') return { status: 405, body: pgErr('PGRST', 'use POST') };
      return rpc(name.slice(4), c, body || {});
    }
    const prefer = String(req.headers.prefer || '');
    const merge = /resolution=merge-duplicates/.test(prefer);
    const repr = /return=representation/.test(prefer);
    const select = url.searchParams.get('select');
    const match = filters(url.searchParams);

    if (name === 'saves' || name === 'plan') {
      if (req.method === 'GET') {
        if (c.role !== 'authenticated') return { status: 200, body: [] };
        const row = db[name].get(c.user);
        return { status: 200, body: row && match(row) ? [pick(row, select)] : [] };
      }
      if (req.method === 'POST') {
        if (c.role !== 'authenticated') return { status: 401, body: pgErr('42501', 'permission denied for table ' + name) };
        const rows = Array.isArray(body) ? body : [body || {}];
        const r = upsertDoc(name, c.user, rows, merge);
        if (r.body) return r;
        return repr ? { status: 201, body: r.rows.map(x => pick(x, select)) } : { status: 201 };
      }
      if (req.method === 'DELETE') {
        if (c.role !== 'authenticated') return { status: 401, body: pgErr('42501', 'permission denied for table ' + name) };
        const row = db[name].get(c.user);
        if (row && match(row)) db[name].delete(c.user);
        return { status: 204 };
      }
    }
    if (name === 'health') {
      if (req.method !== 'GET') return { status: c.role === 'authenticated' ? 403 : 401, body: pgErr('42501', 'permission denied for table health') };
      if (c.role !== 'authenticated') return { status: 200, body: [] };
      let rows = [...db.health.values()].filter(r => r.user_id === c.user && match(r));
      const ord = url.searchParams.get('order') || 'day.asc';
      rows.sort((a, b) => a.day < b.day ? -1 : a.day > b.day ? 1 : 0);
      if (/\.desc/.test(ord)) rows.reverse();
      const lim = Number(url.searchParams.get('limit')); if (lim > 0) rows = rows.slice(0, lim);
      return { status: 200, body: rows.map(r => pick(r, select)) };
    }
    if (name === 'push_subs') {
      if (c.role !== 'authenticated') return req.method === 'GET' ? { status: 200, body: [] } : { status: 401, body: pgErr('42501', 'permission denied for table push_subs') };
      if (req.method === 'GET') return { status: 200, body: [...db.subs.values()].filter(r => r.user_id === c.user && match(r)).map(r => pick(r, select)) };
      if (req.method === 'POST') {
        const rows = Array.isArray(body) ? body : [body || {}];
        for (const r of rows) {
          if (!r.endpoint || !r.p256dh || !r.auth) return { status: 400, body: pgErr('23502', 'null value in column violates not-null constraint') };
          if (r.user_id && r.user_id !== c.user) return { status: 403, body: pgErr('42501', 'new row violates row-level security policy for table "push_subs"') };
          const old = db.subs.get(r.endpoint);
          if (old && old.user_id !== c.user) return { status: 403, body: pgErr('42501', 'new row violates row-level security policy for table "push_subs"') };
          if (old && !merge) return { status: 409, body: pgErr('23505', 'duplicate key value violates unique constraint "push_subs_pkey"') };
          db.subs.set(r.endpoint, { endpoint: r.endpoint, user_id: c.user, p256dh: r.p256dh, auth: r.auth, ua: r.ua || null, created_at: (old && old.created_at) || new Date().toISOString() });
        }
        return { status: 201 };
      }
      if (req.method === 'DELETE') {
        for (const [e, r] of db.subs) if (r.user_id === c.user && match(r)) db.subs.delete(e);
        return { status: 204 };
      }
    }
    if (name === 'shortcut_keys' || name === 'sent') return { status: c.role === 'authenticated' ? 403 : 401, body: pgErr('42501', 'permission denied for table ' + name) };
    return { status: 404, body: pgErr('PGRST205', 'Could not find the table public.' + name) };
  }

  const cors = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, prefer, x-client-info, accept-profile, content-profile, x-cron-secret',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Max-Age': '600'
  };
  const server = http.createServer((req, res) => {
    if (db.offline) { req.socket.destroy(); return; }
    let raw = '';
    req.on('data', d => { raw += d; });
    req.on('end', () => {
      const url = new URL(req.url, 'http://x');
      let out;
      if (req.method === 'OPTIONS') out = { status: 204 };
      else if (db.busy) out = { status: 503, body: { message: 'Service Unavailable' } };
      else {
        let body = null;
        if (raw) { try { body = JSON.parse(raw); } catch { out = { status: 400, body: pgErr('PGRST102', 'Empty or invalid json') }; } }
        if (!out) { try { out = handle(req, url, body); } catch (e) { out = { status: 500, body: { message: String(e && e.message) } }; } }
      }
      db.log.push({ method: req.method, path: url.pathname + url.search, status: out.status });
      const h = Object.assign({}, cors);
      if (out.body !== undefined) h['Content-Type'] = 'application/json; charset=utf-8';
      const send = () => { res.writeHead(out.status, h); res.end(out.body === undefined ? '' : JSON.stringify(out.body)); };
      // the work is done at once; only the answer is late (a slow signal)
      if (db.delay > 0 && req.method !== 'OPTIONS') setTimeout(send, db.delay); else send();
    });
  });
  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(port || 0, '127.0.0.1', () => {
      const url = 'http://127.0.0.1:' + server.address().port;
      resolve({
        url, anonKey: ANON, makeUser, db, sha,
        close: () => new Promise(r => { server.closeAllConnections && server.closeAllConnections(); server.close(() => r()); })
      });
    });
  });
}

module.exports = { start, ANON };

// node tools/pretend-server.cjs [port]: run it by hand (prints a sign-in link hash for a test login)
if (require.main === module) {
  start(Number(process.argv[2]) || 54321).then(s => {
    const u = s.makeUser('player@example.com');
    console.log('pretend server at ' + s.url + '  anon key: ' + s.anonKey + '  token_hash: ' + u.tokenHash);
  });
}
