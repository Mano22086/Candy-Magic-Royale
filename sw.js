const CACHE_VERSION = 'cmr-final-v3';
const CORE_SHELL = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
  '/apple-touch-icon.png',
  '/assets/map/start_screen_poster.webp',
  '/assets/map/loading_screen_poster.webp',
  '/assets/map/map_clean.webp',
  '/assets/final/hud_crystal/hud_crystal_goals_panel.png',
  '/assets/final/hud_crystal/hud_gold_moves_shield.png',
  '/assets/final/hud_crystal/hud_crystal_settings_btn.png',
  '/assets/final/hud_crystal/hud_crystal_boosters_dock.png',
  '/assets/final/avatars/avatar_1_prince.png',
  '/assets/final/frames/frame_1_joy.png',
  '/assets/v2/king/king_victory.png',
  '/assets/v2/king/king_defeat.png',
  '/assets/v2/king/king_guide.png',
  '/assets/v2/ui/star_gold.png',
  '/assets/v2/ui/star_empty.png',
  '/assets/v2/ui/icon_heart.png',
  '/assets/v2/ui/btn_close_red.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(CORE_SHELL).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept byte-range video requests into cache.put (status 206 throws)
  if (req.headers.has('range')) {
    event.respondWith(
      fetch(req).catch(() => caches.match(req))
    );
    return;
  }

  // Navigation / index.html: Network-first with fast cached fallback
  if (req.mode === 'navigate' || url.pathname === '/' || url.pathname === '/index.html') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('/index.html')))
    );
    return;
  }

  // Static media & ZIP assets: Cache-first + background refresh for instant <1s repeat opens
  const isMedia = /\.(?:png|webp|gif|mp3|mp4|zip|json|svg|woff2?)$/i.test(url.pathname);
  if (isMedia) {
    event.respondWith(
      caches.open(CACHE_VERSION).then(async (cache) => {
        const cached = await cache.match(req);
        if (cached) return cached;
        try {
          const netRes = await fetch(req);
          if (netRes && netRes.status === 200) {
            cache.put(req, netRes.clone()).catch(() => {});
          }
          return netRes;
        } catch (err) {
          return cached || Response.error();
        }
      })
    );
  }
});
