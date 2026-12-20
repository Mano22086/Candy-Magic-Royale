const test = require("node:test");
const assert = require("node:assert/strict");
const M4K = require("./js/candy/world-map-4k-engine.js");

test("BAKED_STAGE_NODES contains all 98 normalized path-ordered nodes and 4 crowns matching endless-map.html", () => {
  assert.equal(M4K.STAGES_PER_CYCLE, 98);
  assert.equal(M4K.BAKED_STAGE_NODES.length, 98);

  const crowns = M4K.BAKED_STAGE_NODES.filter((n) => n.isCrown).map((n) => n.index);
  assert.deepEqual(crowns, [25, 49, 73, 98]);

  for (let i = 0; i < M4K.BAKED_STAGE_NODES.length; i++) {
    const n = M4K.BAKED_STAGE_NODES[i];
    assert.equal(n.index, i + 1);
    assert.ok(n.xPercent > 0 && n.xPercent < 1);
    assert.ok(n.yPercent > 0 && n.yPercent < 1);
    assert.ok(n.wPercent > 0 && n.hPercent > 0);
  }
  assert.ok(M4K.BAKED_STAGE_NODES[0].yPercent > 0.99);
  assert.ok(M4K.BAKED_STAGE_NODES[97].yPercent < 0.02);
});

test("computeTileDrawHeight preserves 1080x7269 native aspect ratio", () => {
  const th390 = M4K.computeTileDrawHeight(390);
  assert.ok(Math.abs(th390 - (7269 / 1080) * 390) < 1e-6);
  const th560 = M4K.computeTileDrawHeight(560);
  assert.ok(Math.abs(th560 - (7269 / 1080) * 560) < 1e-6);
});

test("clampPos and computeEndlessTiles seamlessly recycle 3 tiles upward without negative cycles", () => {
  const th = M4K.computeTileDrawHeight(390);
  const vh = 844;

  assert.equal(M4K.clampPos(-120), 0);
  assert.equal(M4K.clampPos(0), 0);
  assert.equal(M4K.clampPos(5000), 5000);

  const startTiles = M4K.computeEndlessTiles(0, th, vh, 16);
  assert.deepEqual(startTiles.map((t) => t.cycleIndex), [0, 1, 2]);
  assert.ok(Math.abs(startTiles[0].drawY - (vh - 16 - th)) < 1e-6);
  assert.ok(Math.abs(startTiles[0].drawY - startTiles[1].drawY - th) < 1e-6);

  const seamPos = th - 180;
  const seamTiles = M4K.computeEndlessTiles(seamPos, th, vh, 16);
  assert.deepEqual(seamTiles.map((t) => t.cycleIndex), [0, 1, 2]);
  assert.ok(seamTiles[1].drawY < seamTiles[0].drawY);

  const highPos = th * 2 + 220;
  const highTiles = M4K.computeEndlessTiles(highPos, th, vh, 16);
  assert.deepEqual(highTiles.map((t) => t.cycleIndex), [1, 2, 3]);
});

test("getVisibleStageNodes increments stages infinitely across 98->99 cycle seams and distinguishes state/stars", () => {
  const vw = 390;
  const vh = 844;
  const th = M4K.computeTileDrawHeight(vw);
  const stars = { "1": 3, "98": 2 };

  const maxS = M4K.computeMaxScrollY(th, vh);
  const bottomNodes = M4K.getVisibleStageNodes(maxS, vw, vh, th, 1, stars);
  const s1 = bottomNodes.find((n) => n.stageNumber === 1);
  assert.ok(s1, "Stage 1 should be visible at bottom start");
  assert.equal(s1.status, "current");
  assert.equal(s1.unlocked, true);
  assert.ok(s1.y > 0 && s1.y < vh);

  const seamNodes = M4K.getVisibleStageNodes(-150, vw, vh, th, 99, stars);
  const s98 = seamNodes.find((n) => n.stageNumber === 98);
  const s99 = seamNodes.find((n) => n.stageNumber === 99);
  const s100 = seamNodes.find((n) => n.stageNumber === 100);
  assert.ok(s98 && s99 && s100);
  assert.equal(s98.status, "completed");
  assert.equal(s98.stars, 2);
  assert.equal(s98.isCrown, true);
  assert.equal(s99.status, "current");
  assert.equal(s100.status, "locked");
  assert.ok(s99.y < s98.y, "Stage 99 sits above Stage 98 along the road");
});

test("hitTestStageNode and isTapMovement distinguish drag vs tap accurately", () => {
  const vw = 390;
  const vh = 844;
  const th = M4K.computeTileDrawHeight(vw);
  const maxS = M4K.computeMaxScrollY(th, vh);
  const nodes = M4K.getVisibleStageNodes(maxS, vw, vh, th, 5, {});
  const s1 = nodes.find((n) => n.stageNumber === 1);

  assert.equal(M4K.hitTestStageNode(s1.x, s1.y, nodes)?.stageNumber, 1);
  assert.equal(M4K.hitTestStageNode(s1.x + 6, s1.y - 4, nodes)?.stageNumber, 1);
  assert.equal(M4K.hitTestStageNode(0, 0, nodes), null);

  assert.equal(M4K.isTapMovement(100, 200, 104, 205), true);
  assert.equal(M4K.isTapMovement(100, 200, 108, 200), false);
  assert.equal(M4K.isTapMovement(100, 200, 100, 212), false);
});

test("computePosForStage centers cycled stages and stepInertia decays with 0.95", () => {
  const vh = 844;
  const th = M4K.computeTileDrawHeight(390);
  assert.equal(M4K.computePosForStage(1, vh, th, 16), 0);

  const pos102 = M4K.computePosForStage(102, vh, th, 16);
  const tiles = M4K.computeEndlessTiles(pos102, th, vh, 16);
  const tile1 = tiles.find((t) => t.cycleIndex === 1);
  assert.ok(tile1, "Cycle 1 tile should be visible for stage 102");
  const node4 = M4K.BAKED_STAGE_NODES[3];
  const screenY = tile1.drawY + node4.yPercent * th;
  assert.ok(screenY > 120 && screenY < vh - 140);

  const v1 = M4K.stepInertia(10, 16.6667);
  assert.ok(Math.abs(v1 - 9.5) < 0.05);
  assert.equal(M4K.stepInertia(0.15, 16.6667), 0);
});
