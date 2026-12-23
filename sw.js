const CACHE_VERSION = 'cmr-final-v12';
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
  './assets/royal_pack/01_lobby_royal_cutouts/pin_player_map_hollow.png',
  './assets/royal_pack/01_lobby_royal_cutouts/badge_alert_red.png',
  './assets/royal_v3/map_hud_top_empty_tall.png',
  './assets/royal_v3/map_hud_bottom_play.png',
  './assets/royal_v3/hud_top_empty.png',
  './assets/royal_v3/hud_boosters_empty.png',
  './assets/royal_v3/btn_close_x_royal.png',
  './assets/royal_v3/tab_active_cyan.png',
  './assets/royal_v3/tab_inactive_purple.png',
  './assets/royal_v3/shop_card_empty.png',
  './assets/royal_v3/node_dome_locked.png',
  './assets/royal_v3/node_dome_active.png',
  './assets/royal_v3/node_dome_gold.png',
  './assets/royal_v3/node_dome_crown.png',
  './assets/royal_v3/star_gold.png',
  './assets/royal_v3/star_empty.png',
  './assets/royal_v3/icon_coin.png',
  './assets/royal_v3/icon_gem.png',
  './assets/royal_v3/icon_heart.png',
  './assets/royal_v3/icon_mail.png',
  './assets/royal_v3/icon_friends_team.png',
  './assets/royal_v3/icon_daily_gift.png',
  './assets/royal_v3/icon_shop_chest.png',
  './assets/royal_v3/icon_missions_scroll.png',
  './assets/royal_v3/icon_ranks_trophy.png',
  './assets/royal_v3/icon_spin_wheel.png',
  './assets/obstacles_v3/obs_glass_dome_sheet.png',
  './assets/obstacles_v3/obs_gold_chain_sheet.png',
  './assets/obstacles_v3/obs_wafer_crate_sheet.png',
  './assets/obstacles_v3/obs_honey_pot_sheet.png',
  './assets/obstacles_v3/obs_ice_cube_sheet.png',
  './assets/obstacles_v3/obs_macaron_stack_sheet.png',
  './assets/obstacles_v3/obs_frosting_jelly_sheet.png',
  './assets/obstacles_v3/obs_crystal_lantern_sheet.png',
  './assets/obstacles_v3/obs_caramel_bubble_sheet.png',
  './assets/obstacles_v3/obs_magic_safe_sheet.png',
  './assets/obstacles_v3/obs_choco_box_sheet.png',
  './assets/obstacles_v3/obs_mystery_egg_sheet.png',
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
