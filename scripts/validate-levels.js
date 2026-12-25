#!/usr/bin/env node
/* ============================================================================
 * Candy Magic Royale — Automated 10,000-Level Candy Crush Seed Validator (v5.1)
 * Usage: npm run validate-levels
 * ========================================================================== */
const assert = require("node:assert/strict");
const Gen = require("../js/gameplay/level-generator.js");

const TOTAL = 10000;
const start = Date.now();
const history = [];
let errors = 0;
let chocoCount5to250 = 0;
let iceCount5to250 = 0;
let strata23Count40to10k = 0;
const patternCounts = {};

for (let lvl = 1; lvl <= TOTAL; lvl++) {
  const level = Gen.generateLevel(lvl);
  const res = Gen.validateLevel(level, history.slice(-3));
  if (!res.valid) {
    console.error(`Level ${lvl} FAILED:`, res.errors.join(", "));
    errors++;
    if (errors >= 10) break;
  }
  assert.ok(level.playableCells >= 24, `Level ${lvl} has too few playable cells: ${level.playableCells}`);
  assert.ok(level.goals.length >= 1, `Level ${lvl} has no goals`);
  patternCounts[level.pattern] = (patternCounts[level.pattern] || 0) + 1;

  if (lvl <= 20) {
    assert.ok(level.colorsCount >= 4 && level.colorsCount <= 5, `Level ${lvl} must use 4-5 candy colors, got ${level.colorsCount}`);
  }
  if (lvl === 1) {
    assert.equal(level.layers.underlay.length, 0, "Level 1 must have zero underlay blockers");
    assert.equal(level.layers.overlay.length, 0, "Level 1 must have zero overlay blockers");
    assert.equal(level.layers.content.length, 0, "Level 1 must have zero content blockers");
  } else if (lvl <= 4) {
    assert.equal(level.layers.overlay.length, 0, `Level ${lvl} must not have overlay blockers`);
    assert.equal(level.layers.content.length, 0, `Level ${lvl} must not have content blockers`);
    assert.equal(level.layers.underlay.length, 80, `Level ${lvl} must cover full 8x10 board (80 cells) with Ice`);
  } else if (lvl <= 250) {
    if (level.layers.underlay.length > 0) iceCount5to250++;
    const hasChoco = [...level.layers.content, ...level.layers.overlay].some(
      (x) => x.id === "dark_chocolate" || x.id === "white_chocolate" || x.id === "chocolate_fountain"
    );
    if (hasChoco) chocoCount5to250++;
  }
  if (lvl >= 40 && level.pattern === "layered_strata_2_3") {
    strata23Count40to10k++;
  }
  if (lvl === 40) {
    assert.equal(level.pattern, "layered_strata_2_3", "Level 40 must showcase layered_strata_2_3");
    const r8 = level.layers.content.filter((x) => x.r === 8).length + level.layers.overlay.filter((x) => x.r === 8).length;
    const r9 = level.layers.content.filter((x) => x.r === 9).length + level.layers.overlay.filter((x) => x.r === 9).length;
    const r5 = level.layers.content.filter((x) => x.r === 5).length + level.layers.overlay.filter((x) => x.r === 5).length;
    const r6 = level.layers.content.filter((x) => x.r === 6).length + level.layers.overlay.filter((x) => x.r === 6).length;
    const r7 = level.layers.content.filter((x) => x.r === 7).length + level.layers.overlay.filter((x) => x.r === 7).length;
    assert.equal(r8, 8, "Level 40 row 8 must be full 8 tiles");
    assert.equal(r9, 8, "Level 40 row 9 must be full 8 tiles");
    assert.equal(r5, 8, "Level 40 row 5 must be full 8 tiles");
    assert.equal(r6, 8, "Level 40 row 6 must be full 8 tiles");
    assert.equal(r7, 8, "Level 40 row 7 must be full 8 tiles");
  }
  if (lvl >= 150) {
    assert.ok(level.layers.cannons && level.layers.cannons.length >= 1, `Level ${lvl} missing top-edge cannon`);
  }
  history.push(level);
  if (history.length > 6) history.shift();
}

const ms = Date.now() - start;
assert.ok(iceCount5to250 > 180, `Expected heavy Ice presence in levels 5-250, got ${iceCount5to250}/246`);
assert.ok(chocoCount5to250 > 190, `Expected heavy Chocolate presence in levels 5-250, got ${chocoCount5to250}/246`);
assert.ok(strata23Count40to10k >= 500, `Expected rich layered_strata_2_3 presence in 40..10000, got ${strata23Count40to10k}`);
if (errors > 0) {
  console.error(`Validation failed with ${errors} error(s) in ${ms}ms.`);
  process.exit(1);
}
console.log(
  `PASS: Validated ${TOTAL.toLocaleString()} deterministic Candy Crush v5.1 levels in ${ms}ms ` +
    `(0 errors, Ice=${iceCount5to250}/246, Choco=${chocoCount5to250}/246 in Lv5-250, ` +
    `Strata2+3=${strata23Count40to10k} in Lv40-10k, cannons 150+, patterns=${Object.keys(patternCounts).length}/12).`
);
