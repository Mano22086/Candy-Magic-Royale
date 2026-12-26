/* ============================================================================
 * Candy Magic Royale — Candy Crush Style Deterministic Level Generator (v5.1)
 * 1:1 10x8 Board Architecture supporting Stages 1 → 10,000+ (and ∞):
 *   - Stage 1      : 0 blockers (pure joy intro)
 *   - Stage 2-4    : 4-6 light Ice tiles
 *   - Stage 5-39   : Heavy Ice + Chocolate + crisp Candy Crush starter layouts
 *                    (bottom rows, staircases, twin wings, vertical curtains, checkerboards)
 *   - Stage 40+    : Iconic Candy Crush 12-Archetype Rotation (featuring the
 *                    signature `layered_strata_2_3`: 2 bottom full rows of Blocker A
 *                    + 3 full rows directly above of Blocker B, plus Side Fortress,
 *                    Split Chamber, Perimeter Ring, Center Cross, Checkerboard Mosaic,
 *                    Double Horizontal Bands, Twin Wings, Vertical Curtains, Center Island!)
 *   - Stage 51+    : Drop Goals (cherry/hazelnut/strawberry) + transparent Exit Gates
 *   - Stage 150+   : Ultra-slim top-edge Royal Candy Cannon (every 4 moves) + Fences
 *   - Heavy Ice + Chocolate priority maintained across Levels 5–250 & all 32 tiles to 10,000+
 *   - Zero repetition between adjacent levels (shape & pattern & blocker subset)
 * Pure UMD module usable in browser (window.CMRLevelGenerator) & Node tests.
 * ========================================================================== */
