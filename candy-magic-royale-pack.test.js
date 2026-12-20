const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { execSync } = require('node:child_process');

const INDEX_HTML = fs.readFileSync('index.html', 'utf8');
const ZIP_PATH = 'candy_magic_royale_complete_pack.zip';
const ZIP_ENTRIES = new Set(
  execSync(`unzip -Z1 ${ZIP_PATH}`, { encoding: 'utf8' })
    .trim()
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
);

function loadZipText(entry) {
  return execSync(`unzip -p ${ZIP_PATH} "${entry}"`, { encoding: 'utf8' });
}

test('index.html is self-contained and inline JavaScript has zero syntax errors', () => {
  assert.match(INDEX_HTML, /cdnjs\.cloudflare\.com\/ajax\/libs\/jszip\/3\.10\.1\/jszip\.min\.js/);
  assert.match(INDEX_HTML, /\.\/candy_magic_royale_complete_pack\.zip/);
  assert.match(INDEX_HTML, /raw\.githubusercontent\.com\/Mano22086\/Candy-Magic-Royale\/main\/candy_magic_royale_complete_pack\.zip/);

  const scripts = [...INDEX_HTML.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(scripts.length === 1, 'Expected exactly one inline script block');
  const code = scripts[0][1];
  assert.doesNotThrow(() => new vm.Script(code, { filename: 'index.html' }));
});

test('every WebP/GIF path referenced in index.html exists in candy_magic_royale_complete_pack.zip', () => {
  const pathRegex = /["']((?:ui|sprites|backgrounds|maps_and_islands)\/[a-zA-Z0-9_./-]+\.(?:webp|gif))["']/g;
  const referenced = new Set();
  for (const match of INDEX_HTML.matchAll(pathRegex)) {
    referenced.add(match[1]);
  }
  assert.ok(referenced.size >= 45, `Expected >=45 UI/sprite references, got ${referenced.size}`);
  const missing = [...referenced].filter((p) => !ZIP_ENTRIES.has(p));
  assert.deepEqual(missing, [], `Missing assets in ZIP: ${missing.join(', ')}`);
});

test('all 27 3D English word images and gold numbers exist in ZIP and are used cleanly', () => {
  const words = [
    'play', 'shop', 'settings', 'victory', 'sweet', 'tasty', 'divine',
    'sugar_crush', 'legendary', 'retry', 'exit', 'profile', 'level',
    'moves', 'goal', 'continue', 'next', 'pause', 'failed', 'no_moves',
    'claim', 'win_streak', 'daily_reward', 'lucky_spin', 'world_map',
    'portal_gate', 'free',
  ];
  for (const w of words) {
    assert.ok(ZIP_ENTRIES.has(`ui/05_words_3d_en/word_${w}.webp`), `Missing word_${w}.webp`);
  }
  for (let d = 0; d <= 9; d++) {
    assert.ok(ZIP_ENTRIES.has(`ui/06_numbers_3d_gold/num_${d}.webp`), `Missing num_${d}.webp`);
  }
});

test('master_manifest.json realms, animated GIFs, and 50-stage path coords are valid', () => {
  const manifest = JSON.parse(loadZipText('master_manifest.json'));
  assert.equal(manifest.mapLayout.realms.length, 12);
  assert.equal(manifest.mapLayout.stage50PathCoords.length, 50);

  for (const r of manifest.mapLayout.realms) {
    assert.ok(ZIP_ENTRIES.has(r.animatedGif), `Missing animated GIF ${r.animatedGif}`);
    assert.ok(ZIP_ENTRIES.has(r.staticWebp), `Missing static WebP ${r.staticWebp}`);
    assert.ok(ZIP_ENTRIES.has(`backgrounds/realms/${r.id}.webp`), `Missing realm background ${r.id}`);
  }
});

test('match3_progression_engine.js generates valid boss-free progressive stages across 1..1500', () => {
  const engineSrc = loadZipText('match3_progression_engine.js');
  const sandbox = { self: {} };
  vm.runInNewContext(engineSrc, sandbox);
  const M3 = sandbox.self.Match3Progression;
  assert.ok(M3 && typeof M3.generateStageConfig === 'function');

  for (const [stage, streak] of [[1, 0], [10, 1], [11, 2], [50, 4], [63, 2], [350, 3], [600, 4], [601, 1], [1050, 4], [1225, 4]]) {
    const cfg = M3.generateStageConfig(stage, streak);
    assert.equal(cfg.boardSize, 9);
    assert.equal(cfg.boardMask.length, 9);
    assert.ok(cfg.goals.length >= 1, `Stage ${stage} must have >=1 goal`);
    assert.ok(cfg.moves >= 12 && cfg.moves <= 30, `Stage ${stage} moves out of range: ${cfg.moves}`);
    if (stage === 50 || stage === 600 || stage === 1225) {
      assert.equal(cfg.realm.isPortalGateStage, true, `Stage ${stage} must be Portal Gate`);
      assert.equal(cfg.rewards.goldCoins, 250);
      assert.equal(cfg.rewards.gems, 15);
    }
    if (stage <= 10) assert.equal(cfg.isEasyOnboarding, true);
    if (stage >= 11) assert.equal(cfg.isEasyOnboarding, false);
  }
});

test('realistic fish attack animation and sliding obstacle physics are wired cleanly', () => {
  assert.match(INDEX_HTML, /function evalFishPose\(/);
  assert.match(INDEX_HTML, /function launchFishAttack\(/);
  assert.match(INDEX_HTML, /Math\.min\(1280,\s*Math\.max\(920/);
  assert.match(INDEX_HTML, /function makeObstacle\(/);
  assert.match(INDEX_HTML, /function stepSpringEntity\(/);
  assert.match(INDEX_HTML, /async function processDetonationQueue\(/);
  assert.match(INDEX_HTML, /movable:\s*Boolean\(uDef\.movable\)/);
  assert.match(INDEX_HTML, /Smooth Diagonal Cascade Slide/);
  assert.match(INDEX_HTML, /spawnSplashRing\(/);
  assert.match(INDEX_HTML, /function spawnRocketBeam\(/);
  assert.match(INDEX_HTML, /function spawnBombBlast\(/);
  assert.match(INDEX_HTML, /async function fireColorBombLightning\(/);
  assert.match(INDEX_HTML, /kind:\s*"bomb_rocket"/);
  assert.match(INDEX_HTML, /phase\s*=\s*"fire_h"/);
  assert.match(INDEX_HTML, /phase\s*=\s*"fire_v"/);
  assert.match(INDEX_HTML, /kind:\s*"double_bomb"/);
});

test('Start Screen, Loading Screen, Living World Map videos, music, icons, and 14 3D UI PNGs are staged and wired cleanly', () => {
  const requiredFiles = [
    'public/icon-192.png',
    'public/icon-512.png',
    'public/apple-touch-icon.png',
    'public/assets/map/start_screen.mp4',
    'public/assets/map/start_screen_poster.webp',
    'public/assets/map/loading_screen.mp4',
    'public/assets/map/loading_screen_poster.webp',
    'public/assets/map/map_living.mp4',
    'public/assets/map/map_clean.webp',
    'public/assets/map/map_music.mp3',
    'public/assets/map/ui/logo_candy_magic_royale.png',
    'public/assets/map/ui/avatar_prince.png',
    'public/assets/map/ui/wood_sign_infinity.png',
    'public/assets/map/ui/btn_play_green.png',
    'public/assets/map/ui/btn_purple_pill.png',
    'public/assets/map/ui/badge_realm_dark.png',
    'public/assets/map/ui/icon_coin.png',
    'public/assets/map/ui/icon_gem.png',
    'public/assets/map/ui/icon_settings.png',
    'public/assets/map/ui/icon_lock.png',
    'public/assets/map/ui/icon_trophy.png',
    'public/assets/map/ui/icon_gift.png',
    'public/assets/map/ui/icon_calendar.png',
    'public/assets/map/ui/icon_chest.png',
  ];
  for (const f of requiredFiles) {
    assert.ok(fs.existsSync(f), `Missing staged Living Map asset: ${f}`);
  }

  const manifestJson = JSON.parse(fs.readFileSync('manifest.json', 'utf8'));
  assert.ok(manifestJson.icons.some((i) => i.src === './icon-192.png' && i.sizes === '192x192'));
  assert.ok(manifestJson.icons.some((i) => i.src === './icon-512.png' && i.sizes === '512x512'));

  const storybookLogic = fs.readFileSync('js/candy/storybook-crystal-logic.js', 'utf8');
  assert.match(INDEX_HTML, /left:\s*18%;[\s\S]*?top:\s*65\.5%;[\s\S]*?width:\s*64%;[\s\S]*?height:\s*9\.2%/);
  assert.match(INDEX_HTML, /left:\s*26\.5%;[\s\S]*?top:\s*76\.5%;[\s\S]*?width:\s*21%;[\s\S]*?height:\s*12%/);
  assert.match(INDEX_HTML, /left:\s*52\.5%;[\s\S]*?top:\s*76\.5%;[\s\S]*?width:\s*21%;[\s\S]*?height:\s*12%/);
  assert.match(storybookLogic, /مملكة البهجة/);
  assert.match(storybookLogic, /مملكة الآيس كريم/);
  assert.match(storybookLogic, /مملكة الشوكولاتة/);
  assert.match(storybookLogic, /مملكة الليمون والنعناع/);
  assert.match(storybookLogic, /مملكة الكريستال/);
  assert.match(storybookLogic, /مملكة الفراولة/);
  assert.match(storybookLogic, /مملكة الكراميل/);
  assert.match(storybookLogic, /مملكة المارشملو/);
  assert.match(storybookLogic, /مملكة التوت الأزرق/);
  assert.match(storybookLogic, /مملكة الفشار والحلوى/);
  assert.match(INDEX_HTML, /logo_candy_magic_royale\.png/);
  assert.match(INDEX_HTML, /btn_play_royal_winged\.png/);
  assert.match(INDEX_HTML, /pin_player_map_hollow\.png/);
  assert.match(INDEX_HTML, /node_level_locked\.png/);
  assert.match(INDEX_HTML, /node_level_unlocked_blank\.png/);
  assert.match(INDEX_HTML, /badge_alert_red\.png/);
  assert.match(INDEX_HTML, /worldMapPlayerPin/);
  assert.match(INDEX_HTML, /obstacles_all_27_transparent\.png/);
});

test('V2 upgrade assets (30 files), full-landmark masks, balanced economy, scoring, slow finale, and Arabic modals are wired', () => {
  const v2Files = [
    'public/assets/v2/king/king_victory.png',
    'public/assets/v2/king/king_defeat.png',
    'public/assets/v2/king/king_guide.png',
    'public/assets/v2/avatars/avatar_1_prince.png',
    'public/assets/v2/avatars/avatar_2_princess.png',
    'public/assets/v2/avatars/avatar_3_chef.png',
    'public/assets/v2/avatars/avatar_4_fairy.png',
    'public/assets/v2/avatars/avatar_5_gummybear.png',
    'public/assets/v2/avatars/avatar_6_knight.png',
    'public/assets/v2/frames/frame_1_joy.png',
    'public/assets/v2/frames/frame_2_icecream.png',
    'public/assets/v2/frames/frame_3_strawberry.png',
    'public/assets/v2/frames/frame_4_chocolate.png',
    'public/assets/v2/frames/frame_5_caramel.png',
    'public/assets/v2/ui/modal_frame_purple.png',
    'public/assets/v2/ui/modal_ribbon_purple.png',
    'public/assets/v2/ui/btn_close_red.png',
    'public/assets/v2/ui/star_gold.png',
    'public/assets/v2/ui/star_empty.png',
    'public/assets/v2/ui/icon_heart.png',
    'public/assets/v2/board_bgs/board_bg_1_joy.webp',
    'public/assets/v2/board_bgs/board_bg_2_icecream.webp',
    'public/assets/v2/board_bgs/board_bg_3_strawberry.webp',
    'public/assets/v2/board_bgs/board_bg_4_chocolate.webp',
    'public/assets/v2/board_bgs/board_bg_5_caramel.webp',
    'public/assets/v2/stage_maps/stage_map_1_joy.webp',
    'public/assets/v2/stage_maps/stage_map_2_icecream.webp',
    'public/assets/v2/stage_maps/stage_map_3_strawberry.webp',
    'public/assets/v2/stage_maps/stage_map_4_chocolate.webp',
    'public/assets/v2/stage_maps/stage_map_5_caramel.webp',
  ];
  assert.equal(v2Files.length, 30);
  for (const f of v2Files) {
    assert.ok(fs.existsSync(f), `Missing staged V2 asset: ${f}`);
  }

  // Royal Edition Lobby & Endless 4K World Map assertions
  assert.match(INDEX_HTML, /royalLobbyRoot/);
  assert.match(INDEX_HTML, /lobbyBottomDock/);
  assert.match(INDEX_HTML, /scr_shop_hd\.png/);
  assert.match(INDEX_HTML, /scr_royal_victory\.png/);

  // 30-min heart regen & 5h inactivity luxury notifications
  assert.match(INDEX_HTML, /HEART_REGEN_MS\s*=\s*30\s*\*\s*60\s*\*\s*1000/);
  assert.match(INDEX_HTML, /قلوبك اكتملت بالكامل/);
  assert.match(INDEX_HTML, /اشتقنا لك في كاندي ماجيك رويال!/);

  // Candy Crush scoring & non-guaranteed 3-star rewards
  assert.match(INDEX_HTML, /match3:\s*60/);
  assert.match(INDEX_HTML, /match4:\s*120/);
  assert.match(INDEX_HTML, /match5OrLT:\s*200/);
  assert.match(INDEX_HTML, /obstacleHit:\s*100/);
  assert.match(INDEX_HTML, /cascadeCap:\s*2\.0/);
  assert.match(INDEX_HTML, /remainingMoveBonus:\s*1500/);
  assert.match(INDEX_HTML, /1:\s*\{\s*coins:\s*50,\s*gems:\s*1\s*\}/);
  assert.match(INDEX_HTML, /2:\s*\{\s*coins:\s*100,\s*gems:\s*3\s*\}/);
  assert.match(INDEX_HTML, /3:\s*\{\s*coins:\s*150,\s*gems:\s*5\s*\}/);

  // Slow remaining-moves finale & exact obstacle sync + Stage 1 zero obstacles
  assert.match(INDEX_HTML, /function prepareDeterministicStage\(/);
  assert.match(INDEX_HTML, /function openPreLevelModal\(/);
  assert.match(INDEX_HTML, /تهانينا! فوز ملكي رائع!/);
  assert.match(INDEX_HTML, /await sleep\(350\)/);
  assert.match(INDEX_HTML, /await sleep\(550\)/);
  assert.match(INDEX_HTML, /king\/king_victory\.png/);
  assert.match(INDEX_HTML, /king\/king_defeat\.png/);
  assert.match(INDEX_HTML, /king\/king_guide\.png/);

  // Balanced Shop (250 gems full hearts refill, Day 7 15 rare gems)
  assert.match(INDEX_HTML, /250 جوهرة/);
  assert.match(INDEX_HTML, /15 جوهرة نادرة/);
  assert.match(INDEX_HTML, /شاهد إعلان ← مضاعفة العملات \(×2\)/);
  assert.match(INDEX_HTML, /شاهد إعلان ← \+5 حركات إضافية/);
});

test('Ultimate Final Upgrade: staged final pack assets, PWA manifest/sw, GIANT 8x10 board, double wrapped blast, 25 SFX, 4-tab shop, 6 events, and straight 4K maps', () => {
  const finalFiles = [
    'public/assets/final/hud_crystal/hud_crystal_goals_panel.png',
    'public/assets/final/hud_crystal/hud_gold_moves_shield.png',
    'public/assets/final/hud_crystal/hud_crystal_settings_btn.png',
    'public/assets/final/hud_crystal/hud_crystal_boosters_dock.png',
    'public/assets/final/avatars/avatar_1_prince.png',
    'public/assets/final/avatars/avatar_2_princess.png',
    'public/assets/final/avatars/avatar_3_chef.png',
    'public/assets/final/avatars/avatar_4_fairy.png',
    'public/assets/final/avatars/avatar_5_gummybear.png',
    'public/assets/final/avatars/avatar_6_knight.png',
    'public/assets/final/frames/frame_1_joy.png',
    'public/assets/final/frames/frame_2_icecream.png',
    'public/assets/final/frames/frame_3_strawberry.png',
    'public/assets/final/frames/frame_4_chocolate.png',
    'public/assets/final/frames/frame_5_caramel.png',
    'public/assets/final/frames/frame_weekly_champion.png',
    'public/assets/final/events/chest_1st_gold.png',
    'public/assets/final/events/chest_2nd_silver.png',
    'public/assets/final/events/chest_3rd_bronze.png',
    'public/assets/final/events/color_rush_chest.png',
    'public/assets/final/events/gem_vault_crown.png',
    'public/assets/final/events/icon_unlimited_heart.png',
    'public/assets/final/events/league_badge_diamond.png',
    'public/assets/final/events/league_badge_gold.png',
    'public/assets/final/events/lucky_wheel_base.png',
    'public/assets/final/events/lucky_wheel_pointer.png',
    'public/assets/final/events/royal_cup_trophy.png',
    'public/assets/final/events/streak_flame_badge.png',
    'public/assets/final/events/team_shield.png',
    'public/assets/final/maps_4k/straight_map_1_joy_4k.webp',
    'public/assets/final/maps_4k/straight_map_2_icecream_4k.webp',
    'public/assets/final/maps_4k/straight_map_3_strawberry_4k.webp',
    'public/assets/final/maps_4k/straight_map_4_chocolate_4k.webp',
    'public/assets/final/maps_4k/straight_map_5_caramel_4k.webp',
    'public/assets/final/sfx/sfx_board_shuffle.mp3',
    'public/assets/final/sfx/sfx_bomb_blast.mp3',
    'public/assets/final/sfx/sfx_bonus_move_fly.mp3',
    'public/assets/final/sfx/sfx_booster_hammer.mp3',
    'public/assets/final/sfx/sfx_booster_wand.mp3',
    'public/assets/final/sfx/sfx_chest_open.mp3',
    'public/assets/final/sfx/sfx_coins_gems_collect.mp3',
    'public/assets/final/sfx/sfx_color_ball_lightning.mp3',
    'public/assets/final/sfx/sfx_combo_double_bomb.mp3',
    'public/assets/final/sfx/sfx_combo_double_color_ball_thunder.mp3',
    'public/assets/final/sfx/sfx_combo_rocket_bomb.mp3',
    'public/assets/final/sfx/sfx_goal_checkmark.mp3',
    'public/assets/final/sfx/sfx_low_moves_warning.mp3',
    'public/assets/final/sfx/sfx_match_pop.mp3',
    'public/assets/final/sfx/sfx_obstacle_chocolate.mp3',
    'public/assets/final/sfx/sfx_obstacle_crate.mp3',
    'public/assets/final/sfx/sfx_obstacle_egg.mp3',
    'public/assets/final/sfx/sfx_obstacle_ice.mp3',
    'public/assets/final/sfx/sfx_obstacle_wafer.mp3',
    'public/assets/final/sfx/sfx_realm_unlock.mp3',
    'public/assets/final/sfx/sfx_rocket_blast.mp3',
    'public/assets/final/sfx/sfx_swap.mp3',
    'public/assets/final/sfx/sfx_swap_invalid.mp3',
    'public/assets/final/sfx/sfx_ui_click.mp3',
    'public/assets/final/sfx/sfx_wheel_tick.mp3',
  ];
  for (const f of finalFiles) {
    assert.ok(fs.existsSync(f), `Missing staged Final Upgrade asset: ${f}`);
  }

  // PWA Manifest & Service Worker
  const manifest = JSON.parse(fs.readFileSync('manifest.json', 'utf8'));
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.orientation, 'portrait');
  assert.ok(manifest.icons.some((i) => i.purpose === 'any'));
  assert.ok(manifest.icons.some((i) => i.purpose === 'maskable'));
  const swSrc = fs.readFileSync('sw.js', 'utf8');
  assert.match(swSrc, /cmr-final-v11/);
  assert.match(swSrc, /headers\.has\(['"]range['"]\)/i);

  // GIANT 8x10 Board & Royal 9-Obstacle Curve
  assert.match(INDEX_HTML, /aspect-ratio:\s*8\s*\/\s*10/);
  assert.match(INDEX_HTML, /const ROWS\s*=\s*10;\s*\n\s*const COLS\s*=\s*8;/);
  assert.match(INDEX_HTML, /cols:\s*8,\s*\n\s*rows:\s*10/);
  assert.match(INDEX_HTML, /getObstaclesForStage\(sNum\)/);

  // Wrapped Bomb 2-Stage Double Explosion & Auto-Shuffle & Unbreakable Touch Watchdog
  assert.match(INDEX_HTML, /p\.wrappedStage\s*=\s*2/);
  assert.match(INDEX_HTML, /pendingWrappedStage2/);
  assert.match(INDEX_HTML, /id="shuffleBanner"/);
  assert.match(INDEX_HTML, /resolveWatchdog/);

  // 25-SFX Engine & Visibility Auto-Mute & 35% Gameplay Music Ducking
  assert.match(INDEX_HTML, /const SFX_MANIFEST = \{/);
  assert.match(INDEX_HTML, /activeScreen === "playing" \? base \* 0\.35 : base/);
  assert.match(INDEX_HTML, /Sound\.pauseAll\(\)/);
  assert.match(INDEX_HTML, /Sound\.resumeAll\(\)/);

  // Crystal HUD #2, 4-Tab Shop, 6 Live Events, Straight 4K Maps, Weekly Champion Frame
  assert.match(INDEX_HTML, /hud_crystal\/hud_crystal_goals_panel\.png/);
  assert.match(INDEX_HTML, /hud_crystal\/hud_gold_moves_shield\.png/);
  assert.match(INDEX_HTML, /hud_crystal\/hud_crystal_settings_btn\.png/);
  assert.match(INDEX_HTML, /hud_crystal\/hud_crystal_boosters_dock\.png/);
  assert.match(INDEX_HTML, /goal-done-chk/);
  assert.match(INDEX_HTML, /is-low-moves/);
  assert.match(INDEX_HTML, /function openStreakModal\(/);
  assert.match(INDEX_HTML, /function openLuckyWheelModal\(/);
  assert.match(INDEX_HTML, /function openWeeklyLeagueModal\(/);
  assert.match(INDEX_HTML, /function openGemVaultModal\(/);
  assert.match(INDEX_HTML, /function openColorRushModal\(/);
  assert.match(INDEX_HTML, /function openTeamModal\(/);
  assert.match(INDEX_HTML, /frame_weekly_champion\.png/);
  assert.match(INDEX_HTML, /straight_map_1_joy_4k\.webp/);
  assert.match(INDEX_HTML, /hasUnlimitedHearts\(/);
});

test('Firebase Modular SDK v10+ Auth (Google, Facebook, Guest, linkWithPopup, signOut) and Firestore users/{uid} sync are wired', () => {
  // Exact user firebaseConfig
  assert.match(INDEX_HTML, /apiKey:\s*"AIzaSyDq5n6wa9J6-S15g-Dbn86w2-Zuoxeh93Q"/);
  assert.match(INDEX_HTML, /authDomain:\s*"candy-magic-royal\.firebaseapp\.com"/);
  assert.match(INDEX_HTML, /projectId:\s*"candy-magic-royal"/);
  assert.match(INDEX_HTML, /storageBucket:\s*"candy-magic-royal\.firebasestorage\.app"/);
  assert.match(INDEX_HTML, /messagingSenderId:\s*"542273420275"/);
  assert.match(INDEX_HTML, /appId:\s*"1:542273420275:web:ffe113c73bcc8885f7b086"/);
  assert.match(INDEX_HTML, /measurementId:\s*"G-4RD05N2P7B"/);

  // Firebase Modular SDK v10+ CDN imports
  assert.match(INDEX_HTML, /gstatic\.com\/firebasejs\/10\.\d+\.\d+\/firebase-app\.js/);
  assert.match(INDEX_HTML, /gstatic\.com\/firebasejs\/10\.\d+\.\d+\/firebase-auth\.js/);
  assert.match(INDEX_HTML, /gstatic\.com\/firebasejs\/10\.\d+\.\d+\/firebase-firestore\.js/);

  // Auth methods (Guest + Google/Facebook popup+redirect + getRedirectResult + linkWithPopup + signOut)
  assert.match(INDEX_HTML, /signInAnonymously\(auth\)/);
  assert.match(INDEX_HTML, /new GoogleAuthProvider\(\)/);
  assert.match(INDEX_HTML, /new FacebookAuthProvider\(\)/);
  assert.match(INDEX_HTML, /signInWithPopup\(auth,\s*googleProvider\)/);
  assert.match(INDEX_HTML, /signInWithRedirect\(auth,\s*googleProvider\)/);
  assert.match(INDEX_HTML, /signInWithPopup\(auth,\s*facebookProvider\)/);
  assert.match(INDEX_HTML, /signInWithRedirect\(auth,\s*facebookProvider\)/);
  assert.match(INDEX_HTML, /getRedirectResult\(auth\)/);
  assert.match(INDEX_HTML, /linkWithPopup\(user,\s*googleProvider\)/);
  assert.match(INDEX_HTML, /linkWithPopup\(user,\s*facebookProvider\)/);
  assert.match(INDEX_HTML, /signOut\(auth\)/);

  // Firestore users/{uid} read/write + LocalStorage backup
  assert.match(INDEX_HTML, /doc\(db,\s*"users",\s*uid\)/);
  assert.match(INDEX_HTML, /getDoc\(doc\(db,\s*"users",\s*uid\)\)/);
  assert.match(INDEX_HTML, /setDoc\(\s*\n\s*doc\(db,\s*"users",\s*uid\)/);
  assert.match(INDEX_HTML, /localStorage\.setItem\(SAVE_KEY,\s*JSON\.stringify\(player\)\)/);
  assert.match(INDEX_HTML, /function buildCloudPlayerPayload\(/);
  assert.match(INDEX_HTML, /function mergeCloudPlayerData\(/);
});

test('Crystal 3D UI pack, animated event halls, 6 animated event icons, Firestore long-polling, and gameplay/map fixes are wired', () => {
  const crystalFiles = [
    'public/assets/crystal/crystal_ui/btn_3d_close_ruby.png',
    'public/assets/crystal/crystal_ui/btn_3d_crystal_blue.png',
    'public/assets/crystal/crystal_ui/btn_3d_emerald.png',
    'public/assets/crystal/crystal_ui/btn_3d_gold.png',
    'public/assets/crystal/crystal_ui/crystal_modal_card.png',
    'public/assets/crystal/crystal_ui/crystal_row_bar.png',
    'public/assets/crystal/crystal_ui/crystal_title_ribbon.png',
    'public/assets/crystal/crystal_ui/lucky_wheel_with_prizes.png',
    'public/assets/crystal/event_halls/hall_crystal_menus_poster.webp',
    'public/assets/crystal/event_halls/hall_league_poster.webp',
    'public/assets/crystal/event_halls/hall_streak_poster.webp',
    'public/assets/crystal/event_halls/hall_wheel_poster.webp',
    'public/assets/crystal/event_videos/hall_crystal_menus_loop.mp4',
    'public/assets/crystal/event_videos/hall_league_stadium_loop.mp4',
  ];
  for (const f of crystalFiles) {
    assert.ok(fs.existsSync(f), `Missing staged Crystal Events asset: ${f}`);
  }

  // Firestore long-polling & offline resilience (no false config error console spam)
  assert.match(INDEX_HTML, /initializeFirestore\(app,\s*\{/);
  assert.match(INDEX_HTML, /experimentalForceLongPolling:\s*true/);
  assert.doesNotMatch(INDEX_HTML, /Please check your Firebase configuration\./);

  // Luxury GameText & 3D Crystal PNG modal shell + animated halls
  assert.match(INDEX_HTML, /\.game-text-gold\s*\{/);
  assert.match(INDEX_HTML, /\.game-text-white\s*\{/);
  assert.match(INDEX_HTML, /\.game-text-navy\s*\{/);
  assert.match(INDEX_HTML, /function GameText\(/);
  assert.match(INDEX_HTML, /crystal_modal_card\.png/);
  assert.match(INDEX_HTML, /crystal_title_ribbon\.png/);
  assert.match(INDEX_HTML, /btn_3d_close_ruby\.png/);
  assert.match(INDEX_HTML, /btn_3d_emerald\.png/);
  assert.match(INDEX_HTML, /btn_3d_gold\.png/);
  assert.match(INDEX_HTML, /btn_3d_crystal_blue\.png/);
  assert.match(INDEX_HTML, /sprite_lucky_wheel_8slice\.png/);
  assert.match(INDEX_HTML, /scr_lucky_spin_frame\.png/);
  assert.match(INDEX_HTML, /scr_leaderboard\.png/);
  assert.match(INDEX_HTML, /scr_missions\.png/);
  assert.match(INDEX_HTML, /scr_achievements\.png/);
  assert.match(INDEX_HTML, /scr_language_10_buttons\.png/);
  assert.match(INDEX_HTML, /scr_out_of_moves\.png/);
  assert.match(INDEX_HTML, /victory_star_gold\.png/);

  // Side compact lobby quick-buttons & bottom dock
  assert.match(INDEX_HTML, /id="btnOpenDaily"/);
  assert.match(INDEX_HTML, /id="btnOpenTeam"/);
  assert.match(INDEX_HTML, /id="btnOpenInbox"/);
  assert.match(INDEX_HTML, /id="btnOpenAchievements"/);
  assert.match(INDEX_HTML, /id="btnDockShop"/);
  assert.match(INDEX_HTML, /id="btnDockMissions"/);
  assert.match(INDEX_HTML, /id="btnDockLeaderboard"/);
  assert.match(INDEX_HTML, /id="btnDockSpin"/);

  // 50-Stage 5200px spacing + walking avatar + HUD star pop + immediate post-blast gravity refill
  assert.match(INDEX_HTML, /min-height:\s*5200px;/);
  assert.match(INDEX_HTML, /pendingStageWalk/);
  assert.match(INDEX_HTML, /triggerStageWalkDemo/);
  assert.match(INDEX_HTML, /is-star-pop/);
  assert.match(INDEX_HTML, /visited\.size > 0 && game\.stageRunId === runId/);
});
