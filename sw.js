/* Life RPG service worker: the app works offline, and reminders (web push) arrive on the lock screen.
   Change VERSION with every release so phones take the new files. */
var VERSION = 'lrpg-v1-005';
var FILES = [
  './', 'index.html', 'fit.html', 'manifest.webmanifest',
  'css/look.css', 'css/app.css',
  'js/config.js', 'js/fit-pass.js', 'js/plan-example.js', 'js/items.js', 'js/rules.js', 'js/store.js', 'js/ui.js', 'js/hunter.js', 'js/garments.js',
  'vendor/three/three.module.js', 'vendor/three/addons/loaders/GLTFLoader.js', 'vendor/three/addons/utils/BufferGeometryUtils.js',
  'vendor/three-vrm/three-vrm.module.js',
  'assets/hunter.vrm',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'
];

/* cache: 'reload' fetches each file from the site itself, not from the browser's own cache (GitHub Pages lets files be
   cached for 10 minutes, so two releases close together could otherwise store old files under the new VERSION) */
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('lrpg-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

/* own files: from the cache first (fast, offline). The online store (another address) is never cached. */
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) { return; }
  e.respondWith(caches.match(e.request, { ignoreSearch: u.pathname.slice(-1) === '/' || /index\.html$/.test(u.pathname) }).then(function (hit) {
    return hit || fetch(e.request).then(function (r) {
      if (r.ok && r.type === 'basic') { var copy = r.clone(); caches.open(VERSION).then(function (c) { c.put(e.request, copy); }); }
      return r;
    });
  }).catch(function () { return caches.match('index.html'); }));
});

/* a reminder from the online store (function remind): { title, body, url, tag }; url is like ./?tab=quests */
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  if (!d.tab && d.url) { var m = /[?&]tab=([a-z]+)/.exec(d.url); d.tab = m ? m[1] : 'quests'; }
  e.waitUntil(self.registration.showNotification(d.title || 'Life RPG', {
    body: d.body || '[System] The Daily Quest has arrived.',
    tag: d.tag || 'lrpg', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png',
    data: { tab: d.tab || 'quests' }
  }));
});
/* the browser replaced the push subscription: subscribe again with the same options, and ask an open app to send it to
   the online store (an app that is not open sends it at its next start: Store.resendPush) */
self.addEventListener('pushsubscriptionchange', function (e) {
  var opts = e.oldSubscription && e.oldSubscription.options;
  e.waitUntil((opts ? self.registration.pushManager.subscribe(opts) : Promise.resolve(null)).catch(function () { return null; })
    .then(function () { return self.clients.matchAll({ type: 'window', includeUncontrolled: true }); })
    .then(function (list) { list.forEach(function (c) { c.postMessage({ resub: true }); }); }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var tab = (e.notification.data && e.notification.data.tab) || 'quests';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      if ('focus' in list[i]) { list[i].postMessage({ tab: tab }); return list[i].focus(); }
    }
    return self.clients.openWindow('./?tab=' + encodeURIComponent(tab));
  }));
});
