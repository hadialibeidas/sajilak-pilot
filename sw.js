/* SAJILAK service worker: makes the app installable and usable offline.
   It caches only the app's own code, styles, icons and web fonts.
   It never caches or sees health data: that lives in the phone's local storage and IndexedDB.
   Bump VERSION on every release so phones pick up the new files. */
const VERSION = 'sajilak-pilot-3';
const SHELL = ['./', './index.html', './app.css', './app.compat.css', './app.js', './data.js', './qr.js', './own.js', './pilot-config.js',
  './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png', './icons/favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== 'sajilak-fonts').map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Web fonts: cache first (they never change)
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open('sajilak-fonts').then(async c => {
      const hit = await c.match(req); if (hit) return hit;
      try { const res = await fetch(req); if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; } catch { return hit || Response.error(); }
    }));
    return;
  }
  if (url.origin !== self.location.origin) return;
  // App files: network first so updates arrive quickly; cached copy when offline
  e.respondWith((async () => {
    try {
      const net = req.mode === 'navigate' ? fetch(req) : fetch(req, { cache: 'no-cache' }); // ask the server, not a stale browser copy
      // very weak signal: after 4 seconds open the saved copy instead of a blank screen
      const slow = new Promise(r => setTimeout(r, 4000)).then(() => caches.match(req, { ignoreSearch: true })).then(hit => hit || net);
      const res = await Promise.race([net, slow]);
      if (res.ok && !res.bodyUsed) { const c = await caches.open(VERSION); c.put(req, res.clone()); }
      return res;
    } catch {
      const hit = await caches.match(req, { ignoreSearch: true });
      if (hit) return hit;
      if (req.mode === 'navigate') return caches.match('./index.html');
      return Response.error();
    }
  })());
});
