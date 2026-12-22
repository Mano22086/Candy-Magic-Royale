const CACHE_VERSION = 'cmr-final-v11';
const CORE_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './js/candy/royal-ui-logic.js',
  './js/candy/world-map-4k-engine.js',
  './js/candy/unified-build-engine.js',
  './assets/map/endless_map.webp',
  './assets/royal_pack/01_lobby_royal_cutouts/logo_candy_magic_royale.png',
  './assets/royal_pack/01_lobby_royal_cutouts/btn_play_royal_winged.webp',
  './assets/royal_pack/01_lobby_royal_cutouts/pin_player_map_hollow.png',
  './assets/royal_pack/01_lobby_royal_cutouts/node_level_locked.png',
  './assets/royal_pack/01_lobby_royal_cutouts/node_level_unlocked_blank.png',
  './assets/royal_pack/01_lobby_royal_cutouts/badge_alert_red.png',
  './assets/royal_pack/01_lobby_royal_cutouts/icon_daily_gift.png',
  './assets/royal_pack/01_lobby_royal_cutouts/icon_team.png',
  './assets/royal_pack/01_lobby_royal_cutouts/icon_mail.png',
  './assets/royal_pack/01_lobby_royal_cutouts/icon_achievements_trophy.png',
  './assets/royal_pack/05_royal_obstacles/obstacles_all_27_transparent.webp',
  './assets/royal_pack/03_sheets_and_sprites_from_user/sprite_lucky_wheel_8slice.webp',
  './assets/royal_pack/sliced/victory_star_gold.webp',
  './assets/royal_pack/02_screens_transparent/scr_shop_hd.webp',
  './assets/royal_pack/02_screens_transparent/scr_level_start.webp',
  './assets/royal_pack/02_screens_transparent/scr_royal_victory.webp',
  './assets/royal_pack/02_screens_transparent/scr_out_of_moves.webp',
  './assets/map/ui/icon_coin.png',
  './assets/map/ui/icon_gem.png',
  './assets/v2/ui/icon_heart.png'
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
  const scopePath = new URL(self.registration.scope).pathname;
  if (req.mode === 'navigate' || url.pathname === scopePath || url.pathname === scopePath + 'index.html') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('./index.html') || caches.match('./')))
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
