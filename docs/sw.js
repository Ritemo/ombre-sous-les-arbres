// Hors ligne. La VERSION est calculée par build.py : rien à changer à la main.
const VERSION = 'ombre-39ffa2f913';
const FICHIERS = ["./", "art/decor/accueil.jpg", "art/decor/aube.jpg", "art/decor/aube_fin.jpg", "art/decor/bergerie.jpg", "art/decor/camp_elfe.jpg", "art/decor/colline.jpg", "art/decor/colline_sorcellerie.jpg", "art/decor/crypte.jpg", "art/decor/dedale.jpg", "art/decor/donjon.jpg", "art/decor/fosses.jpg", "art/decor/gue.jpg", "art/decor/halle.jpg", "art/decor/hutte.jpg", "art/decor/hutte_nuit.jpg", "art/decor/lisiere.jpg", "art/decor/maison_vide.jpg", "art/decor/marais.jpg", "art/decor/palissade.jpg", "art/decor/palissade_nuit.jpg", "art/decor/place.jpg", "art/decor/place_nuit.jpg", "art/decor/porte.jpg", "art/decor/rhosgobel.jpg", "art/decor/route.jpg", "art/decor/route_crepuscule.jpg", "art/decor/ruisseau.jpg", "art/decor/sentier.jpg", "art/decor/tertre.jpg", "art/decor/toiles.jpg", "art/decor/village_gris.jpg", "art/polices/LICENCE-OFL.txt", "art/polices/eb-garamond-latin-400-italic.woff2", "art/polices/eb-garamond-latin-400-normal.woff2", "art/polices/eb-garamond-latin-600-normal.woff2", "art/polices/im-fell-english-sc-latin-400-normal.woff2", "icones/icone-192.png", "icones/icone-512.png", "icones/icone-maskable-512.png", "index.html", "manifest.json"];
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
