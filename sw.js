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

/** @typedef {{ waitUntil(p: Promise<unknown>): void }} SWExtendableEvent */
/** @typedef {{ request: Request, respondWith(r: Promise<Response|undefined>): void }} SWFetchEvent */
/** @typedef {{ location: Location, skipWaiting(): Promise<void>, clients: { claim(): Promise<void> }, addEventListener(type: string, fn: (e: unknown) => void): void }} SWGlobalScope */

const swSelf = /** @type {SWGlobalScope} */ (/** @type {unknown} */ (self));

swSelf.addEventListener('install', function (event) {
  const extEvent = /** @type {SWExtendableEvent} */ (event);
  extEvent.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(PRECACHE_ASSETS);
    })
  );
  swSelf.skipWaiting();
});

swSelf.addEventListener('activate', function (event) {
  const extEvent = /** @type {SWExtendableEvent} */ (event);
  extEvent.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (k) {
            return k !== CACHE_NAME;
          })
          .map(function (k) {
            return caches.delete(k);
          })
      );
    })
  );
  swSelf.clients.claim();
});

swSelf.addEventListener('fetch', function (event) {
  const fetchEvent = /** @type {SWFetchEvent} */ (event);
  const req = fetchEvent.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== swSelf.location.origin || url.pathname.startsWith('/api/')) return;

  const isHtmlOrJs =
    req.mode === 'navigate' ||
    url.pathname === '/' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.js');

  if (isHtmlOrJs) {
    fetchEvent.respondWith(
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

  fetchEvent.respondWith(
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
