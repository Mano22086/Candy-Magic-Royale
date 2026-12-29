/* ============================================================================
 * Candy Magic Royale — v5 32-Tile Blocker Pack & Progression Test Suite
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

test("1. All 32 logical blockers map to 31 crisp WebP assets on disk matching manifest", () => {
  const manifestPath = path.join(__dirname, "public/assets/blockers_v5/blockers_manifest.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  assert.equal(manifest.version, "5.0.0");
  assert.equal(manifest.tileCount, 32);
  assert.equal(B.BLOCKERS.length, 32);

  const uniqueFiles = new Set();
  for (const b of B.BLOCKERS) {
    const filePath = path.join(__dirname, "public/assets/blockers_v5", b.file);
    assert.ok(fs.existsSync(filePath), `Missing blocker asset: ${b.file}`);
    const stat = fs.statSync(filePath);
    assert.ok(stat.size > 1000, `Asset suspiciously small: ${b.file}`);
    assert.equal(b.bgSizeCss, `${b.frames * 100}% 100%`, `Wrong bgSizeCss for ${b.file}`);
    const baseKey = b.file.replace(/\.webp$/, "");
    const mEntry = manifest.sprites[baseKey];
    assert.ok(mEntry, `Manifest entry missing for ${b.file}`);
    assert.equal(mEntry.frames, b.frames);
    assert.equal(mEntry.width, b.frameWidth * b.frames);
    uniqueFiles.add(b.file);
  }
  assert.equal(uniqueFiles.size, 31);
});

test("2. Stage 1 has zero blockers, Stage 2-4 have full 80-cell Ice board, Stages 1-20 use 4-5 colors", () => {
  const s1 = G.generateLevel(1);
  assert.equal(s1.layers.underlay.length, 0);
  assert.equal(s1.layers.overlay.length, 0);
  assert.equal(s1.layers.content.length, 0);
  assert.equal(s1.layers.cannons.length, 0);

  for (let lvl = 2; lvl <= 4; lvl++) {
    const data = G.generateLevel(lvl);
    assert.equal(data.layers.underlay.length, 80, `Level ${lvl} expected full 80-cell Ice board`);
    assert.ok(data.layers.underlay.every((x) => x.id === "ice_layer_2_dark" || x.id === "ice_layer_1_clear"));
    assert.equal(data.layers.overlay.length, 0);
    assert.equal(data.layers.content.length, 0);
  }
  for (let lvl = 1; lvl <= 20; lvl++) {
    const d = G.generateLevel(lvl);
    assert.ok(d.colorsCount >= 4 && d.colorsCount <= 5, `Level ${lvl} expected 4-5 colors, got ${d.colorsCount}`);
  }
});

test("3. Heavy Chocolate & Ice presence in Levels 5-250, Drop Goals+Exit Gates at 51+, Cannon at 150+", () => {
  let ice = 0;
  let choco = 0;
  for (let lvl = 5; lvl <= 250; lvl++) {
    const d = G.generateLevel(lvl);
    if (d.layers.underlay.length > 0) ice++;
    if (d.layers.content.some((x) => x.id === "dark_chocolate" || x.id === "white_chocolate" || x.id === "chocolate_fountain")) {
      choco++;
    }
  }
  assert.ok(ice >= 180, `Expected strong Ice presence in Lv5-250, got ${ice}`);
  assert.ok(choco >= 190, `Expected strong Chocolate presence in Lv5-250, got ${choco}`);

  const s60 = G.generateLevel(60);
  assert.ok(s60.layers.dropGoals.length >= 1);
  assert.equal(s60.layers.exitGates.length, s60.layers.dropGoals.length);

  const s150 = G.generateLevel(150);
  assert.ok(s150.layers.cannons.length >= 1);
  assert.equal(s150.layers.cannons[0].intervalMoves, 4);
  assert.equal(s150.layers.exitGates.length, 3);
});

test("4. Anti-repetition checks hold across consecutive levels & deterministic seeds", () => {
  const levels = [25, 26, 27, 28, 29].map((n) => G.generateLevel(n));
  for (let i = 1; i < levels.length; i++) {
    assert.notEqual(levels[i].shape, levels[i - 1].shape);
  }
  for (let i = 0; i < levels.length; i++) {
    for (let j = i + 1; j < levels.length && j <= i + 3; j++) {
      assert.notEqual(levels[i].pattern, levels[j].pattern);
    }
  }
  const a = G.generateLevel(222);
  const b = G.generateLevel(222);
  assert.equal(a.shape, b.shape);
  assert.equal(a.pattern, b.pattern);
  assert.deepEqual(a.blockers, b.blockers);
});

test("5. Save migration v3/v4 -> v5 preserves coins, gems, stars & migrates legacy IDs", () => {
  const migrated = B.migrateSaveSchema({
    saveVersion: 1,
    coins: 1450,
    gems: 88,
    highestStage: 42,
    seenObstacles: ["crystal_ice_dome", "crown_choco_box", "royal_jelly_tile", "sugar_frost_glass"],
    dailyMissions: [{ id: "m1", blockerId: "velvet_sugar_box", target: 5 }],
  });
  assert.equal(migrated.saveVersion, 5);
  assert.equal(migrated.coins, 1450);
  assert.equal(migrated.gems, 88);
  assert.equal(migrated.highestStage, 42);
  assert.ok(migrated.seenBlockers.includes("marmalade_bubble"));
  assert.ok(migrated.seenBlockers.includes("dark_chocolate"));
  assert.ok(migrated.seenBlockers.includes("marshmallow_block"));
  assert.ok(migrated.seenBlockers.includes("ice_layer_2_dark"));
  assert.equal(migrated.dailyMissions[0].blockerId, "sugar_crate");
});

test("6. Damage frame stepping produces zero x2 text logic and exact 0->1->2 states", () => {
  assert.equal(B.getBlockerFrameIndex("ice_layer_2_dark", 2, 2), 0);
  assert.equal(B.getBlockerFrameIndex("ice_layer_2_dark", 1, 2), 1);
  assert.equal(B.getBlockerFrameIndex("frosting_block", 3, 3), 0);
  assert.equal(B.getBlockerFrameIndex("frosting_block", 2, 3), 1);
  assert.equal(B.getBlockerFrameIndex("frosting_block", 0, 3), 2);
});

test("7. Economy, claimId idempotency, clock-tamper guard, checksum, and unlocked-only missions", () => {
  assert.equal(E.getRescueMovePrice(0), 900);
  assert.ok(E.getRescueMovePrice(1) > 900);
  assert.deepEqual(E.DAILY_GIFT_PROGRESSION, [50, 75, 100, 150, 200, 250]);
  assert.equal(E.STREAK_CALENDAR_7[6].unlimitedHeartMinutes, 30);

  const c1 = E.tryClaimReward([], "daily_2026_12_24");
  assert.equal(c1.ok, true);
  const c2 = E.tryClaimReward(c1.claimedIds, "daily_2026_12_24");
  assert.equal(c2.ok, false);

  const ck = E.evaluateClockIntegrity(2000000, 1000000);
  assert.equal(ck.tampered, true);

  const save = { saveVersion: 5, coins: 500, gems: 10, highestStage: 20, winStreak: 3, claimedIds: ["a"] };
  const sum = E.computeSaveChecksum(save);
  assert.equal(E.verifySaveChecksum(save, sum), true);

  const missions = E.generateUnlockedDailyMissions(15, "2026-12-24", B.BLOCKERS);
  assert.equal(missions.length, 3);
  for (const m of missions) {
    if (m.blockerId) {
      const def = B.BLOCKERS_BY_ID[m.blockerId];
      assert.ok(def.unlockStage <= 15, `Locked blocker ${m.blockerId} leaked into Lv15 mission`);
    }
  }
});

test("8. Single unified color bomb is used everywhere in index.html & AdService guard holds", async () => {
  const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  assert.ok(html.includes("return SM.colorBombs.classicGems"), "Color-bomb rendering must use the single manifest sprite");
  assert.ok(html.includes("sprite: M3.SPRITE_MANIFEST.colorBombs.classicGems"), "Color-bomb effects must use the same manifest sprite");
  assert.equal(html.includes("piece.royalPrism ?"), false, "Duplicate color bomb branch must be removed");
  assert.ok(html.includes("getAllBlockerSheetUrls"), "Active obstacle sheets must resolve from the current blocker manifest");

  Ad.resetAttemptRescue("run1");
  const r1 = await Ad.showRewardedAd(Ad.PLACEMENTS.RESCUE_MOVES, { attemptKey: "run1", previewDelayMs: 0 });
  assert.equal(r1.rewarded, true);
  const r2 = await Ad.showRewardedAd(Ad.PLACEMENTS.RESCUE_MOVES, { attemptKey: "run1", previewDelayMs: 0 });
  assert.equal(r2.rewarded, false);
});

test("9. Candy Crush 10x8 layouts: Level 40 has 2 bottom rows + 3 rows above & supports Level 10,000", () => {
  assert.equal(G.ROWS, 10);
  assert.equal(G.COLS, 8);
  assert.equal(G.PLACEMENT_PATTERNS.length, 12);

  const s40 = G.generateLevel(40);
  assert.equal(s40.pattern, "layered_strata_2_3");
  const all40 = [...s40.layers.content, ...s40.layers.overlay];
  const rowCount = (r) => all40.filter((x) => x.r === r).length;
  assert.equal(rowCount(8), 8);
  assert.equal(rowCount(9), 8);
  assert.equal(rowCount(5), 8);
  assert.equal(rowCount(6), 8);
  assert.equal(rowCount(7), 8);

  const s10kA = G.generateLevel(10000);
  const s10kB = G.generateLevel(10000);
  assert.equal(s10kA.pattern, s10kB.pattern);
  assert.equal(s10kA.shape, s10kB.shape);
  assert.ok(s10kA.layers.cannons.length >= 1);
  assert.ok(s10kA.playableCells >= 24);
});

test("10. chocolate_fountain & dark_chocolate excluded from goals; overlay breaks keep candy underneath", () => {
  const excluded = new Set([
    "chocolate_fountain",
    "fudge_fountain",
    "dark_chocolate",
    "crown_choco_box",
    "molten_fudge",
  ]);
  for (let lvl = 1; lvl <= 500; lvl++) {
    const d = G.generateLevel(lvl);
    assert.ok(d.goals.length >= 1, `Level ${lvl} must retain at least 1 goal`);
    for (const g of d.goals) {
      assert.equal(
        excluded.has(g.blockerId),
        false,
        `Level ${lvl} must not include ${g.blockerId} as a goal`
      );
    }
  }
  const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  assert.equal(
    html.includes("if (cell.overlay) {\n          damageObstacleAt(r, c, true);\n          if (cell.overlay) return;"),
    false,
    "detonateCell must not fall through and destroy candy when an overlay breaks"
  );
  assert.ok(
    html.includes("isChocoFountainObs"),
    "postTurnObstacleTick must handle chocolate_fountain spawning dark_chocolate"
  );
});

test("11. honeycomb_overlay is a solid spreading blocker with zero candies underneath", () => {
  const def = B.BLOCKERS_BY_ID.honeycomb_overlay;
  assert.equal(def.layer, "solid");
  assert.equal(def.spreads, true);
  assert.equal(def.blocksSwap, true);
  assert.equal(def.blocksGravity, true);

  let foundHoneyStage = null;
  for (let lvl = 1; lvl <= 500; lvl++) {
    const d = G.generateLevel(lvl);
    assert.equal(
      d.layers.overlay.some((x) => x.id === "honeycomb_overlay"),
      false,
      `Level ${lvl} must never place honeycomb_overlay in overlay layer`
    );
    if (!foundHoneyStage && d.layers.content.some((x) => x.id === "honeycomb_overlay")) {
      foundHoneyStage = lvl;
    }
  }
  assert.ok(foundHoneyStage, "Must find at least one stage containing honeycomb_overlay in content layer");

  const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  assert.ok(html.includes("isHoneyBlockerId"), "prepareDeterministicStage must strip pieces under honey");
  assert.ok(html.includes("isHoneyObs"), "postTurnObstacleTick must spread honeycomb_overlay");
  assert.ok(html.includes("fx.honey"), "Honey spread must render golden amber ooze FX");
});

test("12. honey_hive_2x2 spawns as 1x1 4-HP blocker on random honey stages and halts honey spread on destroy", () => {
  assert.ok(fs.existsSync(path.join(__dirname, "public/assets/blockers_v5/honey_hive_2x2.webp")), "Beehive sprite must exist");
  let honeyWithHive = 0;
  let honeyWithoutHive = 0;
  for (let lvl = 1; lvl <= 500; lvl++) {
    const d = G.generateLevel(lvl);
    const hasHoney = d.layers.content.some((x) => x.id === "honeycomb_overlay");
    const hives = d.layers.content.filter((x) => x.id === "honey_hive_2x2");
    if (hasHoney && hives.length > 0) honeyWithHive++;
    if (hasHoney && hives.length === 0) honeyWithoutHive++;
    for (const h of hives) {
      assert.equal(h.hp, 4, `Level ${lvl} beehive must have 4 HP`);
      assert.equal(h.spanRows, 1, `Level ${lvl} beehive must be 1x1`);
      assert.equal(h.spanCols, 1, `Level ${lvl} beehive must be 1x1`);
      assert.equal(d.mask[h.r]?.[h.c], 1, `Level ${lvl} hive cell (${h.r},${h.c}) must be inside mask`);
    }
  }
  assert.ok(honeyWithHive > 0, "Expected random honey stages WITH a 1x1 beehive");
  assert.ok(honeyWithoutHive > 0, "Expected random honey stages WITHOUT a beehive (normal honey spread)");

  const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  assert.ok(html.includes('if (type === "honey_hive_2x2")'), "getUnifiedObstacleDef must define honey_hive_2x2");
  assert.ok(html.includes("beehiveDestroyedThisStage"), "Destroying beehive must halt honey spread on that stage");
  assert.ok(html.includes("royalCharge"), "Royal Match magic charge bar must be wired");
  assert.ok(html.includes("grantRoyalMagicSpecial"), "Royal Magic charge must grant a free special at 100%");
});


