const test = require('node:test');
const assert = require('node:assert/strict');
const U = require('./js/candy/unified-build-engine.js');

test('Exact 1-based world/chunk formulas map levels cleanly across boundaries', () => {
  assert.equal(U.getWorldIndex(1), 0);
  assert.equal(U.getLocalLevel(1), 1);
  assert.equal(U.getWorldIndex(50), 0);
  assert.equal(U.getLocalLevel(50), 50);

  assert.equal(U.getWorldIndex(51), 1);
  assert.equal(U.getLocalLevel(51), 1);
  assert.equal(U.getWorldIndex(100), 1);
  assert.equal(U.getLocalLevel(100), 50);

  assert.equal(U.getWorldIndex(101), 2);
  assert.equal(U.getWorldIndex(151), 3);
  assert.equal(U.getFirstLevelOfWorld(0), 1);
  assert.equal(U.getLastLevelOfWorld(0), 50);
  assert.equal(U.getFirstLevelOfWorld(1), 51);
  assert.equal(U.getLastLevelOfWorld(1), 100);
  assert.equal(U.getFirstLevelOfWorld(24), 1201);
  assert.equal(U.getLastLevelOfWorld(24), 1250);
});

test('Chunk virtualization mounts ONLY nearby worlds (prev, current, next) and disposes distant chunks', () => {
  assert.deepEqual(U.getNearbyWorldIndices(0), [0, 1]);
  assert.deepEqual(U.getNearbyWorldIndices(1), [0, 1, 2]);
  assert.deepEqual(U.getNearbyWorldIndices(4), [3, 4, 5]);

  const diff = U.diffMountedChunks([0, 1, 2], U.getNearbyWorldIndices(3));
  assert.deepEqual(diff.active, [2, 3, 4]);
  assert.deepEqual(diff.toMount.sort((a, b) => a - b), [3, 4]);
  assert.deepEqual(diff.toDispose.sort((a, b) => a - b), [0, 1]);
});

test('Deterministic sine-wave placement clamps inside safe mobile margins and connects seamlessly 50->51', () => {
  for (let lvl = 1; lvl <= 250; lvl++) {
    const x = U.computeLevelNodeX(lvl, 390, 62);
    assert.ok(x >= 62 && x <= 328, `Level ${lvl} x=${x} out of safe margins`);
  }

  const chunk0 = U.computeChunkNodeLayout(0, { containerWidth: 390 });
  const chunk1 = U.computeChunkNodeLayout(1, { containerWidth: 390 });
  assert.equal(chunk0.nodes.length, 50);
  assert.equal(chunk1.nodes.length, 50);
  assert.equal(chunk0.nodes[49].globalLevel, 50);
  assert.equal(chunk1.nodes[0].globalLevel, 51);
  assert.equal(chunk0.nextBridge.globalLevel, 51);
  assert.equal(chunk0.nextBridge.x, chunk1.nodes[0].x);
  assert.equal(chunk1.prevBridge.globalLevel, 50);
  assert.equal(chunk1.prevBridge.x, chunk0.nodes[49].x);

  const svgD = U.buildGoldenPathSvgD(chunk1);
  assert.ok(svgD.startsWith('M '));
  assert.ok(svgD.includes(' C '));
});

test('Procedural WorldTheme cycles cleanly forever across infinite worlds', () => {
  assert.equal(U.WORLD_THEMES.length, 6);
  const w0 = U.getWorldTheme(0);
  const w6 = U.getWorldTheme(6);
  const w60 = U.getWorldTheme(60);
  assert.equal(w0.nameEn, 'Candy Meadow');
  assert.equal(w6.nameEn, 'Candy Meadow');
  assert.equal(w60.key, w0.key);
  assert.equal(w6.firstLevel, 301);
  assert.equal(w6.lastLevel, 350);
});

test('ProgressStore tracks highestUnlockedLevel, lastPlayedLevel, stars, bestScore, and orb sprites', () => {
  let p = U.createDefaultProgress();
  p = U.recordLevelCompletion(p, 1, 3, 9400);
  assert.equal(p.highestUnlockedLevel, 2);
  assert.equal(p.lastPlayedLevel, 1);
  assert.deepEqual(p.levels['1'], { completed: true, stars: 3, bestScore: 9400 });

  // Lower replay score/stars does not overwrite personal best
  p = U.recordLevelCompletion(p, 1, 1, 2100);
  assert.equal(p.levels['1'].stars, 3);
  assert.equal(p.levels['1'].bestScore, 9400);

  assert.equal(U.getOrbSpriteForLevel(1, p).sprite, './assets/orb_completed_emerald.webp');
  assert.equal(U.getOrbSpriteForLevel(2, p).sprite, './assets/orb_active_gold.webp');
  assert.equal(U.getOrbSpriteForLevel(10, p).sprite, './assets/orb_frosted_blue.webp');
  assert.equal(U.getOrbSpriteForLevel(11, p).sprite, './assets/orb_locked_padlock.webp');
});

test('Date.now() timers persist and format accurately across heartRegenAt, dailyOfferEndsAt, weeklyCupEndsAt', () => {
  const now = 1_700_000_000_000;
  const timers = U.createOrSyncTimers(null, now, true);
  assert.equal(timers.heartRegenAt, now + U.HEART_REGEN_MS);
  assert.equal(timers.dailyOfferEndsAt, now + U.DAILY_OFFER_MS);
  assert.equal(timers.weeklyCupEndsAt, now + U.WEEKLY_CUP_MS);
  assert.equal(U.formatCountdownHMS(30 * 60 * 1000), '30:00');
  assert.equal(U.formatCountdownHMS(3661 * 1000), '01:01:01');
});

test('Royal 9-obstacle unified sheet, Lv 1-10 curve (0 then <=3), and Finale Hit Sync return strictly targeted blast cells', () => {
  assert.equal(U.ROYAL_OBSTACLES.length, 9);
  assert.equal(U.getObstaclesForStage(1).length, 0);

  for (let s = 2; s <= 10; s++) {
    const obsList = U.getObstaclesForStage(s);
    const total = obsList.reduce((acc, item) => acc + item.count, 0);
    assert.ok(total >= 1 && total <= 3, `Stage ${s} total obstacles (${total}) must be in [1..3]`);
    assert.ok(obsList.length <= 3, `Stage ${s} obstacle types (${obsList.length}) must be <= 3`);
  }

  const s2 = U.getObstaclesForStage(2);
  assert.equal(s2[0].def.id, 'crystal_ice_dome');
  const s35 = U.getObstaclesForStage(35);
  assert.ok(s35.some((x) => x.def.id === 'royal_elixir_bottle'));

  const hCells = U.computeFinaleBlastCells('striped_h', 3, 4, 10, 8, null);
  assert.equal(hCells.length, 8);
  assert.ok(hCells.every((pt) => pt.r === 3));

  const vCells = U.computeFinaleBlastCells('striped_v', 3, 4, 10, 8, null);
  assert.equal(vCells.length, 10);
  assert.ok(vCells.every((pt) => pt.c === 4));

  const bCells = U.computeFinaleBlastCells('wrapped', 3, 4, 10, 8, null);
  assert.equal(bCells.length, 9);
  assert.ok(bCells.every((pt) => Math.abs(pt.r - 3) <= 1 && Math.abs(pt.c - 4) <= 1));
});
