const CACHE_NAME = 'careeros-v2';
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './assets/hero-student.svg',
  './assets/fonts/instrument-serif-400-italic.woff2',
  './assets/fonts/instrument-serif-400-normal.woff2',
  './assets/fonts/inter-400-normal.woff2',
  './assets/fonts/inter-500-normal.woff2',
  './assets/fonts/inter-600-normal.woff2',
  './assets/fonts/manrope-600-normal.woff2',
  './assets/fonts/manrope-700-normal.woff2',
  './assets/fonts/manrope-800-normal.woff2',
  './src/app.js',
  './src/data.js',
  './src/engine.js',
  './src/storage.js',
  './src/ui.js',
  './src/ai.js',
  './src/i18n/index.js',
  './src/i18n/en.js',
  './src/i18n/hi.js',
  './src/i18n/te.js',
  './src/i18n/ta.js'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(PRECACHE_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (k) { return k !== CACHE_NAME; })
          .map(function (k) { return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  const isHtmlOrJs =
    req.mode === 'navigate' ||
    url.pathname === '/' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.js');

  if (isHtmlOrJs) {
    event.respondWith(
      fetch(req)
        .then(function (resp) {
          if (resp && resp.ok) {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then(function (cache) {
              cache.put(req, copy);
            });
          }
          return resp;
        })
        .catch(function () {
          return caches.match(req);
        })
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(function (cached) {
      if (cached) return cached;
      return fetch(req).then(function (resp) {
        if (resp && resp.ok) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(req, copy);
          });
        }
        return resp;
      });
    })
  );
});
