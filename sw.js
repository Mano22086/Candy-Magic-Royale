const CACHE_VERSION = 'cmr-v6.0-ultimate-blank-master-v2';
const CORE_SHELL = [
  './',
  './index.html',
  './map.html',
  './manifest.json',
  './cmr-master-v2.css',
  './11_ready_code/candy_magic_fonts.css',
  './11_ready_code/candy_magic_overlays.css',
  './11_ready_code/candy_magic_overlays.js',
  './11_ready_code/candy_magic_events_animations.css',
  './11_ready_code/candy_magic_events_animations.js',
  './00_branding/candy_magic_royale_app_icon_rgba.webp',
  './01_main_hud/top_hud_bar_only_no_profile_rgba.webp',
  './01_main_hud/bottom_hud_play_english.webp',
  './02_board_hud_and_boosters_blank/01_top_board_hud_blank.webp',
  './02_board_hud_and_boosters_blank/02_bottom_booster_bar_blank.webp',
  './02_board_hud_and_boosters_blank/03_booster_count_circle_blank.webp',
  './02_board_hud_and_boosters_blank/04_booster_plus_button.webp',
  './10_data/candy_magic_200_cards.json',
  './10_data/candy_magic_endless_badges_and_quests.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './js/config/blockers-config.js',
  './js/config/economy.js',
  './js/services/ad-service.js',
  './js/gameplay/level-generator.js',
  './js/gameplay/published-levels.js',
  './js/gameplay/level-editor.js',
  './js/gameplay/royal-master-core.js',
  './js/candy/royal-ui-logic.js',
  './js/candy/cmr-master-v2-ui.js',
  './js/candy/world-map-4k-engine.js',
  './js/candy/unified-build-engine.js',
  './mega_pack/05_special_color_ball/special_color_ball.png',
  './assets/blockers_v5/01_ice_layer_2f.webp',
  './assets/blockers_v5/02_frosting_block_3f.webp',
  './assets/blockers_v5/03_toffee_swirl_3f.webp',
  './assets/blockers_v5/04_magic_mixer_3f.webp',
  './assets/blockers_v5/05_marmalade_bubble_3f.webp',
  './assets/blockers_v5/06_licorice_swirl_3f.webp',
  './assets/blockers_v5/07_licorice_lock_3f.webp',
  './assets/blockers_v5/08_cupcake_block_3f.webp',
  './assets/blockers_v5/09_wafer_block_3f.webp',
  './assets/blockers_v5/10_honeycomb_overlay_3f.webp',
  './assets/blockers_v5/11_bubblegum_pop_3f.webp',
  './assets/blockers_v5/12_sugar_crate_3f.webp',
  './assets/blockers_v5/13_mystery_egg_3f.webp',
  './assets/blockers_v5/14_time_bomb_3f.webp',
  './assets/blockers_v5/15_candy_roll_3f.webp',
  './assets/blockers_v5/16_marshmallow_block_3f.webp',
  './assets/blockers_v5/17_caramel_cup_3f.webp',
  './assets/blockers_v5/18_color_locked_crystal_3f.webp',
  './assets/blockers_v5/19_dark_chocolate_1f.webp',
  './assets/blockers_v5/20_white_chocolate_1f.webp',
  './assets/blockers_v5/21_chocolate_fountain_1f.webp',
  './assets/blockers_v5/22_candy_cane_fence_1f.webp',
  './assets/blockers_v5/23_conveyor_belt_1f.webp',
  './assets/blockers_v5/24_candy_dispenser_1f.webp',
  './assets/blockers_v5/25_goal_cherry_1f.webp',
  './assets/blockers_v5/26_goal_hazelnut_1f.webp',
  './assets/blockers_v5/27_goal_strawberry_1f.webp',
  './assets/blockers_v5/28_exit_gate_cherry_1f.webp',
  './assets/blockers_v5/29_exit_gate_hazelnut_1f.webp',
  './assets/blockers_v5/30_exit_gate_strawberry_1f.webp',
  './assets/blockers_v5/31_cannon_muzzle_bar_1f.webp',
  './assets/blockers_v5/blockers_manifest.json',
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

  if (req.headers.has('range')) {
    event.respondWith(
      fetch(req).catch(() => caches.match(req))
    );
    return;
  }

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