(function (root, factory) {
  const blockersCfg =
    typeof module === "object" && module.exports
      ? require("../config/blockers-config.js")
      : root?.CMRBlockersConfig || null;
  const api = factory(blockersCfg);
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.CMRLevelGenerator = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (blockersCfg) {
  "use strict";

  const ROWS = 10;
  const COLS = 8;

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const BOARD_SHAPES = Object.freeze([
    "full_rect",
    "notched_corners",
    "cross",
    "diamond",
    "u_shape",
    "hourglass",
    "split_vertical",
    "split_horizontal",
    "islands",
    "staircase",
    "frame_hole",
    "zigzag",
  ]);

  // 12 authentic Candy Crush Saga structural blocker archetypes
  const PLACEMENT_PATTERNS = Object.freeze([
    "layered_strata_2_3",       // Bottom 2 full rows Blocker A + 3 full rows directly above Blocker B (Lv 40+!)
    "side_fortress_frame",      // Outer L/R alternating walls + 2 bottom horizontal rows
    "split_chamber_half",       // Playfield left/right + solid grid chamber other half w/ candy pockets
    "corner_staircase",         // Bottom-left/right stepped frosting/choco staircase + ice row
    "perimeter_ring_frame",     // Full border frame alternating 2 blockers + inner locked accent
    "center_cross_vault",       // Symmetrical center cross (+) + optional 4 corner anchors
    "checkerboard_mosaic",      // Bottom 3-4 rows rich alternating 2-3 blocker mosaic w/ candy windows
    "twin_side_wings",          // Symmetrical mid-board wing bastions + corner anchors
    "double_horizontal_bands",  // Bottom 2 rows + mid 1-2 rows separated by candy runway
    "twin_vertical_curtains",   // Full-height L/R vertical blocker bars + center candy highway
    "bottom_strata_classic",    // Classic Lv 5-39 bottom 2-3 row dual-blocker deck
    "royal_center_island",      // Centered 3x4 fortress core surrounded by ice/overlay halo
  ]);

  const SYMMETRY_TRANSFORMS = Object.freeze(["none", "flipH", "flipV", "flipBoth"]);

  const OBJECTIVE_MODES = Object.freeze([
    "clear_ice",
    "break_blockers",
    "collect_drops",
    "mixed_mode",
  ]);

  const DROP_GOAL_TYPES = Object.freeze(["cherry", "hazelnut", "strawberry"]);

  // Archetypes that read best on crisp wall-to-wall rectangular boards
  const RECT_PREFERRED_PATTERNS = new Set([
    "layered_strata_2_3",
    "side_fortress_frame",
    "split_chamber_half",
    "perimeter_ring_frame",
    "checkerboard_mosaic",
    "double_horizontal_bands",
  ]);

  function getBracketForLevel(levelNumber) {
    const lvl = Math.max(1, Math.floor(Number(levelNumber) || 1));
    if (lvl === 1) {
      return {
        id: "1",
        pool: [],
        minTypes: 0,
        maxTypes: 0,
        maxHp: 1,
        densityMin: 0,
        densityMax: 0,
        allowDropGoals: false,
        allowCannon: false,
        allowFences: false,
        colorsCount: 4,
      };
    }
    if (lvl <= 4) {
      return {
        id: "2-4",
        pool: ["ice_layer_2_dark"],
        minTypes: 1,
        maxTypes: 1,
        maxHp: 2,
        densityMin: 1.0,
        densityMax: 1.0,
        allowDropGoals: false,
        allowCannon: false,
        allowFences: false,
        colorsCount: 4,
      };
    }
    if (lvl <= 15) {
      const pool = ["ice_layer_2_dark", "dark_chocolate", "white_chocolate"];
      if (lvl >= 6) pool.push("frosting_block");
      if (lvl >= 8) pool.push("sugar_crate");
      if (lvl >= 10) pool.push("wafer_block");
      if (lvl >= 14) pool.push("marshmallow_block");
      return {
        id: "5-15",
        pool,
        minTypes: 2,
        maxTypes: 3,
        maxHp: 2,
        densityMin: 0.18,
        densityMax: 0.28,
        allowDropGoals: false,
        allowCannon: false,
        allowFences: false,
        // Lv 5-10 stay 4 colors; Lv 11-15 mostly 4 with occasional 5 colors (never 6!)
        colorsCount: lvl <= 10 ? 4 : (lvl % 3 === 0 ? 5 : 4),
      };
    }
    if (lvl <= 39) {
      return {
        id: "16-39",
        pool: [
          "ice_layer_2_dark",
          "dark_chocolate",
          "white_chocolate",
          "frosting_block",
          "toffee_swirl",
          "cupcake_block",
          "wafer_block",
          "sugar_crate",
          "marshmallow_block",
          "marmalade_bubble",
          "licorice_swirl",
          "licorice_lock",
          "honeycomb_overlay",
        ],
        minTypes: 2,
        maxTypes: 3,
        maxHp: 2,
        densityMin: 0.22,
        densityMax: 0.34,
        allowDropGoals: false,
        allowCannon: false,
        allowFences: false,
        // Breather levels (x1, x2) drop back to 4 colors for juicy cascades!
        colorsCount: lvl <= 20 ? (lvl % 10 === 1 || lvl % 10 === 2 ? 4 : 5) : (lvl % 10 === 1 || lvl % 10 === 2 ? 4 : 5),
      };
    }
    if (lvl <= 50) {
      return {
        id: "40-50",
        pool: [
          "ice_layer_2_dark",
          "dark_chocolate",
          "white_chocolate",
          "frosting_block",
          "toffee_swirl",
          "cupcake_block",
          "wafer_block",
          "sugar_crate",
          "marshmallow_block",
          "marmalade_bubble",
          "licorice_swirl",
          "licorice_lock",
          "honeycomb_overlay",
        ],
        minTypes: 2,
        maxTypes: 3,
        maxHp: 2,
        densityMin: 0.26,
        densityMax: 0.42,
        allowDropGoals: false,
        allowCannon: false,
        allowFences: false,
        colorsCount: lvl % 10 === 1 || lvl % 10 === 2 ? 4 : 5,
      };
    }
    if (lvl <= 149) {
      return {
        id: "51-149",
        pool: [
          "ice_layer_2_dark",
          "dark_chocolate",
          "white_chocolate",
          "chocolate_fountain",
          "frosting_block",
          "toffee_swirl",
          "cupcake_block",
          "wafer_block",
          "sugar_crate",
          "marshmallow_block",
          "marmalade_bubble",
          "licorice_swirl",
          "licorice_lock",
          "honeycomb_overlay",
          "bubblegum_pop",
          "mystery_egg",
        ],
        minTypes: 3,
        maxTypes: 4,
        maxHp: 3,
        densityMin: 0.32,
        densityMax: 0.50,
        allowDropGoals: true,
        allowCannon: false,
        allowFences: false,
        colorsCount: lvl <= 60 && (lvl % 10 === 1 || lvl % 10 === 2) ? 4 : 5,
      };
    }
    if (lvl <= 250) {
      return {
        id: "150-250",
        pool: [
          "ice_layer_2_dark",
          "dark_chocolate",
          "white_chocolate",
          "chocolate_fountain",
          "frosting_block",
          "toffee_swirl",
          "cupcake_block",
          "wafer_block",
          "sugar_crate",
          "marshmallow_block",
          "marmalade_bubble",
          "licorice_swirl",
          "licorice_lock",
          "honeycomb_overlay",
          "bubblegum_pop",
          "mystery_egg",
          "time_bomb",
          "magic_mixer",
          "color_locked_crystal",
          "caramel_cup",
          "candy_roll",
          "conveyor_belt",
        ],
        minTypes: 3,
        maxTypes: 4,
        maxHp: 3,
        densityMin: 0.34,
        densityMax: 0.52,
        allowDropGoals: true,
        allowCannon: true,
        allowFences: true,
        colorsCount: 5,
      };
    }
    return {
      id: "251+",
      pool: [
        "ice_layer_2_dark",
        "dark_chocolate",
        "white_chocolate",
        "chocolate_fountain",
        "frosting_block",
        "toffee_swirl",
        "cupcake_block",
        "wafer_block",
        "sugar_crate",
        "marshmallow_block",
        "marmalade_bubble",
        "licorice_swirl",
        "licorice_lock",
        "honeycomb_overlay",
        "bubblegum_pop",
        "mystery_egg",
        "time_bomb",
        "magic_mixer",
        "color_locked_crystal",
        "caramel_cup",
        "candy_roll",
        "conveyor_belt",
      ],
      minTypes: 3,
      maxTypes: 4,
      maxHp: 4,
      densityMin: 0.36,
      densityMax: 0.54,
      allowDropGoals: true,
      allowCannon: true,
      allowFences: true,
      colorsCount: 6,
    };
  }

  function buildBoardMask(shape, rows = ROWS, cols = COLS) {
    const mask = Array.from({ length: rows }, () => Array(cols).fill(1));
    const mr = (rows - 1) / 2;
    const mc = (cols - 1) / 2;
    if (shape === "notched_corners") {
      mask[0][0] = 0; mask[0][cols - 1] = 0;
      mask[rows - 1][0] = 0; mask[rows - 1][cols - 1] = 0;
    } else if (shape === "cross") {
      for (const r of [0, rows - 1]) for (const c of [0, 1, cols - 2, cols - 1]) mask[r][c] = 0;
      for (const r of [1, rows - 2]) for (const c of [0, cols - 1]) mask[r][c] = 0;
    } else if (shape === "diamond") {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const dist = Math.abs(r - mr) / mr + Math.abs(c - mc) / mc;
          if (dist > 1.38) mask[r][c] = 0;
        }
      }
    } else if (shape === "u_shape") {
      for (let r = 0; r <= 2; r++) for (let c = 2; c <= cols - 3; c++) mask[r][c] = 0;
    } else if (shape === "hourglass") {
      for (const c of [0, cols - 1]) {
        mask[Math.floor(mr)][c] = 0;
        mask[Math.floor(mr) - 1][c] = 0;
        mask[Math.floor(mr) + 1][c] = 0;
      }
    } else if (shape === "split_vertical") {
      for (let r = 2; r <= rows - 3; r++) mask[r][Math.floor(cols / 2)] = 0;
    } else if (shape === "split_horizontal") {
      for (let c = 1; c <= cols - 2; c++) mask[Math.floor(rows / 2)][c] = 0;
      mask[Math.floor(rows / 2)][0] = 1;
      mask[Math.floor(rows / 2)][cols - 1] = 1;
      mask[Math.floor(rows / 2)][3] = 1;
      mask[Math.floor(rows / 2)][4] = 1;
    } else if (shape === "islands") {
      mask[0][3] = 0; mask[0][4] = 0;
      mask[rows - 1][3] = 0; mask[rows - 1][4] = 0;
      mask[4][0] = 0; mask[4][cols - 1] = 0;
    } else if (shape === "staircase") {
      mask[0][cols - 1] = 0; mask[0][cols - 2] = 0; mask[1][cols - 1] = 0;
      mask[rows - 1][0] = 0; mask[rows - 1][1] = 0; mask[rows - 2][0] = 0;
    } else if (shape === "frame_hole") {
      mask[Math.floor(mr)][Math.floor(mc)] = 0;
      mask[Math.floor(mr)][Math.ceil(mc)] = 0;
    } else if (shape === "zigzag") {
      mask[0][0] = 0; mask[1][cols - 1] = 0;
      mask[rows - 2][0] = 0; mask[rows - 1][cols - 1] = 0;
    }
    return mask;
  }

  function applySymmetry(mask, symmetry) {
    const rows = mask.length;
    const cols = mask[0].length;
    const out = Array.from({ length: rows }, () => Array(cols).fill(0));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const rr = symmetry === "flipV" || symmetry === "flipBoth" ? rows - 1 - r : r;
        const cc = symmetry === "flipH" || symmetry === "flipBoth" ? cols - 1 - c : c;
        out[rr][cc] = mask[r][c];
      }
    }
    return out;
  }

  function countPlayableCells(mask) {
    let n = 0;
    for (let r = 0; r < mask.length; r++) {
      for (let c = 0; c < mask[r].length; c++) {
        if (mask[r][c] === 1) n++;
      }
    }
    return n;
  }

  // Authentic Candy Crush 10-level sawtooth difficulty curve:
  // relief breathers right after peaks -> satisfying normal flow -> hard peaks -> relief!
  function getDifficultyTier(levelNumber) {
    const lvl = Math.max(1, Math.floor(Number(levelNumber) || 1));
    if (lvl <= 10) return "relief";
    const mod = lvl % 10;
    if (lvl >= 100 && lvl % 50 === 0) return "super_hard";
    if (mod === 1 || mod === 2) return "relief";
    if (mod === 5 || mod === 0) return "hard";
    return "normal";
  }

  function getPatternPoolForLevel(lvl) {
    if (lvl <= 15) {
      return [
        "bottom_strata_classic",
        "corner_staircase",
        "twin_vertical_curtains",
        "center_cross_vault",
        "double_horizontal_bands",
        "royal_center_island",
      ];
    }
    if (lvl < 40) {
      return [
        "bottom_strata_classic",
        "corner_staircase",
        "twin_vertical_curtains",
        "twin_side_wings",
        "checkerboard_mosaic",
        "center_cross_vault",
        "double_horizontal_bands",
        "royal_center_island",
        "side_fortress_frame",
      ];
    }
    // Level 40 → 10,000+: Full 12 Candy Crush Saga archetypes!
    return PLACEMENT_PATTERNS;
  }

  function generateCoreMeta(levelNumber, rng, recentHistory = []) {
    const lvl = Math.max(1, Math.floor(Number(levelNumber) || 1));
    const bracket = getBracketForLevel(lvl);
    const prev1 = recentHistory[recentHistory.length - 1] || null;
    const prevShapes = prev1 ? [prev1.shape] : [];
    const prevPatterns = recentHistory.slice(-3).map((x) => x.pattern);
    const prevSubsetKeys = recentHistory.slice(-2).map((x) => x.blockerSubsetKey);

    let pattern;
    if (lvl === 1) {
      pattern = "bottom_strata_classic";
    } else if (lvl === 40) {
      // Showcase the user's signature Candy Crush 2-bottom + 3-above stratified board!
      pattern = "layered_strata_2_3";
    } else {
      const pPool = getPatternPoolForLevel(lvl);
      const patternChoices = pPool.filter((p) => !prevPatterns.includes(p));
      // From Lv 40..10,000 gently boost the signature 2+3 layered strata appearance (~1 in 5 levels when allowed)
      if (
        lvl > 40 &&
        patternChoices.includes("layered_strata_2_3") &&
        (lvl % 7 === 0 || rng() < 0.19)
      ) {
        pattern = "layered_strata_2_3";
      } else {
        pattern =
          patternChoices[Math.floor(rng() * patternChoices.length)] ||
          pPool[lvl % pPool.length];
      }
    }

    // Choose board silhouette that showcases the selected Candy Crush pattern beautifully
    let shapePool;
    if (lvl <= 4 || lvl === 40) {
      shapePool = ["full_rect"];
    } else if (RECT_PREFERRED_PATTERNS.has(pattern)) {
      shapePool = ["full_rect", "notched_corners", "frame_hole", "islands", "staircase"];
    } else if (lvl <= 10) {
      shapePool = ["full_rect", "notched_corners", "islands", "staircase"];
    } else {
      shapePool = BOARD_SHAPES;
    }
    const shapeChoices = shapePool.filter((s) => !prevShapes.includes(s));
    const shape =
      lvl <= 4
        ? (prevShapes.includes("full_rect") ? "notched_corners" : "full_rect")
        : lvl === 40
          ? (prevShapes.includes("full_rect") ? "notched_corners" : "full_rect")
          : shapeChoices[Math.floor(rng() * shapeChoices.length)] || shapePool[0];

    // Keep stratified bottom-heavy boards oriented upright (flipH ok, never flipV upside-down!)
    const uprightOnly =
      pattern === "layered_strata_2_3" ||
      pattern === "bottom_strata_classic" ||
      pattern === "side_fortress_frame" ||
      pattern === "checkerboard_mosaic";
    const symPool = lvl <= 10 ? ["none"] : uprightOnly ? ["none", "flipH"] : SYMMETRY_TRANSFORMS;
    const symmetry = symPool[Math.floor(rng() * symPool.length)];

    let chosenBlockers = [];
    if (lvl === 1) {
      chosenBlockers = [];
    } else if (lvl <= 4) {
      chosenBlockers = ["ice_layer_2_dark"];
    } else {
      const targetTypes =
        bracket.minTypes + Math.floor(rng() * (bracket.maxTypes - bracket.minTypes + 1));
      const pool = bracket.pool;
      let attempt = 0;
      do {
        const picked = [];
        // Strong Chocolate + Ice identity across Lv 5..250!
        if (lvl >= 5 && lvl <= 250) {
          const wantIce = lvl <= 15 ? true : rng() < 0.85;
          const wantChoco = lvl <= 15 ? true : rng() < 0.90;
          if (wantIce && pool.includes("ice_layer_2_dark")) {
            picked.push("ice_layer_2_dark");
          }
          if (wantChoco) {
            const fountainChance = lvl < 100 ? 0.16 : 0.25;
            const chocoPick =
              lvl >= 55 && rng() < fountainChance && pool.includes("chocolate_fountain")
                ? "chocolate_fountain"
                : rng() < 0.55
                  ? "dark_chocolate"
                  : "white_chocolate";
            if (!picked.includes(chocoPick)) picked.push(chocoPick);
          }
        }
        // Guarantee at least 2 distinct non-underlay blockers on Level 40+ stratified & dual-layer patterns
        if (lvl >= 40 && (pattern === "layered_strata_2_3" || pattern === "side_fortress_frame" || pattern === "perimeter_ring_frame")) {
          const nonUnderlay = pool.filter((id) => {
            const d = blockersCfg?.resolveBlockerDef(id);
            return d && d.layer !== "underlay" && d.layer !== "floor" && id !== "chocolate_fountain" && id !== "magic_mixer" && id !== "time_bomb";
          });
          let guard2 = 0;
          while (
            picked.filter((id) => {
              const d = blockersCfg?.resolveBlockerDef(id);
              return d && d.layer !== "underlay" && d.layer !== "floor";
            }).length < 2 &&
            guard2 < 30
          ) {
            guard2++;
            const cand = nonUnderlay[Math.floor(rng() * nonUnderlay.length)];
            if (cand && !picked.includes(cand)) picked.push(cand);
          }
        }
        let guard = 0;
        while (picked.length < Math.min(targetTypes, pool.length) && guard < 50) {
          guard++;
          const cand = pool[Math.floor(rng() * pool.length)];
          if (!picked.includes(cand)) picked.push(cand);
        }
        picked.sort();
        const key = picked.join("+");
        if (pool.length < 3 || !prevSubsetKeys.includes(key) || attempt >= 12) {
          chosenBlockers = picked;
          break;
        }
        attempt++;
      } while (attempt < 15);
    }

    return {
      levelNumber: lvl,
      bracket,
      shape,
      pattern,
      symmetry,
      blockers: chosenBlockers,
      blockerSubsetKey: chosenBlockers.slice().sort().join("+"),
    };
  }

  function _generateSingle(levelNumber, recentHistory = []) {
    const lvl = Math.max(1, Math.floor(Number(levelNumber) || 1));
    const rng = mulberry32(Math.imul(lvl, 2654435761) >>> 0);
    const meta = generateCoreMeta(lvl, rng, recentHistory);
    const { bracket, shape, pattern, symmetry, blockers } = meta;

    const rawMask = buildBoardMask(shape, ROWS, COLS);
    const mask = applySymmetry(rawMask, symmetry);
    const playableCells = countPlayableCells(mask);
    const shapeRatio = playableCells / (ROWS * COLS);

    const density = bracket.densityMin + rng() * (bracket.densityMax - bracket.densityMin);
    const mirrorH = (c) => (symmetry === "flipH" || symmetry === "flipBoth" ? COLS - 1 - c : c);
    const isOpen = (r, c) => r >= 0 && r < ROWS && c >= 0 && c < COLS && mask[r]?.[c] === 1;

    function shuffleDeterministic(arr) {
      const out = arr.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = out[i];
        out[i] = out[j];
        out[j] = tmp;
      }
      return out;
    }

    const layers = {
      underlay: [],   // { r, c, id: 'ice_layer_2_dark'|'ice_layer_1_clear', hp }
      floor: [],      // { r, c, id: 'conveyor_belt', dir }
      overlay: [],    // { r, c, id, hp }
      content: [],    // { r, c, id, hp, ... }
      edges: [],      // { r, c, side, id: 'candy_cane_fence' }
      spawners: [],   // { r, c, kind }
      cannons: [],    // { col, row: 0, intervalMoves: 4, mount: 'top_edge_ultra_slim' }
      exitGates: [],  // { col, accepts: 'cherry'|'hazelnut'|'strawberry' }
      dropGoals: [],  // { type, target }
    };

    const usedContent = new Set();
    const usedOverlay = new Set();
    const usedUnderlay = new Set();

    function resolveBlockerHp(id) {
      const def = blockersCfg?.resolveBlockerDef(id);
      if (id === "frosting_block") {
        if (lvl < 25) return 1;
        if (lvl < 100) return 2;
        return lvl < 140 ? 3 : Math.min(4, 3 + (lvl % 2));
      }
      if (id === "cupcake_block") {
        return lvl < 100 ? 1 : 2;
      }
      if (id === "sugar_crate") {
        return lvl < 45 ? 1 : lvl < 110 ? 2 : 3;
      }
      if (id === "chocolate_fountain") return 999;
      if (id === "magic_mixer") return 5;
      if (id === "time_bomb") return 1;
      if (id === "honeycomb_overlay") return lvl >= 100 ? 2 : 1;
      const capHp = lvl < 100 ? Math.min(2, bracket.maxHp) : bracket.maxHp;
      return Math.max(1, Math.min(capHp, def?.defaultHp || 1));
    }

    function placeAt(r, c, id) {
      if (!isOpen(r, c) || !id) return false;
      const key = `${r},${c}`;
      const def = blockersCfg?.resolveBlockerDef(id);
      const layerType = def?.layer || "solid";

      if (layerType === "underlay") {
        if (usedUnderlay.has(key)) return false;
        // Never place ice beneath an indestructible chocolate_fountain
        if (layers.content.some((x) => x.r === r && x.c === c && x.id === "chocolate_fountain")) {
          return false;
        }
        const twoLayerChance = lvl < 60 ? 0.30 : lvl < 100 ? 0.42 : lvl < 120 ? 0.58 : 0.72;
        const hp = lvl <= 2 ? 1 : lvl <= 4 ? 2 : (lvl >= 8 && rng() < twoLayerChance ? 2 : 1);
        layers.underlay.push({
          r,
          c,
          id: hp >= 2 ? "ice_layer_2_dark" : "ice_layer_1_clear",
          hp,
        });
        usedUnderlay.add(key);
        return true;
      }
      if (layerType === "floor") {
        const dir = r % 2 === 0 ? "right" : "left";
        layers.floor.push({ r, c, id: "conveyor_belt", dir });
        return true;
      }
      if (layerType === "overlay") {
        if (usedOverlay.has(key) || usedContent.has(key)) return false;
        const hp = id === "honeycomb_overlay" && lvl >= 100 ? 2 : (def?.defaultHp || 1);
        layers.overlay.push({ r, c, id, hp });
        usedOverlay.add(key);
        return true;
      }
      // Solid / content blocker
      if (usedContent.has(key) || usedOverlay.has(key)) return false;
      const extra = {};
      if (id === "time_bomb") {
        extra.countdown = Math.max(5, Math.min(10, 10 - Math.floor((lvl - 150) / 80)));
      } else if (id === "color_locked_crystal") {
        extra.lockedColorIdx = Math.floor(rng() * Math.min(4, bracket.colorsCount));
      }
      if (id === "chocolate_fountain") {
        // Ensure zero ice underlay sits underneath an indestructible chocolate machine
        if (usedUnderlay.has(key)) {
          layers.underlay = layers.underlay.filter((x) => `${x.r},${x.c}` !== key);
          usedUnderlay.delete(key);
        }
      }
      layers.content.push(Object.assign({ r, c, id, hp: resolveBlockerHp(id) }, extra));
      usedContent.add(key);
      return true;
    }

    function pickFallbackSolid(exclude = []) {
      const defaults = ["frosting_block", "dark_chocolate", "white_chocolate", "marshmallow_block", "sugar_crate", "wafer_block", "toffee_swirl"];
      for (const id of defaults) {
        if (!exclude.includes(id) && bracket.pool.includes(id)) return id;
      }
      return bracket.pool.find((id) => {
        const d = blockersCfg?.resolveBlockerDef(id);
        return d && d.layer !== "underlay" && d.layer !== "floor" && !exclude.includes(id);
      }) || "dark_chocolate";
    }

    // ------------------------------------------------------------------------
    // Populate authentic Candy Crush board layouts
    // ------------------------------------------------------------------------
    if (lvl >= 2 && lvl <= 4) {
      // First 3 Ice stages (2, 3, 4): Ice fills EVERY playable cell across the entire board!
      // Stage 2: thin 1-layer translucent Ice everywhere (instant fun intro)
      // Stage 3: outer 1-layer translucent Ice + center 2-layer thick Ice core
      // Stage 4: full 2-layer thick Ice across the whole board
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const isCore = r >= 2 && r <= ROWS - 3 && c >= 1 && c <= COLS - 2;
          const hp = lvl === 2 ? 1 : lvl === 3 ? (isCore ? 2 : 1) : 2;
          const id = hp >= 2 ? "ice_layer_2_dark" : "ice_layer_1_clear";
          layers.underlay.push({ r, c, id, hp });
          usedUnderlay.add(`${r},${c}`);
        }
      }
    } else if (lvl >= 5 && blockers.length > 0) {
      const underlayIds = [];
      const floorIds = [];
      const solidAndOverlay = [];
      const specialCaps = [];

      for (const id of shuffleDeterministic(blockers)) {
        const def = blockersCfg?.resolveBlockerDef(id);
        const lt = def?.layer || "solid";
        if (lt === "underlay") underlayIds.push(id);
        else if (lt === "floor") floorIds.push(id);
        else if (id === "chocolate_fountain" || id === "magic_mixer" || id === "time_bomb") {
          specialCaps.push(id);
        } else {
          solidAndOverlay.push(id);
        }
      }

      // Ensure crisp Primary (A) and Secondary (B) wall blockers for Candy Crush architecture
      const primaryA = solidAndOverlay[0] || pickFallbackSolid([]);
      const secondaryB = solidAndOverlay[1] || pickFallbackSolid([primaryA]);
      const accentC = solidAndOverlay[2] || null;
      const hasIce = underlayIds.length > 0;
      const hasConveyor = floorIds.length > 0;

      // Helper to add a clean strip of Ice under open/accent tiles so Ice stays prominent
      const sprinkleIceRows = (rowList, maxTiles = 12) => {
        if (!hasIce) return;
        const effectiveMax = lvl < 100 ? Math.min(maxTiles, lvl < 50 ? 6 : 8) : maxTiles;
        let placed = 0;
        for (const r of rowList) {
          for (let c = 0; c < COLS && placed < effectiveMax; c++) {
            if (isOpen(r, c) && !usedUnderlay.has(`${r},${c}`)) {
              if (placeAt(r, c, "ice_layer_2_dark")) placed++;
            }
          }
        }
      };

      // Helper to place 1-2 capped special blockers (chocolate_fountain / magic_mixer / time_bomb) symmetrically
      const placeSpecialCaps = (candidates) => {
        for (const spId of specialCaps) {
          const cap = Math.min(2, Math.max(1, Math.floor(lvl / 140) + 1));
          let placed = 0;
          for (const [r, c] of candidates) {
            if (placed >= cap) break;
            if (placeAt(r, c, spId)) placed++;
          }
        }
      };

      // ----------------------------------------------------------------------
      // ARCHETYPE 1: layered_strata_2_3 (USER SIGNATURE REQUEST — Level 40+!)
      //   Level 40 & Level 100+: 2 bottom rows + 3 full rows above
      //   Under Level 100 (except Lv 40 showcase): lighter 2+2 strata with open center drop window!
      // ----------------------------------------------------------------------
      if (pattern === "layered_strata_2_3") {
        // Bottom 2 horizontal rows: Blocker A
        for (const r of [ROWS - 2, ROWS - 1]) {
          for (let c = 0; c < COLS; c++) {
            placeAt(r, c, primaryA);
          }
        }
        if (lvl === 40 || lvl >= 100) {
          // Directly above: 3 horizontal rows of Blocker B (optional row 5 accent C for 3-tier cake!)
          for (const r of [ROWS - 5, ROWS - 4, ROWS - 3]) {
            const rowBlocker = r === ROWS - 5 && accentC && rng() < 0.45 ? accentC : secondaryB;
            for (let c = 0; c < COLS; c++) {
              placeAt(r, c, rowBlocker);
            }
          }
        } else {
          // Friendlier under-100 layout: 2 rows above with central 2-col cascade window on upper row
          for (const r of [ROWS - 4, ROWS - 3]) {
            const rowBlocker = r === ROWS - 4 && accentC && rng() < 0.40 ? accentC : secondaryB;
            for (let c = 0; c < COLS; c++) {
              if (r === ROWS - 4 && (c === 3 || c === 4)) continue;
              placeAt(r, c, rowBlocker);
            }
          }
        }
        // Subtle crisp Ice row running along r=4 right above the cake (or under the upper rows)
        sprinkleIceRows([ROWS - 6, ROWS - 5], 10);
        // Optional special anchor on row 4 outer columns (never blocking top entry)
        placeSpecialCaps([[ROWS - 6, 1], [ROWS - 6, COLS - 2], [ROWS - 6, 3], [ROWS - 6, 4]]);
      }

      // ----------------------------------------------------------------------
      // ARCHETYPE 2: side_fortress_frame (Candy Crush 619 style)
      //   Full left & right side walls alternating A / B + 2 bottom horizontal rows!
      // ----------------------------------------------------------------------
      else if (pattern === "side_fortress_frame") {
        const startR = lvl < 100 ? 2 : 0;
        for (let r = startR; r < ROWS - 2; r++) {
          const id = r % 2 === 0 ? primaryA : secondaryB;
          placeAt(r, 0, id);
          placeAt(r, COLS - 1, id);
        }
        // Bottom row -2: solid band of secondaryB (with a small center gap below Lv 100)
        for (let c = 0; c < COLS; c++) {
          if (lvl < 100 && (c === 3 || c === 4)) continue;
          placeAt(ROWS - 2, c, secondaryB);
        }
        // Bottom row -1: alternating A, B across full width
        for (let c = 0; c < COLS; c++) {
          placeAt(ROWS - 1, c, c % 2 === 0 ? primaryA : (accentC || secondaryB));
        }
        sprinkleIceRows([ROWS - 3, ROWS - 4, ROWS - 5], 12);
        placeSpecialCaps([[ROWS - 3, 2], [ROWS - 3, 5]]);
      }

      // ----------------------------------------------------------------------
      // ARCHETYPE 3: split_chamber_half (Candy Crush 616 style)
      //   Half board = open candy playfield; other half (4 cols) = solid blocker wall w/ pockets!
      // ----------------------------------------------------------------------
      else if (pattern === "split_chamber_half") {
        const wallRight = rng() < 0.5;
        const startC = wallRight ? 4 : 0;
        const endC = wallRight ? COLS - 1 : 3;
        const startR = lvl < 100 ? 2 : 1;
        const pocketSet = lvl < 100
          ? new Set(["2,0", "3,1", "4,2", "5,1", "6,3", "7,2", "8,0"])
          : new Set(["1,2", "4,2", "7,2", "3,1", "6,3"]);
        for (let r = startR; r < ROWS; r++) {
          for (let c = startC; c <= endC; c++) {
            const localC = wallRight ? c - startC : endC - c;
            if (pocketSet.has(`${r},${localC}`)) continue; // teasing candy pockets inside!
            const useB = accentC ? r >= ROWS - 2 : (r + c) % 4 === 0 && secondaryB !== primaryA;
            placeAt(r, c, r >= ROWS - 2 ? secondaryB : useB ? (accentC || secondaryB) : primaryA);
          }
        }
        sprinkleIceRows([ROWS - 1, ROWS - 2, ROWS - 3], 10);
        placeSpecialCaps([[2, wallRight ? 2 : 5], [5, wallRight ? 2 : 5]]);
      }

      // ----------------------------------------------------------------------
      // ARCHETYPE 4: corner_staircase (Candy Crush Screenshot 1 style)
      //   Bottom-left/right stepped staircase block + horizontal Ice bar beside it
      // ----------------------------------------------------------------------
      else if (pattern === "corner_staircase") {
        const flip = mirrorH(0) !== 0;
        const colOf = (k) => (flip ? COLS - 1 - k : k);
        // Tall 3-row x 2-col block + 1 step outward on row 9
        for (const r of [ROWS - 3, ROWS - 2, ROWS - 1]) {
          placeAt(r, colOf(0), primaryA);
          placeAt(r, colOf(1), primaryA);
        }
        placeAt(ROWS - 1, colOf(2), primaryA);
        // Complementary horizontal shelf beside staircase on higher levels
        if (lvl >= 12) {
          for (let k = 3; k < COLS; k++) {
            placeAt(ROWS - 1, colOf(k), secondaryB);
          }
          if (lvl >= 25) {
            for (let k = 2; k < COLS - 1; k++) {
              placeAt(ROWS - 2, colOf(k), secondaryB);
            }
          }
        }
        sprinkleIceRows([ROWS - 1, ROWS - 2, ROWS - 3], 10);
        placeSpecialCaps([[ROWS - 4, colOf(1)], [ROWS - 3, colOf(COLS - 2)]]);
      }

      // ----------------------------------------------------------------------
      // ARCHETYPE 5: perimeter_ring_frame (Candy Crush 7888 style)
      //   Full side/bottom border alternating 2 blockers + inner center cross
      // ----------------------------------------------------------------------
      else if (pattern === "perimeter_ring_frame") {
        // Leave top row center open so candies always pour freely!
        for (const c of [0, 1, COLS - 2, COLS - 1]) {
          placeAt(0, c, c % 2 === 0 ? primaryA : secondaryB);
        }
        for (let r = 1; r < ROWS - 1; r++) {
          placeAt(r, 0, r % 2 === 0 ? primaryA : secondaryB);
          placeAt(r, COLS - 1, r % 2 === 0 ? primaryA : secondaryB);
        }
        for (let c = 0; c < COLS; c++) {
          placeAt(ROWS - 1, c, c % 2 === 0 ? secondaryB : primaryA);
        }
        // Central diamond accent
        const midR = Math.floor(ROWS / 2);
        const midC = Math.floor(COLS / 2);
        placeAt(midR, midC, accentC || secondaryB);
        placeAt(midR, midC - 1, accentC || secondaryB);
        placeAt(midR - 1, midC, primaryA);
        placeAt(midR + 1, midC - 1, primaryA);
        sprinkleIceRows([midR, midR - 1, midR + 1], 12);
        placeSpecialCaps([[midR - 1, midC - 1], [midR + 1, midC]]);
      }

      // ----------------------------------------------------------------------
      // ARCHETYPE 6: center_cross_vault (Candy Crush 7888 & 618 style)
      //   Symmetrical central cross (+) + 4 corner anchors
      // ----------------------------------------------------------------------
      else if (pattern === "center_cross_vault") {
        const mr = Math.floor(ROWS / 2);
        for (let c = 2; c <= 5; c++) placeAt(mr, c, primaryA);
        for (let r = mr - 2; r <= mr + 2; r++) {
          placeAt(r, 3, secondaryB);
          placeAt(r, 4, secondaryB);
        }
        // Four corner anchors
        for (const [rr, cc] of [[1, 1], [1, COLS - 2], [ROWS - 2, 1], [ROWS - 2, COLS - 2]]) {
          placeAt(rr, cc, accentC || primaryA);
        }
        sprinkleIceRows([mr - 1, mr, mr + 1], 12);
        placeSpecialCaps([[mr, 1], [mr, COLS - 2]]);
      }

      // ----------------------------------------------------------------------
      // ARCHETYPE 7: checkerboard_mosaic (Candy Crush Screenshot 4 style)
      //   Bottom 3 rows (Lv < 56) or 4 rows (Lv 56+) alternating 2-3 blockers w/ teasing candy windows
      // ----------------------------------------------------------------------
      else if (pattern === "checkerboard_mosaic") {
        const rowCount = lvl >= 100 ? 4 : 3;
        const startR = ROWS - rowCount;
        for (let r = startR; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            // Carve strategic candy windows in upper-mosaic rows for explosive combo play
            if (r === startR && (c === 3 || c === 4)) continue;
            if (r === startR + 1 && (c === 1 || c === 6)) continue;
            const mod = accentC ? (r + c) % 3 : (r + c) % 2;
            const id = mod === 0 ? primaryA : mod === 1 ? secondaryB : accentC;
            placeAt(r, c, id);
          }
        }
        sprinkleIceRows([startR - 1, startR], 10);
        placeSpecialCaps([[startR - 1, 3], [startR - 1, 4]]);
      }

      // ----------------------------------------------------------------------
      // ARCHETYPE 8: twin_side_wings (Candy Crush Screenshot 2 & 618 style)
      //   Symmetrical left/right bastion wings + bottom corner brackets
      // ----------------------------------------------------------------------
      else if (pattern === "twin_side_wings") {
        for (const r of [3, 4, 5]) {
          placeAt(r, 0, primaryA);
          placeAt(r, 1, secondaryB);
          placeAt(r, COLS - 2, secondaryB);
          placeAt(r, COLS - 1, primaryA);
        }
        for (const c of [0, 1, COLS - 2, COLS - 1]) {
          placeAt(ROWS - 2, c, primaryA);
          placeAt(ROWS - 1, c, secondaryB);
        }
        sprinkleIceRows([ROWS - 3, ROWS - 4, 4], 12);
        placeSpecialCaps([[2, 1], [2, COLS - 2]]);
      }

      // ----------------------------------------------------------------------
      // ARCHETYPE 9: double_horizontal_bands
      //   Bottom 2 full rows (A) + mid-board 1-2 full rows (B) w/ candy runway between!
      // ----------------------------------------------------------------------
      else if (pattern === "double_horizontal_bands") {
        // Bottom 2 rows: Blocker A
        for (const r of [ROWS - 2, ROWS - 1]) {
          for (let c = 0; c < COLS; c++) placeAt(r, c, primaryA);
        }
        // Candy runway: rows 6 & 7 open!
        // Mid band: 1 row with center gap under Lv 100; 2 full rows at Lv 100+
        const midRows = lvl >= 100 ? [4, 5] : [5];
        for (const r of midRows) {
          for (let c = 0; c < COLS; c++) {
            if (lvl < 100 && (c === 3 || c === 4)) continue;
            placeAt(r, c, secondaryB);
          }
        }
        sprinkleIceRows([6, 7], 12);
        placeSpecialCaps([[3, 2], [3, 5]]);
      }

      // ----------------------------------------------------------------------
      // ARCHETYPE 10: twin_vertical_curtains
      //   Full vertical blocker columns framing a lush central candy highway
      // ----------------------------------------------------------------------
      else if (pattern === "twin_vertical_curtains") {
        for (let r = 1; r < ROWS; r++) {
          placeAt(r, 0, primaryA);
          placeAt(r, COLS - 1, primaryA);
        }
        if (lvl >= 18) {
          for (let r = 4; r < ROWS; r++) {
            placeAt(r, 1, secondaryB);
            placeAt(r, COLS - 2, secondaryB);
          }
        }
        sprinkleIceRows([ROWS - 1, ROWS - 2, ROWS - 3], 10);
        placeSpecialCaps([[3, 2], [3, COLS - 3]]);
      }

      // ----------------------------------------------------------------------
      // ARCHETYPE 11: royal_center_island
      //   Centered 3x4 fortress core surrounded by ice/overlay collar
      // ----------------------------------------------------------------------
      else if (pattern === "royal_center_island") {
        for (let r = 4; r <= 6; r++) {
          for (let c = 2; c <= 5; c++) {
            const isBorder = r === 4 || r === 6 || c === 2 || c === 5;
            placeAt(r, c, isBorder ? primaryA : secondaryB);
          }
        }
        if (accentC) {
          placeAt(7, 3, accentC);
          placeAt(7, 4, accentC);
        }
        sprinkleIceRows([3, 7], 10);
        placeSpecialCaps([[3, 2], [3, 5]]);
      }

      // ----------------------------------------------------------------------
      // ARCHETYPE 12: bottom_strata_classic (Classic Lv 5-39 ramp!)
      //   Lv 5-14: crisp bottom 2 rows (A + B)
      //   Lv 15+: bottom 2 rows (A) + 1-2 rows above (B)
      // ----------------------------------------------------------------------
      else {
        const topRowCount = lvl >= 15 ? 2 : 1;
        for (let c = 0; c < COLS; c++) {
          placeAt(ROWS - 1, c, primaryA);
          if (lvl >= 7) placeAt(ROWS - 2, c, lvl >= 15 ? primaryA : secondaryB);
        }
        if (lvl >= 15) {
          for (let k = 0; k < topRowCount; k++) {
            const r = ROWS - 3 - k;
            for (let c = 0; c < COLS; c++) {
              placeAt(r, c, secondaryB);
            }
          }
        }
        sprinkleIceRows([ROWS - 3 - (lvl >= 15 ? 2 : 0), ROWS - 2], 10);
        placeSpecialCaps([[ROWS - 5, 2], [ROWS - 5, 5]]);
      }

      // Add optional conveyor belt lane right across a crisp mid-board open row
      if (hasConveyor) {
        const convRow = pattern === "layered_strata_2_3" ? 3 : 2;
        for (let c = 1; c < COLS - 1; c++) {
          if (isOpen(convRow, c) && !usedContent.has(`${convRow},${c}`)) {
            placeAt(convRow, c, "conveyor_belt");
          }
        }
      }

      // Guarantee Ice presence on Lv 5–250 whenever Ice was rolled into `blockers`
      if (hasIce && layers.underlay.length === 0) {
        sprinkleIceRows([2, 3, 4, 5, 6], 6);
      }

      // Guarantee open breathing room so boards feel fair and cascade-friendly:
      // - Under Lv 100 (except Lv 40 2+3 showcase): at least 58% open candy cells (<= 42% solid walls)
      // - Lv 100+: at least 18 open candy cells
      const maxSolidAllowed =
        lvl < 100 && lvl !== 40
          ? Math.max(12, Math.floor(playableCells * 0.42))
          : Math.max(12, playableCells - 18);
      if (layers.content.length > maxSolidAllowed) {
        const keepIds = new Set(["chocolate_fountain", "magic_mixer", "time_bomb"]);
        // Trim from topmost rows first so bottom architectural silhouette remains gorgeous
        layers.content.sort((a, b) => {
          const ap = keepIds.has(a.id) ? 1 : 0;
          const bp = keepIds.has(b.id) ? 1 : 0;
          if (ap !== bp) return bp - ap;
          return b.r - a.r;
        });
        while (layers.content.length > maxSolidAllowed) {
          const top = layers.content[layers.content.length - 1];
          if (keepIds.has(top.id)) break;
          const removed = layers.content.pop();
          usedContent.delete(`${removed.r},${removed.c}`);
        }
      }
    }

    // Add Candy Cane Fence edges on Stage 155+ (curated every 3 levels)
    if (bracket.allowFences && lvl % 3 === 0) {
      const midR = Math.floor(ROWS / 2);
      for (const c of [2, 5]) {
        if (c + 1 < COLS && mask[midR][c] === 1 && mask[midR][c + 1] === 1) {
          layers.edges.push({ r: midR, c, side: "right", id: "candy_cane_fence" });
        }
      }
    }

    // Stage 51+: Drop Goals (cherry / hazelnut / strawberry) + matching transparent bottom Exit Gates!
    if (bracket.allowDropGoals && (lvl === 51 || lvl === 60 || lvl % 4 === 0 || lvl === 150)) {
      const typesCount = lvl >= 120 ? (lvl === 150 ? 3 : 2) : 1;
      const chosenTypes =
        lvl === 150
          ? ["cherry", "hazelnut", "strawberry"]
          : shuffleDeterministic(DROP_GOAL_TYPES).slice(0, typesCount);
      const validCols = [];
      for (let c = 1; c < COLS - 1; c++) {
        // Find lowest open row in this column
        let bottomR = ROWS - 1;
        while (bottomR >= 0 && mask[bottomR][c] !== 1) bottomR--;
        if (bottomR >= 0) validCols.push(c);
      }
      const centerOffset = Math.max(0, Math.floor((validCols.length - chosenTypes.length) / 2));
      chosenTypes.forEach((gType, idx) => {
        const col = validCols[centerOffset + idx] ?? validCols[idx] ?? 2 + idx;
        layers.exitGates.push({ col, accepts: gType });
        layers.dropGoals.push({ type: gType, target: lvl >= 150 ? 2 : 1 });
      });
    }

    // 1x1 Royal Beehive (4 HP): appears randomly on ~55% of honey stages.
    // On stages with a beehive, it spawns honey every 2 moves and destroying it halts honey spread!
    // On honey stages without a beehive, honeycomb tiles spread normally.
    const hasHoneyOnLevel =
      lvl >= 5 &&
      (layers.content.some((x) => x.id === "honeycomb_overlay") ||
        layers.overlay.some((x) => x.id === "honeycomb_overlay"));
    const hiveAppearRoll = mulberry32((Math.imul(lvl, 7919) + 1337) >>> 0)();
    if (hasHoneyOnLevel && hiveAppearRoll < 0.55) {
      const protectedIds = new Set(["chocolate_fountain", "magic_mixer", "time_bomb", "conveyor_belt", "honey_hive_2x2"]);
      const exitCells = new Set();
      for (const eg of layers.exitGates) {
        let br = ROWS - 1;
        while (br >= 0 && mask[br][eg.col] !== 1) br--;
        if (br >= 0) exitCells.add(`${br},${eg.col}`);
      }
      const honeyCells = layers.content.filter((x) => x.id === "honeycomb_overlay");
      const contentByKey = new Map(layers.content.map((x) => [`${x.r},${x.c}`, x]));
      const candidates = [];
      for (let r = 1; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (!isOpen(r, c)) continue;
          const k = `${r},${c}`;
          if (exitCells.has(k)) continue;
          const ct = contentByKey.get(k);
          if (ct && protectedIds.has(ct.id)) continue;
          const isHoneyCell = Boolean(ct && ct.id === "honeycomb_overlay");
          const leavesHoney = isHoneyCell ? honeyCells.length >= 2 : honeyCells.length >= 1;
          if (!leavesHoney) continue;
          const nearHoney = honeyCells.some((h) => Math.abs(h.r - r) + Math.abs(h.c - c) <= 1);
          const centerScore = -Math.abs(c - (COLS - 1) * 0.5) * 0.4 - Math.abs(r - ROWS * 0.55) * 0.25;
          const score = (isHoneyCell ? 6 : 0) + (nearHoney ? 4 : 0) + centerScore + rng() * 2.5;
          candidates.push({ r, c, score });
        }
      }
      if (candidates.length > 0) {
        candidates.sort((a, b) => b.score - a.score);
        const pick = candidates[0];
        const pk = `${pick.r},${pick.c}`;
        layers.content = layers.content.filter((x) => `${x.r},${x.c}` !== pk);
        layers.overlay = layers.overlay.filter((x) => `${x.r},${x.c}` !== pk);
        usedContent.add(pk);
        usedOverlay.delete(pk);
        layers.content.push({
          r: pick.r,
          c: pick.c,
          id: "honey_hive_2x2",
          hp: 4,
          spanRows: 1,
          spanCols: 1,
        });
      }
    }

    // Stage 150+: Ultra-slim top-edge Royal Candy Cannon (every 4 moves)
    if (bracket.allowCannon) {
      const cannonCols = lvl >= 220 && lvl % 5 === 0 ? [2, 5] : [Math.floor(COLS / 2) - 1 + (lvl % 2)];
      for (const col of cannonCols) {
        layers.cannons.push({
          col,
          row: 0,
          intervalMoves: 4,
          mount: "top_edge_ultra_slim",
        });
      }
    }

    // Column spawners (topmost playable row per column)
    for (let c = 0; c < COLS; c++) {
      const topRow = mask.findIndex((row) => row[c] === 1);
      if (topRow >= 0) {
        layers.spawners.push({ r: topRow, c, kind: "gem" });
      }
    }

    // Guaranteed cleanup: never leave ice/underlay underneath any chocolate_fountain
    const fountainKeys = new Set(
      layers.content.filter((x) => x.id === "chocolate_fountain").map((x) => `${x.r},${x.c}`)
    );
    if (fountainKeys.size > 0 && layers.underlay.length > 0) {
      layers.underlay = layers.underlay.filter((x) => !fountainKeys.has(`${x.r},${x.c}`));
      for (const fk of fountainKeys) usedUnderlay.delete(fk);
    }

    // Objective mode selection
    let objectiveMode = "clear_ice";
    if (lvl === 1) objectiveMode = "collect_colors";
    else if (lvl <= 4) objectiveMode = "clear_ice";
    else if (layers.dropGoals.length > 0 && layers.underlay.length > 0) objectiveMode = "mixed_mode";
    else if (layers.dropGoals.length > 0) objectiveMode = "collect_drops";
    else if (layers.content.length > 0 && layers.underlay.length > 0) objectiveMode = "mixed_mode";
    else if (layers.content.length > 0) objectiveMode = "break_blockers";
    else objectiveMode = OBJECTIVE_MODES[lvl % OBJECTIVE_MODES.length];

    // Goals (capped cleanly at 3 HUD slots)
    const goals = [];
    if (layers.underlay.length > 0) {
      const iceTotal = layers.underlay.reduce((acc, x) => acc + x.hp, 0);
      goals.push({
        kind: "blocker",
        blockerId: "ice_layer_2_dark",
        target: iceTotal,
        remaining: iceTotal,
      });
    }
    for (const dg of layers.dropGoals) {
      if (goals.length >= 3) break;
      goals.push({
        kind: "drop_goal",
        blockerId: `goal_${dg.type}`,
        dropType: dg.type,
        target: dg.target,
        remaining: dg.target,
      });
    }
    const NON_GOAL_BLOCKERS = new Set([
      "chocolate_fountain",
      "fudge_fountain",
      "dark_chocolate",
      "crown_choco_box",
      "molten_fudge",
    ]);
    const grouped = new Map();
    for (const item of [...layers.overlay, ...layers.content]) {
      if (NON_GOAL_BLOCKERS.has(item.id)) continue;
      grouped.set(item.id, (grouped.get(item.id) || 0) + 1);
    }
    for (const [id, cnt] of grouped.entries()) {
      if (goals.length >= 3) break;
      goals.push({ kind: "blocker", blockerId: id, target: cnt, remaining: cnt });
    }
    if (goals.length === 0) {
      const colorTarget = Math.max(12, Math.round(18 * shapeRatio));
      goals.push({ kind: "color", color: lvl % bracket.colorsCount, target: colorTarget, remaining: colorTarget });
    }

    // Authentic Candy Crush Saga sawtooth move-budgeting (zero ceiling pileup!):
    //   relief (x1,x2)  -> ~29-36 moves (avg ~32, breezy & joyful)
    //   normal          -> ~23-31 moves (avg ~27, crisp rewarding flow)
    //   hard (x5,x0)    -> ~19-26 moves (avg ~23, exciting peak)
    //   super_hard (50n)-> ~20-26 moves (avg ~22, epic milestone boss)
    const difficultyTier = getDifficultyTier(lvl);
    const effectiveHp =
      layers.content.reduce((acc, x) => acc + (x.id === "chocolate_fountain" ? 0 : Math.min(5, x.hp || 1)), 0) +
      layers.overlay.reduce((acc, x) => acc + Math.min(4, x.hp || 1), 0) +
      layers.underlay.reduce((acc, x) => acc + Math.min(2, x.hp || 1), 0);

    let moves;
    if (lvl === 1) {
      moves = 20;
    } else if (lvl === 2) {
      moves = 28;
    } else if (lvl === 3) {
      moves = 32;
    } else if (lvl === 4) {
      moves = 36;
    } else if (lvl <= 10) {
      // Friendly Candy Crush onboarding: 24-30 moves proportional to light blockers
      const hpScale = Math.min(1, effectiveHp / 50);
      moves = Math.round(24 + hpScale * 6);
    } else {
      const hasSpreadingChoco = layers.content.some((x) => x.id === "dark_chocolate" || x.id === "chocolate_fountain");
      // Normalize board weight cleanly into 0..1 across typical 15..85 effective HP boards
      const hpNorm = Math.max(0, Math.min(1, (effectiveHp - 18) / 62));
      const bonus =
        (hasSpreadingChoco ? 1 : 0) +
        (layers.dropGoals.length > 0 ? 1 : 0) +
        (lvl >= 150 ? 1 : 0);

      let minM, maxM;
      if (difficultyTier === "relief") {
        minM = 29; maxM = 35;
      } else if (difficultyTier === "normal") {
        minM = lvl < 100 ? 25 : 23;
        maxM = lvl < 100 ? 32 : 30;
      } else if (difficultyTier === "hard") {
        minM = lvl < 100 ? 22 : 19;
        maxM = lvl < 100 ? 28 : 25;
      } else {
        // super_hard (every 50th starting Lv 100)
        minM = 20; maxM = 25;
      }
      // Subtle deterministic ±1 micro-variation so adjacent levels never feel robotic
      const jitter = Math.floor(rng() * 3) - 1;
      moves = Math.round(minM + hpNorm * (maxM - minM)) + bonus + jitter;
      // Keep strict tier ceiling so relief > normal > hard rhythm always stays crisp!
      if (difficultyTier === "relief") moves = Math.max(29, Math.min(37, moves));
      else if (difficultyTier === "normal") moves = Math.max(lvl < 100 ? 25 : 23, Math.min(lvl < 100 ? 33 : 31, moves));
      else if (difficultyTier === "hard") moves = Math.max(lvl < 100 ? 22 : 19, Math.min(lvl < 100 ? 29 : 26, moves));
      else moves = Math.max(20, Math.min(26, moves));
    }

    return {
      levelNumber: lvl,
      bracketId: bracket.id,
      difficultyTier,
      rows: ROWS,
      cols: COLS,
      shape,
      pattern,
      symmetry,
      objectiveMode,
      colorsCount: bracket.colorsCount,
      playableCells,
      density: Number(Math.min(1, (layers.content.length + layers.overlay.length) / Math.max(1, playableCells)).toFixed(3)),
      moves,
      mask,
      blockers,
      blockerSubsetKey: meta.blockerSubsetKey,
      layers,
      goals,
    };
  }

  const _metaCache = new Map();
  let _metaCacheMax = 0;

  function _getRecentMetas(lvl) {
    if (lvl > _metaCacheMax) {
      for (let k = _metaCacheMax + 1; k <= lvl; k++) {
        const recent = [];
        for (let h = Math.max(1, k - 3); h < k; h++) {
          recent.push(_metaCache.get(h));
        }
        const rngK = mulberry32(Math.imul(k, 2654435761) >>> 0);
        const metaK = generateCoreMeta(k, rngK, recent);
        _metaCache.set(k, metaK);
      }
      _metaCacheMax = lvl;
    }
    const out = [];
    for (let h = Math.max(1, lvl - 3); h < lvl; h++) {
      out.push(_metaCache.get(h));
    }
    return out;
  }

  function generateLevel(levelNumber) {
    const lvl = Math.max(1, Math.floor(Number(levelNumber) || 1));
    const history = _getRecentMetas(lvl);
    return _generateSingle(lvl, history);
  }

  function validateLevel(level, recentLevels = []) {
    const errors = [];
    if (!level || !level.mask) {
      return { valid: false, errors: ["missing_level_mask"] };
    }
    if (level.playableCells < 24) {
      errors.push(`playable_cells_too_low:${level.playableCells}`);
    }
    if (level.moves < 10) {
      errors.push(`moves_too_low:${level.moves}`);
    }
    if (level.levelNumber === 1) {
      if (level.layers.underlay.length > 0 || level.layers.overlay.length > 0 || level.layers.content.length > 0) {
        errors.push("lv1_must_have_zero_blockers");
      }
    }
    if (level.levelNumber >= 2 && level.levelNumber <= 4) {
      if (level.layers.overlay.length > 0 || level.layers.content.length > 0) {
        errors.push("lv2_4_ice_only");
      }
      if (!level.layers.underlay.every((x) => x.id === "ice_layer_2_dark" || x.id === "ice_layer_1_clear")) {
        errors.push("lv2_4_non_ice_underlay");
      }
    }
    if (level.levelNumber >= 150 && (!level.layers.cannons || level.layers.cannons.length === 0)) {
      errors.push("lv150_plus_missing_cannon");
    }
    // Ensure no underlay (ice) ever sits beneath an indestructible chocolate_fountain
    const fKeys = new Set(
      (level.layers.content || []).filter((x) => x.id === "chocolate_fountain").map((x) => `${x.r},${x.c}`)
    );
    if (fKeys.size > 0) {
      for (const ul of level.layers.underlay || []) {
        if (fKeys.has(`${ul.r},${ul.c}`)) {
          errors.push(`ice_under_chocolate_fountain:${ul.r},${ul.c}`);
        }
      }
    }
    // Check healthy open candy playfield (at least 16 cells free of solid blockers)
    if (level.levelNumber >= 2 && level.playableCells - level.layers.content.length < 16) {
      errors.push(`open_cells_too_low:${level.playableCells - level.layers.content.length}`);
    }
    for (const g of level.goals || []) {
      if (g.kind === "color" && (g.color < 0 || g.color >= level.colorsCount)) {
        errors.push(`goal_color_out_of_range:${g.color}`);
      }
      if (g.target <= 0) errors.push(`goal_target_invalid:${g.target}`);
    }
    if (!level.layers.spawners || level.layers.spawners.length < 4) {
      errors.push("insufficient_spawners");
    }
    if (recentLevels.length >= 1) {
      const prev1 = recentLevels[recentLevels.length - 1];
      if (prev1 && prev1.shape === level.shape) {
        errors.push(`repeated_shape_adjacent:${level.shape}`);
      }
    }
    for (const prev of recentLevels.slice(-3)) {
      if (prev && prev.pattern === level.pattern) {
        errors.push(`repeated_pattern_within_3:${level.pattern}`);
      }
    }
    return { valid: errors.length === 0, errors };
  }

  return {
    ROWS,
    COLS,
    BOARD_SHAPES,
    PLACEMENT_PATTERNS,
    SYMMETRY_TRANSFORMS,
    OBJECTIVE_MODES,
    DROP_GOAL_TYPES,
    mulberry32,
    getDifficultyTier,
    getBracketForLevel,
    buildBoardMask,
    applySymmetry,
    countPlayableCells,
    generateLevel,
    validateLevel,
  };
});
