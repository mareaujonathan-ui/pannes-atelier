// Garde l'application et les photos sur l'appareil pour qu'elle marche sans réseau.
const V = 'pannes-v2';
const BASE = ['./', 'index.html', 'config.js', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(BASE))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // le serveur Google n'est jamais mis en cache
  if (u.pathname.includes('/photos/')) { // photos : on garde la copie
    e.respondWith(caches.open(V).then(c => c.match(e.request).then(r => r || fetch(e.request).then(n => { if (n.ok) c.put(e.request, n.clone()); return n; }))));
    return;
  }
  // pages : la version en ligne si possible (mises à jour), sinon la copie
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(n => { const c = n.clone(); caches.open(V).then(x => x.put(e.request, c)); return n; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
