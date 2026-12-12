const test = require("node:test");
const assert = require("node:assert/strict");
const M4K = require("./js/candy/world-map-4k-engine.js");

test("BAKED_STAGE_NODES contains all 92 normalized path-ordered nodes and 4 crowns", () => {
  assert.equal(M4K.STAGES_PER_CYCLE, 92);
  assert.equal(M4K.BAKED_STAGE_NODES.length, 92);

  const crowns = M4K.BAKED_STAGE_NODES.filter((n) => n.isCrown).map((n) => n.index);
  assert.deepEqual(crowns, [24, 47, 68, 92]);

  for (let i = 0; i < M4K.BAKED_STAGE_NODES.length; i++) {
    const n = M4K.BAKED_STAGE_NODES[i];
    assert.equal(n.index, i + 1);
    assert.ok(n.xPercent > 0 && n.xPercent < 1);
    assert.ok(n.yPercent > 0 && n.yPercent < 1);
    assert.ok(n.wPercent > 0 && n.hPercent > 0);
  }
  assert.ok(M4K.BAKED_STAGE_NODES[0].yPercent > 0.99);
  assert.ok(M4K.BAKED_STAGE_NODES[91].yPercent < 0.03);
});

test("computeTileDrawHeight preserves 2160x14538 native aspect ratio", () => {
  const th390 = M4K.computeTileDrawHeight(390);
  assert.ok(Math.abs(th390 - (14538 / 2160) * 390) < 1e-6);
  const th560 = M4K.computeTileDrawHeight(560);
  assert.ok(Math.abs(th560 - (14538 / 2160) * 560) < 1e-6);
});

test("clampScrollY locks bottom boundary and allows infinite negative upward scroll", () => {
  const th = M4K.computeTileDrawHeight(390);
  const vh = 844;
  const maxDefault = M4K.computeMaxScrollY(th, vh);
  assert.ok(Math.abs(maxDefault - (th - vh)) < 1e-6);

  assert.equal(M4K.clampScrollY(maxDefault + 500, th, vh), maxDefault);
  assert.equal(M4K.clampScrollY(0, th, vh), 0);
  assert.equal(M4K.clampScrollY(-12000, th, vh), -12000);
  assert.equal(M4K.clampScrollY(th - vh + 200, th, vh, 0), th - vh);
});

test("computeTileSlices seamlessly wraps modulo tiles upward without cycle -1", () => {
  const th = M4K.computeTileDrawHeight(390);
  const vh = 844;

  // Bottom-most start position: only cycle 0 appears
  const maxS = M4K.computeMaxScrollY(th, vh);
  const bottomSlices = M4K.computeTileSlices(maxS, th, vh);
  assert.deepEqual(bottomSlices.map((s) => s.cycleIndex), [0]);

  // Crossing seam between cycle 0 and cycle 1 (y = 0 -> 14538)
  const seamSlices = M4K.computeTileSlices(-180, th, vh);
  assert.deepEqual(seamSlices.map((s) => s.cycleIndex), [1, 0]);
  assert.ok(Math.abs(seamSlices[1].drawY - seamSlices[0].drawY - th) < 1e-6);
  assert.ok(seamSlices[1].drawY > 0 && seamSlices[1].drawY < vh);

  // Far upward crossing seam between cycle 2 and cycle 3
  const highScroll = -2 * th - 220;
  const highSlices = M4K.computeTileSlices(highScroll, th, vh);
  assert.deepEqual(highSlices.map((s) => s.cycleIndex), [3, 2]);
});

test("getVisibleStageNodes increments stages infinitely across cycle seams and distinguishes state/stars", () => {
  const vw = 390;
  const vh = 844;
  const th = M4K.computeTileDrawHeight(vw);
  const stars = { "1": 3, "92": 2 };

  // Bottom start: Stage 1 is visible above the bottom dock and unlocked
  const maxS = M4K.computeMaxScrollY(th, vh);
  const bottomNodes = M4K.getVisibleStageNodes(maxS, vw, vh, th, 1, stars);
  const s1 = bottomNodes.find((n) => n.stageNumber === 1);
  assert.ok(s1, "Stage 1 should be visible at bottom start");
  assert.equal(s1.status, "current");
  assert.equal(s1.unlocked, true);
  assert.ok(s1.y > 0 && s1.y < vh, `Stage 1 (${s1.y}) should be visible inside viewport (${vh})`);

  // Seam scroll around Stage 92 & Stage 93
  const seamNodes = M4K.getVisibleStageNodes(-150, vw, vh, th, 93, stars);
  const s92 = seamNodes.find((n) => n.stageNumber === 92);
  const s93 = seamNodes.find((n) => n.stageNumber === 93);
  const s94 = seamNodes.find((n) => n.stageNumber === 94);
  assert.ok(s92 && s93 && s94);
  assert.equal(s92.status, "completed");
  assert.equal(s92.stars, 2);
  assert.equal(s92.isCrown, true);
  assert.equal(s93.status, "current");
  assert.equal(s94.status, "locked");
  assert.ok(s93.y < s92.y, "Stage 93 sits above Stage 92 along the road");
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

test("computeScrollYForStage centers higher/cycled stages and stepInertia decays with 0.94", () => {
  const vh = 844;
  const th = M4K.computeTileDrawHeight(390);
  const sy95 = M4K.computeScrollYForStage(95, vh, th);
  const nodes = M4K.getVisibleStageNodes(sy95, 390, vh, th, 95, {});
  const s95 = nodes.find((n) => n.stageNumber === 95);
  assert.ok(s95);
  assert.ok(s95.y > 120 && s95.y < vh - 140);

  const v1 = M4K.stepInertia(10, 16.6667);
  assert.ok(Math.abs(v1 - 9.4) < 0.05);
  assert.equal(M4K.stepInertia(0.02, 16.6667), 0);
});
