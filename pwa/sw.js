// Hors ligne. La VERSION est calculée par build.py : rien à changer à la main.
const VERSION = '__VERSION__';
const FICHIERS = __FICHIERS__;
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== VERSION).map(n => caches.delete(n))))); self.clients.claim(); });
// Réseau d'abord (toujours la dernière version), le cache quand il n'y a pas de réseau
self.addEventListener('fetch', e => {
  const local = e.request.method === 'GET' && new URL(e.request.url).origin === self.location.origin;
  if (!local) return;
  e.respondWith(fetch(new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' })).then(r => {
    if (r.status === 200) { const copie = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copie)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
