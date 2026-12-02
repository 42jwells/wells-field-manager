// Offline copy of the app. Change VERSION whenever any file changes so phones pick up the new copy.
const VERSION = 'wfm-v4.2.0';
const FILES = ["./", "index.html", "manifest.webmanifest", "lib/three.min.js", "models/chapelgate-stair2.json", "models/chapelgate-veneer.json", "models/luminis-dcmc.json", "models/kiddie-academy.json", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png"];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Pages: try the network first so updates arrive, fall back to the saved copy with no signal.
  if (req.mode === 'navigate') { e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put('index.html', c)); return r; }).catch(() => caches.match('index.html'))); return; }
  // Everything else (3D code, models, icons): saved copy first, network if missing.
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
