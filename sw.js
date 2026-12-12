const CACHE_VERSION = 'cmr-final-v5';
const CORE_SHELL = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
  '/apple-touch-icon.png',
  '/js/candy/royal-ui-logic.js',
  '/assets/aistudio/1797002952630_fd70e16b.png',
  '/assets/aistudio/1797023805262_37412e16.png',
  '/assets/aistudio/1797023681552_80b8c8e4.png',
  '/assets/ui_sliced/hud_profile_widget.png',
  '/assets/ui_sliced/hud_btn_play.png',
  '/assets/ui_sliced/hud_btn_missions.png',
  '/assets/ui_sliced/hud_btn_achievements.png',
  '/assets/ui_sliced/hud_btn_shop.png',
  '/assets/ui_sliced/hud_btn_leaderboard.png',
  '/assets/ui_sliced/hud_btn_inbox.png',
  '/assets/ui_sliced/hud_btn_luckyspin.png',
  '/assets/ui_sliced/alert_bang.png',
  '/assets/final/hud_crystal/hud_crystal_settings_btn.png',
  '/assets/map/ui/icon_coin.png',
  '/assets/map/ui/icon_gem.png',
  '/assets/v2/ui/icon_heart.png'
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
  const isMedia = /\.(?:png|jpe?g|webp|gif|mp3|mp4|zip|json|svg|woff2?)$/i.test(url.pathname);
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
