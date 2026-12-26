/* Bloom — офлайн-кэш для PWA */
const CACHE = 'bloom-v23';
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=23',
  './app.js?v=23',
  './privacy.html',
  './manifest.webmanifest',
  './assets/icons/icon-192-v3.png',
  './assets/icons/icon-512-v3.png',
  './assets/icons/icon-maskable-512-v3.png',
  './assets/icons/apple-touch-icon-v3.png',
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

function putSafe(cache, key, resp) {
  if (resp && resp.ok && resp.type === 'basic') {
    cache.put(key, resp.clone()).catch(() => {});
  }
  return resp;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // Запуск с домашнего экрана и перезагрузки: главная страница всегда из кэша (мгновенно),
  // даже если start_url с ?v=...; свежесть обновляется в фоне.
  const isApp = url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
  if (req.mode === 'navigate' && isApp) {
    event.respondWith(
      caches.open(CACHE).then((cache) =>
        cache.match('./index.html').then((cached) => {
          const fresh = fetch(req)
            .then((resp) => putSafe(cache, './index.html', resp))
            .catch(() => null);
          return cached || fresh.then((r) => r || Response.error());
        })
      )
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const fresh = fetch(req)
        .then((resp) => {
          if (resp && resp.ok && resp.type === 'basic') {
            const copy = resp.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return resp;
        })
        .catch(() => cached || Response.error());

      return cached || fresh;
    })
  );
});
