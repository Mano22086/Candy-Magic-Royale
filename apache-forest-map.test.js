"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const ApacheMap = require("./js/candy/apache-forest-map.js");

test("World 4 (index 3) is Candy Kingdom and World 5 (index 4) is Enchanted Forest", () => {
  const w4 = ApacheMap.getBiomeThemeForWorld(3);
  const w5 = ApacheMap.getBiomeThemeForWorld(4);
  assert.equal(w4.worldNumber, 4);
  assert.equal(w4.primaryBiome, "candy_kingdom");
  assert.match(w4.subSignAr, /الحلويات/);

  assert.equal(w5.worldNumber, 5);
  assert.equal(w5.primaryBiome, "enchanted_forest");
  assert.match(w5.subSignAr, /الغابة/);

  assert.equal(ApacheMap.getBiomeForLevel(151), "candy_kingdom");
  assert.equal(ApacheMap.getBiomeForLevel(200), "candy_kingdom");
  assert.equal(ApacheMap.getBiomeForLevel(201), "enchanted_forest");
  assert.equal(ApacheMap.getBiomeForLevel(250), "enchanted_forest");
});

test("Opening world visually transitions from Candy Kingdom (1-25) into Enchanted Forest (26-50)", () => {
  assert.equal(ApacheMap.getBiomeForLevel(1), "candy_kingdom");
  assert.equal(ApacheMap.getBiomeForLevel(25), "candy_kingdom");
  assert.equal(ApacheMap.getBiomeForLevel(26), "enchanted_forest");
  assert.equal(ApacheMap.getBiomeForLevel(50), "enchanted_forest");
});

test("Chunk layout produces unique sequential level numbers without duplicates or skips and seamless road seams", () => {
  const c0 = ApacheMap.computeApacheChunkLayout(0, { containerWidth: 390 });
  const c1 = ApacheMap.computeApacheChunkLayout(1, { containerWidth: 390 });

  assert.equal(c0.nodes.length, 50);
  assert.equal(c1.nodes.length, 50);
  assert.equal(c0.nodes[0].globalLevel, 1);
  assert.equal(c0.nodes[49].globalLevel, 50);
  assert.equal(c1.nodes[0].globalLevel, 51);
  assert.equal(c1.nodes[49].globalLevel, 100);

  const ids = [...c0.nodes, ...c1.nodes].map((n) => n.globalLevel);
  assert.equal(new Set(ids).size, 100);
  for (let i = 0; i < ids.length; i++) {
    assert.equal(ids[i], i + 1);
  }

  // Seam alignment: c0 top bridge points to level 51 X, c1 bottom bridge points to level 50 X
  assert.equal(c0.nextBridge.globalLevel, 51);
  assert.equal(c0.nextBridge.x, c1.nodes[0].x);
  assert.equal(c1.prevBridge.globalLevel, 50);
  assert.equal(c1.prevBridge.x, c0.nodes[49].x);

  const d0 = ApacheMap.buildRoadSvgPathD(c0);
  assert.ok(d0.startsWith("M "));
  assert.ok(d0.includes(" C "));
});

test("Winding X coordinates clamp safely clear of narrow mobile edges and right event dock", () => {
  for (let lvl = 1; lvl <= 250; lvl++) {
    const x = ApacheMap.computeApachePathX(lvl, 390);
    assert.ok(x >= 54, `level ${lvl} x=${x} too close to left edge`);
    assert.ok(x <= 390 - 74, `level ${lvl} x=${x} overlaps right event dock`);
  }
});

test("Level states preserve player progress, earned stars, current active crown, and lock future stages", () => {
  const player = {
    highestStage: 18,
    starsByStage: { "1": 3, "2": 2, "17": 1 },
  };
  const caps = { highestStage: player.highestStage };

  const s1 = ApacheMap.getLevelNodeState(1, player, caps);
  assert.equal(s1.kind, "completed");
  assert.equal(s1.stars, 3);
  assert.equal(ApacheMap.canLaunchLevel(1, player, caps), true);

  const s2 = ApacheMap.getLevelNodeState(2, player, caps);
  assert.equal(s2.kind, "completed");
  assert.equal(s2.stars, 2);

  // Stage with unlocked index < highestStage still gets at least 1 star fallback if map missing
  const s5 = ApacheMap.getLevelNodeState(5, player, caps);
  assert.equal(s5.kind, "completed");
  assert.equal(s5.stars, 1);

  const s18 = ApacheMap.getLevelNodeState(18, player, caps);
  assert.equal(s18.kind, "active");
  assert.equal(s18.isCurrent, true);
  assert.equal(ApacheMap.canLaunchLevel(18, player, caps), true);

  const s19 = ApacheMap.getLevelNodeState(19, player, caps);
  assert.equal(s19.kind, "locked");
  assert.equal(s19.unlocked, false);
  assert.equal(ApacheMap.canLaunchLevel(19, player, caps), false);
});

test("Finite catalog caps levels without inventing unplayable stages beyond maxAvailableLevel", () => {
  const player = { highestStage: 65, starsByStage: {} };
  const layout = ApacheMap.computeApacheChunkLayout(1, {
    containerWidth: 390,
    maxAvailableLevel: 65,
  });
  assert.equal(layout.nodes.length, 15);
  assert.equal(layout.nodes[layout.nodes.length - 1].globalLevel, 65);
  assert.equal(layout.nextBridge, null);

  const beyond = ApacheMap.getLevelNodeState(66, player, { highestStage: 65, maxAvailableLevel: 65 });
  assert.equal(beyond.exists, false);
  assert.equal(ApacheMap.canLaunchLevel(66, player, { highestStage: 65, maxAvailableLevel: 65 }), false);
});

test("Camera scroll position centers active node cleanly and never returns negative values", () => {
  assert.equal(ApacheMap.computeCameraScrollTop(200, 844), 0);
  const mid = ApacheMap.computeCameraScrollTop(2500, 844);
  assert.ok(mid > 1900 && mid < 2200);
});
