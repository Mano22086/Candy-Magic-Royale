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
  assert.match(INDEX_HTML, /movable:\s*!isFixedSpawner/);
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

  assert.match(INDEX_HTML, /left:\s*18%;[\s\S]*?top:\s*65\.5%;[\s\S]*?width:\s*64%;[\s\S]*?height:\s*9\.2%/);
  assert.match(INDEX_HTML, /left:\s*26\.5%;[\s\S]*?top:\s*76\.5%;[\s\S]*?width:\s*21%;[\s\S]*?height:\s*12%/);
  assert.match(INDEX_HTML, /left:\s*52\.5%;[\s\S]*?top:\s*76\.5%;[\s\S]*?width:\s*21%;[\s\S]*?height:\s*12%/);
  assert.match(INDEX_HTML, /مملكة البهجة[\s\S]*left:\s*83,\s*top:\s*75/);
  assert.match(INDEX_HTML, /مملكة الآيس كريم[\s\S]*left:\s*44,\s*top:\s*61/);
  assert.match(INDEX_HTML, /مملكة الفراولة[\s\S]*left:\s*83,\s*top:\s*43/);
  assert.match(INDEX_HTML, /مملكة الشوكولاتة[\s\S]*left:\s*56,\s*top:\s*32/);
  assert.match(INDEX_HTML, /مملكة الكراميل[\s\S]*left:\s*20,\s*top:\s*27/);
  assert.match(INDEX_HTML, /backdrop-filter:\s*grayscale\(100%\)\s*brightness\(0\.82\)/);
  assert.match(INDEX_HTML, /@keyframes lockGoldenShake/);
  assert.match(INDEX_HTML, /@keyframes lockGoldenBurst/);
  assert.match(INDEX_HTML, /@keyframes goldenShockwaveRing/);
  assert.match(INDEX_HTML, /عوالم لا نهائية/);
  assert.match(INDEX_HTML, /ابدأ اللعب/);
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

  // Exact full-landmark grayscale mask coordinates for Realms 2..5
  assert.match(INDEX_HTML, /left:\s*41,\s*top:\s*55,\s*width:\s*42,\s*height:\s*22/);
  assert.match(INDEX_HTML, /left:\s*81,\s*top:\s*38,\s*width:\s*34,\s*height:\s*22/);
  assert.match(INDEX_HTML, /left:\s*57,\s*top:\s*28,\s*width:\s*36,\s*height:\s*20/);
  assert.match(INDEX_HTML, /left:\s*19,\s*top:\s*23,\s*width:\s*38,\s*height:\s*20/);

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



