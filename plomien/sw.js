/* Najpierw sieć, żeby poprawki docierały od razu, a bez zasięgu półka.
   Po zmianie plików podbij POLKA. */
const POLKA = 'plomien-v2';
const PLIKI = [
  './', './index.html', './styles.css', './manifest.webmanifest',
  './icons/ikona.svg', './icons/ikona-192.png', './icons/ikona-512.png', './icons/ikona-180.png',
  './fonts/fraunces-normal-latin.woff2', './fonts/fraunces-normal-latin-ext.woff2',
  './fonts/fraunces-italic-latin.woff2', './fonts/fraunces-italic-latin-ext.woff2',
  './js/app.js', './js/gra.js', './js/karty.js', './js/siec.js', './js/mqtt.js', './js/qr.js', './js/motywy.js',
  './vendor/qrcode.mjs',
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(POLKA).then((c) => c.addAll(PLIKI)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== POLKA).map((x) => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    const kopia = r.clone();
    caches.open(POLKA).then((c) => c.put(e.request, kopia));
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
