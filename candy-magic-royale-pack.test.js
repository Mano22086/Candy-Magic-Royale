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


