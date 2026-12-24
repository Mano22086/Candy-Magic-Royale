const test = require("node:test");
const assert = require("node:assert/strict");
const Core = require("./js/gameplay/royal-master-core.js");

test("Pentatonic cascade multipliers follow exact ascending scale and clamp", () => {
  assert.deepEqual(
    [1, 2, 3, 4, 5, 6, 9].map((c) => Core.getCascadePitchMultiplier(c)),
    [1.0, 1.122, 1.26, 1.498, 1.682, 2.0, 2.0]
  );
});

test("Sound cooldown gate prevents duplicate rapid triggers within 50ms", () => {
  const gate = Core.createSoundCooldownGate(50);
  assert.equal(gate.canPlay("pop", 1000), true);
  assert.equal(gate.canPlay("pop", 1020), false);
  assert.equal(gate.canPlay("pop", 1050), true);
  assert.equal(gate.canPlay("rocket", 1055), true);
});

test("Landing squash clamps cleanly at 0.22 max compression", () => {
  const light = Core.computeLandingSquash(500);
  assert.equal(light.sy, 0.9);
  const heavy = Core.computeLandingSquash(1400);
  assert.equal(heavy.sy, 0.78);
});

test("Hidden rubber-band assist activates smoothly starting at 5 consecutive fails", () => {
  assert.equal(Core.computeRubberBandAssist(0).active, false);
  assert.equal(Core.computeRubberBandAssist(4).active, false);
  const r5 = Core.computeRubberBandAssist(5);
  assert.equal(r5.active, true);
  assert.ok(r5.goalColorBoost > 0);
  const r8 = Core.computeRubberBandAssist(8);
  assert.ok(r8.goalColorBoost > r5.goalColorBoost);
  assert.equal(Core.computeRubberBandAssist(20).goalColorBoost, r8.goalColorBoost);
});

test("Safe quit rule protects Heart before Move 1 and after win", () => {
  assert.equal(Core.shouldDeductHeartOnQuit(0, false), false);
  assert.equal(Core.shouldDeductHeartOnQuit(1, false), true);
  assert.equal(Core.shouldDeductHeartOnQuit(12, true), false);
});

test("Road Chests trigger at 15, 30, 45, 60 and scale rewards", () => {
  assert.equal(Core.isRoadChestMilestone(10), false);
  assert.equal(Core.isRoadChestMilestone(15), true);
  assert.equal(Core.isRoadChestMilestone(30), true);
  const r15 = Core.getRoadChestReward(15);
  const r30 = Core.getRoadChestReward(30);
  assert.ok(r30.coins > r15.coins);
  assert.ok(r30.gems > r15.gems);
  assert.equal(r15.unlimitedHeartMinutes, 0);
  assert.equal(Core.getRoadChestReward(45).unlimitedHeartMinutes, 15);
});

test("Real leaderboard filters bots, dedupes UIDs, and sorts by level > stars > score", () => {
  const sorted = Core.sortRealLeaderboard([
    { uid: "bot1", name: "Fake Bot", highestLevel: 999, totalStars: 999, isBot: true },
    { uid: "u1", name: "Ali", highestLevel: 12, totalStars: 30, totalScore: 5000 },
    { uid: "u2", name: "Maya", highestLevel: 12, totalStars: 35, totalScore: 1000 },
    { uid: "u3", name: "Omar", highestLevel: 15, totalStars: 10, totalScore: 500 },
    { uid: "u1", name: "Ali Dup", highestLevel: 99, totalStars: 99, totalScore: 9999 },
  ], "u2", 50);
  assert.equal(sorted.length, 3);
  assert.equal(sorted[0].uid, "u3");
  assert.equal(sorted[1].uid, "u2");
  assert.equal(sorted[1].isMe, true);
  assert.equal(sorted[2].uid, "u1");
});

test("Map pin grouping merges overlapping real players with extraCount", () => {
  const groups = Core.groupMapPinsByStage([
    { uid: "a", highestLevel: 5, name: "A" },
    { uid: "b", highestLevel: 5, name: "B" },
    { uid: "c", highestLevel: 5, name: "C" },
    { uid: "me", highestLevel: 5, name: "Me", isMe: true },
    { uid: "d", highestLevel: 12, name: "D" },
  ]);
  const g5 = groups.find((g) => g.level === 5);
  assert.equal(g5.count, 3);
  assert.equal(g5.extraCount, 2);
});

test("Cloud/local roadChestsClaimed merge unions and sorts unique stage numbers", () => {
  assert.deepEqual(Core.mergeHighestProgressArrays([30, 15], [15, 45]), [15, 30, 45]);
});

test("Star thresholds follow exact [40%, 75%, 110%] curve and combo banners match", () => {
  assert.deepEqual(Core.computeStarThresholdsFromBase(1000), [400, 750, 1100]);
  assert.equal(Core.getRoyalComboBanner(2), "");
  assert.equal(Core.getRoyalComboBanner(3), "SWEET!");
  assert.equal(Core.getRoyalComboBanner(4), "TASTY!");
  assert.equal(Core.getRoyalComboBanner(5), "DELICIOUS!");
  assert.equal(Core.getRoyalComboBanner(7), "DIVINE!");
});
