#!/usr/bin/env node
/* ============================================================================
 * Candy Magic Royale — Automated 1,000-Level Seed Validator (Section 53)
 * Usage: npm run validate-levels
 * ========================================================================== */
const assert = require("node:assert/strict");
const Gen = require("../js/gameplay/level-generator.js");

const start = Date.now();
const history = [];
let errors = 0;

for (let lvl = 1; lvl <= 1000; lvl++) {
  const level = Gen.generateLevel(lvl);
  const res = Gen.validateLevel(level, history.slice(-3));
  if (!res.valid) {
    console.error(`Level ${lvl} FAILED:`, res.errors.join(", "));
    errors++;
  }
  // Extra strict checks
  assert.ok(level.playableCells >= 24, `Level ${lvl} has too few playable cells: ${level.playableCells}`);
  assert.ok(level.goals.length >= 1, `Level ${lvl} has no goals`);
  if (lvl <= 10) {
    assert.equal(level.layers.overlay.length, 0, `Level ${lvl} must not have overlay blockers`);
    assert.equal(level.layers.content.length, 0, `Level ${lvl} must not have content blockers`);
    assert.ok(level.layers.underlay.length > 0, `Level ${lvl} must have Ice underlay`);
  }
  history.push(level);
  if (history.length > 6) history.shift();
}

const ms = Date.now() - start;
if (errors > 0) {
  console.error(`Validation failed with ${errors} error(s) in ${ms}ms.`);
  process.exit(1);
}
console.log(`PASS: Validated 1,000 deterministic levels in ${ms}ms (0 errors, anti-repetition & Lv1-10 Ice-only verified).`);
