/* РЇСЃРЅС‹Р№ С†РёРєР» вЂ” РѕС„Р»Р°Р№РЅ-РєСЌС€ РґР»СЏ PWA */
const CACHE = 'yasnyy-tsikl-v20';
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=20',
  './app.js?v=20',
  './privacy.html',
  './manifest.webmanifest',
  './assets/icons/icon-192-v2.png',
  './assets/icons/icon-512-v2.png',
  './assets/icons/icon-maskable-512-v2.png',
  './assets/icons/apple-touch-icon-v2.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  event.respondWith(
    caches.match(req).then((cached) => {
      const fresh = fetch(req)
        .then((resp) => {
          if (resp && resp.ok && resp.type === 'basic') {
            const copy = resp.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copy));
          }
          return resp;
        })
        .catch(() => cached || caches.match('./index.html'));

      return cached || fresh;
    })
  );
});
