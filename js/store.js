/* Life RPG store: the game is saved on the phone first, and copied to the online store (Supabase) when there is a login
   and a signal. Private things (PIN, real names of hidden quests and routines, the Shortcut key) never leave the phone.
   Browser global: window.Store. See CONTRACT.md. */
(function () {
  'use strict';
  var C = window.LRPG_CONFIG || {};
  var params = new URLSearchParams(location.search);
  var DEMO = params.get('demo') === '1';
  var NS = 'lrpg.' + (DEMO ? 'demo.' : (params.get('ns') ? params.get('ns') + '.' : ''));
  var TRANSIENT = ['tab', 'eqSlot', 'eqItem', 'hb', 'td', 'pinOpen', 'pending'];
  var listeners = [];

  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(NS + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { console.error('save failed', e); } },
    del: function (k) { try { localStorage.removeItem(NS + k); } catch (e) { } }
  };
  function emit(type, data) { listeners.forEach(function (f) { try { f(type, data); } catch (e) { console.error(e); } }); }

  /* ---------- the game on the phone ---------- */
  /* meta: at = time of the last change on this phone; n = changes made on this phone (a counter); dirty = a change not online yet;
     base = the time stamp of the online save this phone last saw (loaded or uploaded). If the online save has another stamp,
     another device (or a copy in Safari) saved since: this phone takes that game instead of uploading over it (job 113).
     sentAt = the stamp of the last upload (if its answer was lost, the online save still counts as seen); ended = the login ended. */
  var meta = LS.get('meta', { at: null, dirty: false, lastSync: null, serverAt: null });
  if (meta.base === undefined) { meta.base = meta.serverAt || null; }   // phones from before job 113's tweaks
  meta.n = meta.n || 0;
  function saveMeta() { LS.set('meta', meta); }
  function clean(S) {
    var o = JSON.parse(JSON.stringify(S));
    TRANSIENT.forEach(function (k) { delete o[k]; });
    return o;
  }
  var saveT = null, lastJson = null;
  function save(S, now) {
    var o = clean(S), j = JSON.stringify(o);
    if (j === lastJson) { return false; }
    lastJson = j;
    LS.set('state', o);
    meta.at = new Date(now || Date.now()).toISOString(); meta.n += 1; meta.dirty = true; saveMeta();
    clearTimeout(saveT); saveT = setTimeout(function () { sync(); }, 4000);
    return true;
  }
  function load() { var s = LS.get('state', null); if (s) { lastJson = JSON.stringify(s); } return s; }

  /* ---------- private, phone only ---------- */
  var priv = LS.get('private', { pinHash: null, names: {}, picks: {}, shortcutKey: null });
  priv.names = priv.names || {}; priv.picks = priv.picks || {};
  function savePriv() { LS.set('private', priv); }
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return b.toString(16).padStart(2, '0'); }).join(''); }
  function sha256(text) {
    if (!(window.crypto && crypto.subtle)) { return Promise.reject(new Error('no crypto')); }
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(hex);
  }

  /* ---------- the plan ---------- */
  function plan() { return LS.get('plan', null) || window.EXAMPLE_PLAN; }
  function setPlan(p, at) {
    if (!p || p.v !== 1 || !Array.isArray(p.quests)) { throw new Error('This is not a Life RPG plan.'); }
    LS.set('plan', p); LS.set('planAt', at || new Date().toISOString());
    emit('plan', p);
  }

  /* ---------- the online store ---------- */
  function configured() { return !!(C.url && C.anon); }
  var session = LS.get('session', null);
  var lastError = null;
  function setSession(s) {
    if (s && s.access_token) {
      session = { access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at || Math.floor(Date.now() / 1000) + (s.expires_in || 3600), user: s.user ? { id: s.user.id, email: s.user.email } : (session && session.user) };
      if (meta.ended) { meta.ended = false; saveMeta(); }
    } else { session = null; }
    LS.set('session', session); emit('auth', status());
  }
  function hdr(extra, anonOnly) {
    var h = { apikey: C.anon, 'Content-Type': 'application/json' };
    if (session && !anonOnly) { h.Authorization = 'Bearer ' + session.access_token; }
    for (var k in extra) { h[k] = extra[k]; }
    return h;
  }
  var refreshing = null;
  function refresh() {
    if (!session || !session.refresh_token) { return Promise.reject(new Error('signed out')); }
    if (refreshing) { return refreshing; }
    refreshing = fetch(C.url + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: hdr({}, true), body: JSON.stringify({ refresh_token: session.refresh_token }) })
      .then(function (r) {
        // the login ended (refused refresh): the banner says so until he signs in again
        if (r.status === 400 || r.status === 401 || r.status === 403) { meta.ended = true; saveMeta(); setSession(null); throw new Error('The login ended. Sign in again in Settings.'); }
        if (!r.ok) { throw new Error('server ' + r.status); }
        return r.json();
      }).then(function (s) { setSession(s); })
      .finally(function () { refreshing = null; });
    return refreshing;
  }
  function api(path, opts, again) {
    opts = opts || {};
    var go = Promise.resolve();
    if (session && session.expires_at && session.expires_at - Date.now() / 1000 < 60) { go = refresh(); }
    return go.then(function () {
      return fetch(C.url + path, { method: opts.method || 'GET', headers: hdr(opts.headers || {}), body: opts.body ? JSON.stringify(opts.body) : undefined });
    }).then(function (r) {
      if (r.status === 401 && session && !again) { return refresh().then(function () { return api(path, opts, true); }); }
      return r;
    });
  }
  function signInWithToken(token, type) {
    if (!configured()) { return Promise.reject(new Error('The online store is not set up yet.')); }
    return fetch(C.url + '/auth/v1/verify', { method: 'POST', headers: hdr({}, true), body: JSON.stringify({ type: type === 'signup' ? 'email' : (type || 'magiclink'), token_hash: token }) })
      .then(function (r) { if (!r.ok) { throw new Error(r.status === 403 ? 'This sign-in link was already used or is too old. Ask for a new one.' : 'Sign-in failed (' + r.status + ').'); } return r.json(); })
      .then(function (s) { setSession(s); return sync(true); });
  }
  /* A link can arrive broken after its trip to the phone (job 113, 23 Dec: it came with %0A in three places):
     line breaks, spaces or zero-width spaces in it, as such or written as %0A, %0D, %09, %20, %C2%A0, %E2%80%8B.
     None of them belongs in a sign-in link, so they all go, and so do brackets or quotes around it and a full stop after it. */
  function parseLink(text) {
    var s = String(text || '')
      .replace(/%0[ad9]|%20|%c2%a0|%e2%80%8[bcd]|%ef%bb%bf/gi, '')
      .replace(/[\s​-‍﻿]+/g, '')
      .replace(/^[<("'\[]+/, '').replace(/[>)"'\].,;]+$/, '');
    try { return new URL(s); } catch (e) { return null; }
  }
  /* the link from the email or from Night Shift's tool, pasted into the app */
  function signInWithLink(text) {
    var u = parseLink(text);
    if (!u) { return Promise.reject(new Error('Paste the whole link.')); }
    var t = u.searchParams.get('token_hash') || u.searchParams.get('token');
    if (!t && u.hash) { var hp = new URLSearchParams(u.hash.slice(1)); if (hp.get('access_token')) { setSession({ access_token: hp.get('access_token'), refresh_token: hp.get('refresh_token'), expires_in: +hp.get('expires_in') || 3600 }); return sync(true); } }
    if (!t) { return Promise.reject(new Error('This link has no sign-in code.')); }
    return signInWithToken(t, u.searchParams.get('type'));
  }
  function signOut() {
    var s = session;
    setSession(null);
    if (s && configured()) { fetch(C.url + '/auth/v1/logout', { method: 'POST', headers: { apikey: C.anon, Authorization: 'Bearer ' + s.access_token } }).catch(function () { }); }
  }

  /* Sync (job 113, after System Audit's look-over): one player, newest game wins, but a device only uploads over the
     online save it last saw (meta.base). If the online save changed since (another device, a copy in Safari, a new
     install), this device takes the online game and drops its own unsent changes, and says so (lastLoad). An upload
     the online store skips (it keeps a newer game, or one further on) is never counted as saved: the stored game is taken. */
  var syncing = null, lastLoad = null;
  function sameStamp(a, b) { return !!a && !!b && new Date(a).getTime() === new Date(b).getTime(); }
  function getSave() { return api('/rest/v1/saves?select=data,updated_at').then(okJson).then(function (rows) { return (rows && rows[0]) || null; }); }
  function takeServer(row, dropped) {
    lastLoad = { dropped: !!dropped, since: meta.lastSync, at: new Date().toISOString() };
    LS.set('state', row.data); lastJson = JSON.stringify(row.data);
    meta.at = row.updated_at; meta.base = row.updated_at; meta.serverAt = row.updated_at; meta.dirty = false; saveMeta();
    emit('state', row.data);
  }
  function reconcile(row) {
    var local = LS.get('state', null);
    if (row && row.data) {
      var seen = sameStamp(row.updated_at, meta.base);
      // our own last upload landed although its answer was lost
      if (!seen && sameStamp(row.updated_at, meta.sentAt)) { seen = true; meta.base = row.updated_at; saveMeta(); }
      if (!seen || !local) { takeServer(row, !!(local && meta.dirty)); return null; }
    }
    if (local && (meta.dirty || !row)) { return upload(local); }
    return null;
  }
  function upload(local) {
    var n0 = meta.n, at = meta.at || new Date().toISOString();
    // never older than the save it replaces: with a phone clock behind, the online store would skip it
    if (meta.base && new Date(at).getTime() <= new Date(meta.base).getTime()) { at = new Date(new Date(meta.base).getTime() + 1).toISOString(); }
    meta.sentAt = at; saveMeta();
    return api('/rest/v1/saves', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=representation' }, body: { data: local, updated_at: at } })
      .then(function (r) {
        if (!r.ok) { throw new Error('saving failed (' + r.status + ')'); }
        return r.json().catch(function () { return null; });
      }).then(function (rows) {
        if (Array.isArray(rows) && rows.length === 0) {
          // skipped by the online store: it keeps a newer game, or one further on. Take that one.
          return getSave().then(function (row) { if (row && row.data) { takeServer(row, true); } else { throw new Error('saving was refused'); } });
        }
        var stored = Array.isArray(rows) && rows[0] ? rows[0].updated_at : null;
        meta.base = stored || at; meta.serverAt = meta.base;
        if (meta.n === n0) { meta.dirty = false; }   // a change made while it was uploading still goes up next
        saveMeta();
      });
  }
  function sync(full) {
    if (!configured() || !session || DEMO) { return Promise.resolve(false); }
    if (syncing) { return syncing; }
    syncing = (function () {
      return api('/rest/v1/plan?select=data,updated_at').then(okJson).then(function (rows) {
        var row = rows && rows[0];
        if (row && row.data && (full || row.updated_at !== LS.get('planAt', null))) { setPlan(row.data, row.updated_at); }
        return getSave();
      }).then(reconcile)
        .then(function () { return pullHealth(); })
        .then(function () { meta.lastSync = new Date().toISOString(); saveMeta(); lastError = null; emit('sync', status()); resendPush(); return true; });
    })().catch(function (e) { lastError = e.message || String(e); emit('sync', status()); return false; })
      .finally(function () {
        syncing = null;
        // a change came in while it ran: send it soon (not when the last sync failed: the 60-second check retries)
        if (meta.dirty && !lastError && session) { clearTimeout(saveT); saveT = setTimeout(function () { sync(); }, 1500); }
      });
    return syncing;
  }
  function okJson(r) { if (!r.ok) { throw new Error('server ' + r.status); } return r.json(); }

  /* Apple Health numbers, sent by the Shortcut to the online store */
  function pullHealth() {
    if (!configured() || !session) { return Promise.resolve(null); }
    var since = window.Rules ? Rules.addDays(Rules.dayKey(), -8) : '2000-01-01';
    return api('/rest/v1/health?select=*&day=gte.' + since + '&order=day.asc').then(okJson).then(function (rows) {
      LS.set('health', rows); emit('health', rows); return rows;
    });
  }
  function health() { return LS.get('health', []); }

  /* the Shortcut's key: made and kept on the phone; the server only gets its hash */
  function shortcutKey() {
    if (!priv.shortcutKey) {
      var a = new Uint8Array(18); crypto.getRandomValues(a);
      priv.shortcutKey = Array.prototype.map.call(a, function (b) { return 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]; }).join('');
      priv.keySent = false; savePriv();
    }
    return priv.shortcutKey;
  }
  function sendShortcutKey() {
    var k = shortcutKey();
    if (!configured() || !session) { return Promise.reject(new Error('Sign in first.')); }
    return sha256(k).then(function (h) { return api('/rest/v1/rpc/set_shortcut_key', { method: 'POST', body: { key_hash: h } }); })
      .then(function (r) { if (!r.ok) { throw new Error('server ' + r.status); } priv.keySent = true; savePriv(); return true; });
  }
  function projectRef() { var m = /^https:\/\/([^.]+)\.supabase\.co/.exec(C.url || ''); return m ? m[1] : ''; }

  /* reminders (web push), from the home-screen app */
  function b64(s) { var p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, function (c) { return c.charCodeAt(0); }); }
  function pushState() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) { return Promise.resolve('unsupported'); }
    return navigator.serviceWorker.getRegistration().then(function (r) { return r ? r.pushManager.getSubscription() : null; })
      .then(function (s) { return s ? 'on' : (window.Notification && Notification.permission === 'denied' ? 'denied' : 'off'); })
      .catch(function () { return 'off'; });
  }
  function enablePush() {
    if (!C.vapid) { return Promise.reject(new Error('Reminders are switched on in the morning set-up.')); }
    if (!session) { return Promise.reject(new Error('Sign in first.')); }
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) { return Promise.reject(new Error('Open Life RPG from the home-screen icon (iOS 16.4 or newer).')); }
    return Notification.requestPermission().then(function (p) {
      if (p !== 'granted') { throw new Error('Notifications are not allowed for Life RPG.'); }
      return navigator.serviceWorker.ready;
    }).then(function (reg) {
      return reg.pushManager.getSubscription().then(function (s) { return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(C.vapid) }); });
    }).then(postSub).then(function () { return 'on'; });
  }
  /* the phone's subscription goes to the online store (again): upsert, so sending it twice is fine */
  function postSub(s) {
    var j = s.toJSON();
    return api('/rest/v1/push_subs', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: { endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, ua: navigator.userAgent.slice(0, 200) } })
      .then(function (r) { if (!r.ok) { throw new Error('server ' + r.status); } meta.pushAt = new Date().toISOString(); saveMeta(); return true; });
  }
  /* once per start (after the first sync), and when the service worker says the subscription changed: if reminders are
     allowed and the phone has a subscription, send it again, so the server has it even after a failed upload or a clean-up */
  var pushResent = false;
  function resendPush(force) {
    if ((pushResent && !force) || !session || !C.vapid || DEMO) { return Promise.resolve(false); }
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !window.Notification || Notification.permission !== 'granted') { return Promise.resolve(false); }
    pushResent = true;
    return navigator.serviceWorker.getRegistration().then(function (r) { return r ? r.pushManager.getSubscription() : null; })
      .then(function (s) { return s ? postSub(s) : false; })
      .catch(function () { pushResent = false; return false; });
  }

  function status() {
    return { configured: configured(), demo: DEMO, signedIn: !!session, email: session && session.user ? session.user.email : null,
      lastSync: meta.lastSync, pending: !!meta.dirty, error: lastError, online: navigator.onLine !== false,
      example: !LS.get('plan', null), ended: !!meta.ended && !session, pushAt: meta.pushAt || null, everSynced: !!meta.base };
  }

  /* a sign-in link opened the app: sign in, then tidy the address bar */
  function fromUrl() {
    var u = parseLink(location.href), t = u && u.searchParams.get('token_hash');
    if (!t) { return Promise.resolve(false); }
    var type = u.searchParams.get('type');
    u.searchParams.delete('token_hash'); u.searchParams.delete('type');
    var rest = u.searchParams.toString();
    history.replaceState(null, '', location.pathname + (rest ? '?' + rest : ''));
    return signInWithToken(t, type).then(function () { emit('toast', 'SIGNED IN'); return true; }, function (e) { emit('error', e.message); return false; });
  }

  window.addEventListener('online', function () { sync(); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { sync(); } });
  setInterval(function () { if (meta.dirty) { sync(); } }, 60000);

  window.Store = {
    demo: DEMO, ns: NS,
    on: function (f) { listeners.push(f); },
    load: load, save: save, plan: plan, setPlan: setPlan,
    priv: priv, savePriv: savePriv, sha256: sha256,
    configured: configured, status: status, signInWithLink: signInWithLink, signOut: signOut, sync: sync, fromUrl: fromUrl,
    lastLoad: function () { return lastLoad; },
    health: health, pullHealth: pullHealth, shortcutKey: shortcutKey, sendShortcutKey: sendShortcutKey, projectRef: projectRef,
    pushState: pushState, enablePush: enablePush, resendPush: resendPush, config: C,
    wipe: function () { ['state', 'meta', 'plan', 'planAt', 'health'].forEach(LS.del); }
  };
}());
