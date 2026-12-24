/* ============================================================================
 * Candy Magic Royale — v4 20-Blocker Pack & Sections 24-76 Smoke Test Suite
 * Covers Section 68 requirements + pure logic guards.
 * ========================================================================== */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const B = require("./js/config/blockers-config.js");
const E = require("./js/config/economy.js");
const G = require("./js/gameplay/level-generator.js");
const Core = require("./js/gameplay/royal-master-core.js");
const Ad = require("./js/services/ad-service.js");

test("1. All 20 WebP blocker assets exist on disk and match manifest frame slicing", () => {
  const manifestPath = path.join(__dirname, "public/assets/blockers_v4/blockers_manifest.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  assert.equal(manifest.count, 20);
  assert.equal(manifest.blockers.length, 20);
  assert.equal(B.BLOCKERS.length, 20);

  for (const b of B.BLOCKERS) {
    const filePath = path.join(__dirname, "public/assets/blockers_v4", b.file);
    assert.ok(fs.existsSync(filePath), `Missing blocker asset: ${b.file}`);
    const stat = fs.statSync(filePath);
    assert.ok(stat.size > 1000, `Asset suspiciously small: ${b.file}`);
    assert.equal(b.bgSizeCss, `${b.frames * 100}% 100%`, `Wrong bg_size_css for ${b.file}`);
    const mEntry = manifest.blockers.find((x) => x.file === b.file);
    assert.ok(mEntry, `Manifest entry missing for ${b.file}`);
    assert.equal(mEntry.frames, b.frames);
    assert.equal(mEntry.width, b.frameWidth * b.frames);
  }
});

test("2. Levels 1-10 contain Ice underlay ONLY (sugar_frost_glass)", () => {
  for (let lvl = 1; lvl <= 10; lvl++) {
    const data = G.generateLevel(lvl);
    assert.ok(data.layers.underlay.length > 0, `Level ${lvl} missing Ice underlay`);
    assert.ok(data.layers.underlay.every((x) => x.id === "sugar_frost_glass"), `Level ${lvl} has non-Ice underlay`);
    assert.equal(data.layers.overlay.length, 0, `Level ${lvl} must not have overlay blockers`);
    assert.equal(data.layers.content.length, 0, `Level ${lvl} must not have content blockers`);
    assert.equal(data.layers.edges.length, 0, `Level ${lvl} must not have edges`);
  }
});

test("3. Royal Jelly is a standalone solid blocker with no candy beneath it", () => {
  const jelly = B.BLOCKERS_BY_ID.royal_jelly_tile;
  assert.equal(jelly.layer, "solid");
  assert.equal(jelly.passThrough, false);
  assert.equal(jelly.blocksSwap, true);
  assert.equal(jelly.blocksGravity, true);
  assert.equal(jelly.overlayOpacity, 1);

  // Generic overlay-first hit priority still holds for overlay blockers (e.g. Berry Glaze)
  const cell = {
    overlay: { id: "berry_glaze_shell", hp: 1 },
    underlay: { id: "sugar_frost_glass", hp: 1 },
  };
  assert.equal(Core.resolveHitLayerPriority(cell), "overlay");
  cell.overlay.hp = 0;
  assert.equal(Core.resolveHitLayerPriority(cell), "underlay");
});

test("4. Anti-repetition checks hold across 5 consecutive levels", () => {
  const levels = [25, 26, 27, 28, 29].map((n) => G.generateLevel(n));
  for (let i = 1; i < levels.length; i++) {
    assert.notEqual(levels[i].shape, levels[i - 1].shape, `Adjacent shape repeated at ${levels[i].levelNumber}`);
  }
  for (let i = 0; i < levels.length; i++) {
    for (let j = i + 1; j < levels.length && j <= i + 3; j++) {
      assert.notEqual(levels[i].pattern, levels[j].pattern, `Pattern repeated within 3 levels: ${levels[i].levelNumber} vs ${levels[j].levelNumber}`);
    }
  }
  // Deterministic reproducibility
  const a = G.generateLevel(616);
  const b = G.generateLevel(616);
  assert.equal(a.shape, b.shape);
  assert.equal(a.pattern, b.pattern);
  assert.deepEqual(a.blockers, b.blockers);
});

test("5. Save migration 12 -> 20 preserves coins, gems, stars, and migrates legacy blocker IDs", () => {
  const migrated = B.migrateSaveSchema({
    saveVersion: 1,
    coins: 1450,
    gems: 88,
    highestStage: 42,
    seenObstacles: ["crystal_ice_dome", "crown_choco_box", "mystery_crystal_egg"],
    dailyMissions: [{ id: "m1", blockerId: "velvet_sugar_box", target: 5 }],
  });
  assert.equal(migrated.saveVersion, 4);
  assert.equal(migrated.coins, 1450);
  assert.equal(migrated.gems, 88);
  assert.equal(migrated.highestStage, 42);
  assert.ok(migrated.seenBlockers.includes("berry_glaze_shell"));
  assert.ok(migrated.seenBlockers.includes("molten_fudge"));
  assert.ok(migrated.seenBlockers.includes("starlight_chest"));
  assert.equal(migrated.dailyMissions[0].blockerId, "biscuit_fortress");
});

test("6. Economy, claimId idempotency, clock-tamper guard, checksum, and unlocked-only missions", () => {
  assert.equal(E.getRescueMovePrice(0), 900);
  assert.ok(E.getRescueMovePrice(1) > 900);
  assert.deepEqual(E.DAILY_GIFT_PROGRESSION, [50, 75, 100, 150, 200, 250]);
  assert.equal(E.STREAK_CALENDAR_7[6].unlimitedHeartMinutes, 30);

  const c1 = E.tryClaimReward([], "daily_2026_12_24");
  assert.equal(c1.ok, true);
  const c2 = E.tryClaimReward(c1.claimedIds, "daily_2026_12_24");
  assert.equal(c2.ok, false);
  assert.equal(c2.reason, "already_claimed");

  const ck = E.evaluateClockIntegrity(2000000, 1000000);
  assert.equal(ck.tampered, true);
  assert.equal(ck.safeNowMs, 2000000);

  const save = { saveVersion: 4, coins: 500, gems: 10, highestStage: 20, winStreak: 3, claimedIds: ["a"] };
  const sum = E.computeSaveChecksum(save);
  assert.equal(E.verifySaveChecksum(save, sum), true);
  assert.equal(E.verifySaveChecksum({ ...save, coins: 99999 }, sum), false);

  // Level 15 player must never get Arcane Mixer (unlockStage 1010)
  const missions = E.generateUnlockedDailyMissions(15, "2026-12-24", B.BLOCKERS);
  assert.equal(missions.length, 3);
  for (const m of missions) {
    if (m.blockerId) {
      const def = B.BLOCKERS_BY_ID[m.blockerId];
      assert.ok(def.unlockStage <= 15, `Locked blocker ${m.blockerId} leaked into Lv15 mission`);
    }
  }
});

test("7. Cascade acceleration, Trauma² shake, axis-snap, magnetic drag, fences & weighted bag", () => {
  assert.equal(Core.MAX_CASCADE_WAVES, 40);
  assert.equal(Core.getCascadeDurationMultiplier(0), 1);
  assert.equal(Core.getCascadeDurationMultiplier(2), 0.88);
  assert.equal(Core.getCascadeDurationMultiplier(20), 0.68);

  const shake = Core.createTraumaShake(2.8);
  shake.add("striped");
  assert.equal(shake.getTrauma(), 0.25);
  shake.add("color_bomb");
  assert.equal(shake.getTrauma(), 1);
  shake.decay(0.5);
  assert.equal(shake.getTrauma(), 0);

  assert.equal(Core.resolveAxisSnapDirection(18, 9, 10).axis, "horizontal");
  assert.equal(Core.resolveAxisSnapDirection(7, 16, 10).axis, "vertical");
  assert.equal(Core.resolveAxisSnapDirection(3, 4, 10), null);

  const drag = Core.computeMagneticDragOffset(80, 0, 48);
  assert.equal(drag.x, 12); // 0.25 * 48

  const edges = [[{ right: true }, { left: true }]];
  assert.equal(Core.canCrossCellEdge(edges, 0, 0, 0, 1), false);
  assert.equal(Core.canCrossCellEdge([[{}, {}]], 0, 0, 0, 1), true);

  const baseP = Core.computeWeightedColorProbabilities(6, [10, 10, 10, 10, 10, 2], [0], 0);
  const tiltP = Core.computeWeightedColorProbabilities(6, [10, 10, 10, 10, 10, 2], [0], 10);
  assert.ok(tiltP[5] < baseP[5], "Soft color tilt should lower least-present non-goal color at failCount>=10");
});

test("8. AdService enforces valid placements and single-use rescue tracking", async () => {
  Ad.resetAttemptRescue("run1");
  const r1 = await Ad.showRewardedAd(Ad.PLACEMENTS.RESCUE_MOVES, { attemptKey: "run1", previewDelayMs: 0 });
  assert.equal(r1.rewarded, true);
  assert.ok(r1.claimId);
  const r2 = await Ad.showRewardedAd(Ad.PLACEMENTS.RESCUE_MOVES, { attemptKey: "run1", previewDelayMs: 0 });
  assert.equal(r2.rewarded, false);
  assert.equal(r2.reason, "rescue_already_used");
});
