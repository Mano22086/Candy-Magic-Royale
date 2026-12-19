// GitHub Pages-safe service worker: all cache URLs stay inside the project scope.
const CACHE_VERSION = 'cmr-cleanup-v6';
const BASE_URL = new URL('./', self.registration.scope);
const CORE_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './js/candy/storybook-crystal-logic.js',
  './js/candy/unified-build-engine.js',
  './js/candy/apache-forest-map.js',
  './js/candy/world-map-4k-engine.js',
  './js/candy/royal-ui-logic.js'
].map((path) => new URL(path, BASE_URL).toString());

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(CORE_SHELL).catch((error) => {
        // A missing optional shell resource must not prevent the game from loading.
        console.warn('[CMR] Precache incomplete:', error);
      }))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(new URL('./', BASE_URL).pathname)) return;

  // Let the browser handle partial media requests; Cache.put cannot store 206 responses.
  if (request.headers.has('range')) {
    event.respondWith(fetch(request).catch(() => caches.match(request)));
    return;
  }

  if (request.mode === 'navigate' || url.pathname === BASE_URL.pathname || url.pathname === new URL('index.html', BASE_URL).pathname) {
    event.respondWith(
      fetch(request).then((response) => {
        if (response && response.status === 200) {
          caches.open(CACHE_VERSION).then((cache) => cache.put(request, response.clone())).catch(() => {});
        }
        return response;
      }).catch(() => caches.match(request).then((cached) => cached || caches.match(new URL('index.html', BASE_URL).toString())))
    );
    return;
  }

  const isMedia = /\.(?:png|jpe?g|webp|gif|mp3|mp4|zip|json|svg|woff2?|js|mjs|css|html|wasm|webmanifest)$/i.test(url.pathname);
  if (isMedia) {
    event.respondWith(
      caches.open(CACHE_VERSION).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        try {
          const response = await fetch(request);
          if (response && response.status === 200) cache.put(request, response.clone()).catch(() => {});
          return response;
        } catch (error) {
          return Response.error();
        }
      })
    );
  }
});
