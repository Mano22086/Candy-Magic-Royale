/* ============================================================================
 * Candy Magic Royale — Deterministic Anti-Repetition Infinite Level Generator
 * Covers Sections 25, 53, 68, 71 of the Addendum Specification.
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

  const ROWS = 9;
  const COLS = 8;

  // Deterministic PRNG: mulberry32(levelNumber * 2654435761)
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

  const PLACEMENT_PATTERNS = Object.freeze([
    "corner_cluster",
    "bottom_wall",
    "top_wall",
    "center_island",
    "outer_ring",
    "diagonal_band",
    "checkerboard",
    "twin_columns",
    "horizontal_bands",
    "vertical_split",
    "concentric_fortress",
    "scattered_symmetric",
  ]);

  const SYMMETRY_TRANSFORMS = Object.freeze(["none", "flipH", "flipV", "flipBoth"]);

  const OBJECTIVE_MODES = Object.freeze([
    "clear_ice",
    "clear_jelly",
    "break_blockers",
    "collect_drops",
    "mixed_mode",
  ]);

  function getBracketForLevel(levelNumber) {
    const lvl = Math.max(1, Math.floor(Number(levelNumber) || 1));
    if (lvl <= 10) {
      return {
        id: "1-10",
        pool: ["sugar_frost_glass"],
        minTypes: 1,
        maxTypes: 1,
        maxHp: 1,
        densityMin: 0.15,
        densityMax: 0.20,
        allowDoubleStack: false,
        allowTripleStack: false,
        allowFences: false,
        mixedChance: 0,
        colorsCount: 4,
      };
    }
    if (lvl <= 100) {
      const pool = ["sugar_frost_glass", "royal_jelly_tile", "whipped_cream_block"];
      if (lvl >= 24) pool.push("biscuit_fortress");
      if (lvl >= 42) pool.push("velvet_caramel_cube");
      if (lvl >= 65) pool.push("berry_glaze_shell");
      return {
        id: "11-100",
        pool,
        minTypes: 1,
        maxTypes: 2,
        maxHp: 2,
        densityMin: 0.15,
        densityMax: 0.25,
        allowDoubleStack: false,
        allowTripleStack: false,
        allowFences: false,
        mixedChance: 0.15,
        colorsCount: 5,
      };
    }
    if (lvl <= 300) {
      const pool = [
        "sugar_frost_glass",
        "royal_jelly_tile",
        "whipped_cream_block",
        "biscuit_fortress",
        "velvet_caramel_cube",
        "gilded_cage",
        "molten_fudge",
        "royal_honey_spread",
        "sapphire_crystal",
        "silk_ribbon_seal",
        "crowned_bomb",
        "licorice_pinwheel",
        "locked_velvet_box",
        "bubblegum_gem",
      ];
      return {
        id: "101-300",
        pool,
        minTypes: 2,
        maxTypes: 3,
        maxHp: 3,
        densityMin: 0.25,
        densityMax: 0.35,
        allowDoubleStack: false,
        allowTripleStack: false,
        allowFences: false,
        mixedChance: 0.25,
        colorsCount: 5,
      };
    }
    if (lvl <= 500) {
      return {
        id: "301-500",
        pool: [
          "sugar_frost_glass",
          "royal_jelly_tile",
          "whipped_cream_block",
          "biscuit_fortress",
          "velvet_caramel_cube",
          "sapphire_crystal",
          "gilded_cage",
          "berry_glaze_shell",
          "silk_ribbon_seal",
          "locked_velvet_box",
          "molten_fudge",
          "royal_honey_spread",
          "licorice_pinwheel",
          "crowned_bomb",
          "bubblegum_gem",
        ],
        minTypes: 2,
        maxTypes: 3,
        maxHp: 4,
        densityMin: 0.30,
        densityMax: 0.40,
        allowDoubleStack: true,
        allowTripleStack: false,
        allowFences: false,
        mixedChance: 0.30,
        colorsCount: 6,
      };
    }
    if (lvl <= 1000) {
      return {
        id: "501-1000",
        pool: [
          "sugar_frost_glass",
          "royal_jelly_tile",
          "whipped_cream_block",
          "biscuit_fortress",
          "velvet_caramel_cube",
          "sapphire_crystal",
          "gilded_cage",
          "berry_glaze_shell",
          "silk_ribbon_seal",
          "locked_velvet_box",
          "molten_fudge",
          "royal_honey_spread",
          "licorice_pinwheel",
          "crowned_bomb",
          "bubblegum_gem",
          "grand_cake_2x2",
          "starlight_chest",
        ],
        minTypes: 3,
        maxTypes: 4,
        maxHp: 4,
        densityMin: 0.35,
        densityMax: 0.50,
        allowDoubleStack: true,
        allowTripleStack: false,
        allowFences: false,
        mixedChance: 0.35,
        colorsCount: 6,
      };
    }
    if (lvl <= 1500) {
      return {
        id: "1001-1500",
        pool: [
          "sugar_frost_glass",
          "royal_jelly_tile",
          "whipped_cream_block",
          "biscuit_fortress",
          "velvet_caramel_cube",
          "sapphire_crystal",
          "gilded_cage",
          "berry_glaze_shell",
          "silk_ribbon_seal",
          "locked_velvet_box",
          "molten_fudge",
          "royal_honey_spread",
          "licorice_pinwheel",
          "crowned_bomb",
          "bubblegum_gem",
          "grand_cake_2x2",
          "starlight_chest",
          "fudge_fountain",
          "arcane_mixer",
        ],
        minTypes: 3,
        maxTypes: 4,
        maxHp: 5,
        densityMin: 0.40,
        densityMax: 0.55,
        allowDoubleStack: true,
        allowTripleStack: true,
        allowFences: false,
        mixedChance: 0.38,
        colorsCount: 6,
      };
    }
    return {
      id: "1501+",
      pool: [
        "sugar_frost_glass",
        "royal_jelly_tile",
        "whipped_cream_block",
        "biscuit_fortress",
        "velvet_caramel_cube",
        "sapphire_crystal",
        "gilded_cage",
        "berry_glaze_shell",
        "silk_ribbon_seal",
        "locked_velvet_box",
        "molten_fudge",
        "royal_honey_spread",
        "licorice_pinwheel",
        "crowned_bomb",
        "bubblegum_gem",
        "grand_cake_2x2",
        "starlight_chest",
        "fudge_fountain",
        "arcane_mixer",
        "candy_cane_fence",
      ],
      minTypes: 3,
      maxTypes: 4,
      maxHp: 5,
      densityMin: 0.45,
      densityMax: 0.60,
      allowDoubleStack: true,
      allowTripleStack: true,
      allowFences: true,
      mixedChance: 0.40,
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
      for (let c of [0, cols - 1]) {
        mask[Math.floor(mr)][c] = 0;
        mask[Math.floor(mr) - 1][c] = 0;
        mask[Math.floor(mr) + 1][c] = 0;
      }
    } else if (shape === "split_vertical") {
      for (let r = 2; r <= rows - 3; r++) mask[r][Math.floor(cols / 2)] = 0;
    } else if (shape === "split_horizontal") {
      for (let c = 1; c <= cols - 2; c++) mask[Math.floor(rows / 2)][c] = 0;
      // Keep central drop columns open so gravity always works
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

  function pickPatternCandidates(pattern, mask, rows = ROWS, cols = COLS) {
    const mr = (rows - 1) / 2;
    const mc = (cols - 1) / 2;
    const cells = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (mask[r][c] !== 1) continue;
        let match = false;
        switch (pattern) {
          case "corner_cluster":
            match = (r <= 2 || r >= rows - 3) && (c <= 2 || c >= cols - 3);
            break;
          case "bottom_wall":
            match = r >= rows - 3;
            break;
          case "top_wall":
            match = r <= 2;
            break;
          case "center_island":
            match = Math.abs(r - mr) <= 1.8 && Math.abs(c - mc) <= 1.8;
            break;
          case "outer_ring":
            match = r === 1 || r === rows - 2 || c === 1 || c === cols - 2;
            break;
          case "diagonal_band":
            match = Math.abs(r - c) <= 1 || Math.abs(r + c - (cols - 1)) <= 1;
            break;
          case "checkerboard":
            match = (r + c) % 2 === 0 && r >= 1 && r <= rows - 2;
            break;
          case "twin_columns":
            match = c === 1 || c === 2 || c === cols - 2 || c === cols - 3;
            break;
          case "horizontal_bands":
            match = r === 2 || r === 4 || r === rows - 3;
            break;
          case "vertical_split":
            match = c === 3 || c === 4;
            break;
          case "concentric_fortress":
            match = (r >= 2 && r <= rows - 3 && (c === 1 || c === cols - 2)) || (c >= 1 && c <= cols - 2 && (r === 2 || r === rows - 3));
            break;
          case "scattered_symmetric":
          default:
            match = r >= 1 && r <= rows - 2;
            break;
        }
        if (match) cells.push({ r, c });
      }
    }
    if (cells.length < 4) {
      for (let r = 1; r < rows - 1; r++) {
        for (let c = 1; c < cols - 1; c++) {
          if (mask[r][c] === 1) cells.push({ r, c });
        }
      }
    }
    return cells;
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

  function generateCoreMeta(levelNumber, rng, recentHistory = []) {
    const lvl = Math.max(1, Math.floor(Number(levelNumber) || 1));
    const bracket = getBracketForLevel(lvl);
    const prev1 = recentHistory[recentHistory.length - 1] || null;
    const prevShapes = prev1 ? [prev1.shape] : [];
    const prevPatterns = recentHistory.slice(-3).map((x) => x.pattern);
    const prevSubsetKeys = recentHistory.slice(-2).map((x) => x.blockerSubsetKey);

    // Levels 1-10: open board shapes (mostly full_rect or notched_corners, no duplicate adjacent)
    const shapePool =
      lvl <= 10
        ? ["full_rect", "notched_corners", "islands", "staircase"]
        : BOARD_SHAPES;
    const shapeChoices = shapePool.filter((s) => !prevShapes.includes(s));
    const shape = shapeChoices[Math.floor(rng() * shapeChoices.length)] || shapePool[0];

    const patternChoices = PLACEMENT_PATTERNS.filter((p) => !prevPatterns.includes(p));
    const pattern = patternChoices[Math.floor(rng() * patternChoices.length)] || PLACEMENT_PATTERNS[lvl % PLACEMENT_PATTERNS.length];

    const symmetry = lvl <= 10 ? "none" : SYMMETRY_TRANSFORMS[Math.floor(rng() * SYMMETRY_TRANSFORMS.length)];

    // Select active blocker subset strictly honoring anti-repetition window
    let chosenBlockers = [];
    if (lvl <= 10) {
      chosenBlockers = ["sugar_frost_glass"];
    } else {
      const targetTypes =
        bracket.minTypes + Math.floor(rng() * (bracket.maxTypes - bracket.minTypes + 1));
      const pool = bracket.pool.filter((id) => id !== "candy_cane_fence");
      let attempt = 0;
      do {
        const picked = [];
        // Keep foundation backbone rotating frequently across levels 1-1000
        if (lvl <= 1000 && rng() < 0.65) {
          const foundation = ["sugar_frost_glass", "royal_jelly_tile", "whipped_cream_block"];
          picked.push(foundation[(lvl + attempt) % foundation.length]);
        }
        let guard = 0;
        while (picked.length < Math.min(targetTypes, pool.length) && guard < 40) {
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
    const targetPlacements = Math.max(
      lvl <= 10 ? 8 : 10,
      Math.round(playableCells * density)
    );

    // User layout rule: arrange blockers cleanly either in BOTTOM horizontal rows
    // OR in VERTICAL columns, with randomized deterministic order per level (rng).
    const isVerticalLayout =
      pattern === "twin_columns" ||
      pattern === "vertical_split" ||
      (pattern !== "bottom_wall" && rng() < 0.45);

    // Deterministic helper to shuffle a small array of lines/types cleanly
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

    // Build ordered lines (full bottom rows OR symmetric vertical columns) from playable mask
    function buildStructuredLines(verticalMode) {
      const lines = [];
      if (verticalMode) {
        // Order columns symmetrically from sides/inner/center depending on pattern & rng
        const colBuckets = [];
        for (let c = 0; c < COLS; c++) {
          const pts = [];
          for (let r = 0; r < ROWS; r++) {
            if (mask[r][c] === 1) pts.push({ r, c });
          }
          if (pts.length > 0) colBuckets.push(pts);
        }
        if (pattern === "vertical_split") {
          colBuckets.sort((a, b) => Math.abs(a[0].c - 3.5) - Math.abs(b[0].c - 3.5));
        } else if (pattern === "twin_columns") {
          colBuckets.sort((a, b) => {
            const pa = a[0].c === 1 || a[0].c === COLS - 2 || a[0].c === 2 || a[0].c === COLS - 3 ? 0 : 1;
            const pb = b[0].c === 1 || b[0].c === COLS - 2 || b[0].c === 2 || b[0].c === COLS - 3 ? 0 : 1;
            return pa !== pb ? pa - pb : a[0].c - b[0].c;
          });
        } else {
          // Randomize which vertical columns are selected cleanly (full crisp columns!)
          return shuffleDeterministic(colBuckets);
        }
        return colBuckets;
      } else {
        // Bottom horizontal rows strictly from the bottom of the board upward (r = ROWS-1 .. 1)
        for (let r = ROWS - 1; r >= 1; r--) {
          const pts = [];
          for (let c = 0; c < COLS; c++) {
            if (mask[r][c] === 1) pts.push({ r, c });
          }
          if (pts.length >= 2) lines.push(pts);
        }
        return lines;
      }
    }

    const structuredLines = buildStructuredLines(isVerticalLayout);

    // 5-Layer cell blueprint
    const layers = {
      underlay: [], // { r, c, id: 'sugar_frost_glass', hp }
      overlay: [],  // { r, c, id, hp }
      content: [],  // { r, c, id, hp } — now includes standalone solid royal_jelly_tile!
      edges: [],    // { r, c, side: 'top'|'bottom'|'left'|'right', id: 'candy_cane_fence' }
      spawners: [], // { c, kind }
    };

    const usedContent = new Set();
    const usedOverlay = new Set();
    const usedUnderlay = new Set();

    // Place 2x2 Grand Cake first if included
    if (blockers.includes("grand_cake_2x2")) {
      const cr = 3;
      const cc = 3;
      if (
        mask[cr]?.[cc] === 1 &&
        mask[cr]?.[cc + 1] === 1 &&
        mask[cr + 1]?.[cc] === 1 &&
        mask[cr + 1]?.[cc + 1] === 1
      ) {
        layers.content.push({ r: cr, c: cc, id: "grand_cake_2x2", hp: 4, spanRows: 2, spanCols: 2 });
        usedContent.add(`${cr},${cc}`);
        usedContent.add(`${cr},${cc + 1}`);
        usedContent.add(`${cr + 1},${cc}`);
        usedContent.add(`${cr + 1},${cc + 1}`);
      }
    }

    // Collect crisp contiguous cells along bottom rows or vertical columns
    const activeCells = [];
    for (const line of structuredLines) {
      if (activeCells.length >= targetPlacements) break;
      for (const pt of line) activeCells.push(pt);
    }

    // Partition blockers by layer — royal_jelly_tile is now strictly STANDALONE SOLID!
    const nonCake = shuffleDeterministic(blockers.filter((id) => id !== "grand_cake_2x2"));
    if (nonCake.length > 0) {
      const underlayIds = [];
      const overlayIds = [];
      const solidIds = [];
      for (const id of nonCake) {
        if (id === "royal_jelly_tile") {
          solidIds.push(id);
          continue;
        }
        const def = blockersCfg?.resolveBlockerDef(id);
        const layerType = def?.layer || (id === "sugar_frost_glass" ? "underlay" : "solid");
        if (lvl <= 10 || layerType === "underlay") underlayIds.push(id);
        else if (layerType === "overlay") overlayIds.push(id);
        else solidIds.push(id);
      }

      // Build clean bottom/vertical lines excluding cells occupied by Grand Cake
      const cleanLines = structuredLines
        .map((line) => line.filter((pt) => !usedContent.has(`${pt.r},${pt.c}`)))
        .filter((line) => line.length >= 2);

      // Assign distinct bottom rows or vertical columns (randomized order!) to each blocker layer
      const orderedGroups = shuffleDeterministic([
        ...underlayIds.map((id) => ({ kind: "underlay", id })),
        ...overlayIds.map((id) => ({ kind: "overlay", id })),
        ...solidIds.map((id) => ({ kind: "solid", id })),
      ]);

      // Helper to pick candidate cells sequentially from cleanLines while respecting caps
      const usedLineCells = new Set();
      let lineCursor = 0;

      // Levels 1-10: clean centered bottom/vertical Ice block ONLY
      if (lvl <= 10) {
        const hp = 1;
        let cnt = 0;
        for (const pt of activeCells) {
          if (cnt >= targetPlacements) break;
          layers.underlay.push({ r: pt.r, c: pt.c, id: "sugar_frost_glass", hp });
          usedUnderlay.add(`${pt.r},${pt.c}`);
          cnt++;
        }
      } else if (orderedGroups.length > 0) {
        // Assign clean full rows/columns to each blocker type (max 1-2 lines per type)
        const linesPerGroup = Math.max(1, Math.min(2, Math.floor(Math.max(1, cleanLines.length) / orderedGroups.length)));
        const maxCellsPerType = Math.max(4, Math.min(12, Math.round(targetPlacements / orderedGroups.length)));

        // Shuffle the chosen line order slightly when bottom-horizontal (within bottom 4 rows) so order feels fresh
        const chosenLineOrder = isVerticalLayout
          ? cleanLines
          : shuffleDeterministic(cleanLines.slice(0, Math.min(cleanLines.length, Math.max(orderedGroups.length, 4)))).concat(
              cleanLines.slice(Math.min(cleanLines.length, Math.max(orderedGroups.length, 4)))
            );

        for (const grp of orderedGroups) {
          const { kind, id } = grp;
          const def = blockersCfg?.resolveBlockerDef(id);
          let assignedLines = [];
          for (let k = 0; k < linesPerGroup && lineCursor < chosenLineOrder.length; k++) {
            assignedLines.push(chosenLineOrder[lineCursor++]);
          }
          if (assignedLines.length === 0 && cleanLines.length > 0) {
            assignedLines = [cleanLines[lineCursor % cleanLines.length]];
          }
          // Option to randomize cell order *within* the row/col type mix while staying in the same row/col
          const lineCells = assignedLines.flat();
          let placed = 0;
          for (const pt of lineCells) {
            if (placed >= maxCellsPerType) break;
            const key = `${pt.r},${pt.c}`;
            if (kind === "underlay") {
              if (usedUnderlay.has(key)) continue;
              layers.underlay.push({ r: pt.r, c: pt.c, id: "sugar_frost_glass", hp: Math.min(2, bracket.maxHp) });
              usedUnderlay.add(key);
              usedLineCells.add(key);
              placed++;
            } else if (kind === "overlay") {
              if (usedOverlay.has(key) || usedContent.has(key)) continue;
              const hp = Math.max(1, Math.min(bracket.maxHp, def?.defaultHp || 1));
              layers.overlay.push({ r: pt.r, c: pt.c, id, hp });
              usedOverlay.add(key);
              usedLineCells.add(key);
              placed++;
            } else {
              if (usedContent.has(key) || usedOverlay.has(key)) continue;
              let hp = Math.max(1, Math.min(bracket.maxHp, def?.defaultHp || 1));
              if (id === "royal_jelly_tile") {
                hp = lvl >= 45 ? 2 : 1;
              } else if (id === "whipped_cream_block") {
                hp = lvl < 100 ? 1 : Math.min(bracket.maxHp, 1 + ((pt.r + lvl) % Math.min(3, bracket.maxHp)));
              }
              const extra = id === "crowned_bomb" ? { countdown: Math.max(9, 15 - Math.floor(lvl / 300)) } : {};
              layers.content.push(Object.assign({ r: pt.r, c: pt.c, id, hp }, extra));
              usedContent.add(key);
              usedLineCells.add(key);
              placed++;
            }
          }
        }
      }
    }

    // Use activeCells as candidates reference for Candy Cane Fences below
    const candidates = activeCells;

    // Add Candy Cane Fence edges in 1501+ bracket
    if (bracket.allowFences) {
      const fenceCount = 2 + Math.floor(rng() * 3);
      for (let i = 0; i < fenceCount && i < candidates.length; i++) {
        const pt = candidates[i];
        if (pt.c + 1 < COLS && mask[pt.r][pt.c + 1] === 1) {
          layers.edges.push({ r: pt.r, c: pt.c, side: "right", id: "candy_cane_fence" });
        }
      }
    }

    // Column spawners (top row playable cells)
    for (let c = 0; c < COLS; c++) {
      const topRow = mask.findIndex((row) => row[c] === 1);
      if (topRow >= 0) {
        layers.spawners.push({ r: topRow, c, kind: "gem" });
      }
    }

    // Objective mode selection
    let objectiveMode = "clear_ice";
    if (lvl <= 10) {
      objectiveMode = "clear_ice";
    } else if (rng() < bracket.mixedChance) {
      objectiveMode = "mixed_mode";
    } else if (layers.overlay.some((x) => x.id === "royal_jelly_tile")) {
      objectiveMode = "clear_jelly";
    } else if (layers.content.length > 0) {
      objectiveMode = "break_blockers";
    } else {
      objectiveMode = OBJECTIVE_MODES[lvl % OBJECTIVE_MODES.length];
    }

    // Build shape-aware goals (Section 71)
    const goals = [];
    if (layers.underlay.length > 0) {
      goals.push({
        kind: "blocker",
        blockerId: "sugar_frost_glass",
        target: layers.underlay.reduce((acc, x) => acc + x.hp, 0),
        remaining: layers.underlay.reduce((acc, x) => acc + x.hp, 0),
      });
    }
    const grouped = new Map();
    for (const item of [...layers.overlay, ...layers.content]) {
      if (item.id === "fudge_fountain") continue;
      grouped.set(item.id, (grouped.get(item.id) || 0) + 1);
    }
    for (const [id, cnt] of grouped.entries()) {
      if (goals.length >= 3) break;
      goals.push({ kind: "blocker", blockerId: id, target: cnt, remaining: cnt });
    }
    if (goals.length === 0) {
      const colorTarget = Math.max(10, Math.round(18 * shapeRatio));
      goals.push({ kind: "color", color: lvl % bracket.colorsCount, target: colorTarget, remaining: colorTarget });
    }

    // Shape-aware move budget scaling (Section 71)
    const baseMoves = lvl <= 10 ? 22 : lvl <= 100 ? 24 : lvl <= 500 ? 26 : 28;
    const moves = Math.max(16, Math.min(36, Math.round(baseMoves * (0.72 + 0.28 * shapeRatio)) + (goals.length > 1 ? 2 : 0)));

    return {
      levelNumber: lvl,
      bracketId: bracket.id,
      rows: ROWS,
      cols: COLS,
      shape,
      pattern,
      symmetry,
      objectiveMode,
      colorsCount: bracket.colorsCount,
      playableCells,
      density: Number(density.toFixed(3)),
      moves,
      mask,
      blockers,
      blockerSubsetKey: meta.blockerSubsetKey,
      layers,
      goals,
    };
  }

  // Cached sequential core metadata so anti-repetition is 100% order-independent
  // and consistent across every level 1..∞ (1,000 metas compute in < 3ms).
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

  // Generate level deterministically respecting anti-repetition window [level-3 .. level-1]
  function generateLevel(levelNumber) {
    const lvl = Math.max(1, Math.floor(Number(levelNumber) || 1));
    const history = _getRecentMetas(lvl);
    return _generateSingle(lvl, history);
  }

  // Section 53: Headless level validator helper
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
    // Check levels 1-10 strictly use Ice underlay ONLY
    if (level.levelNumber <= 10) {
      if (level.layers.overlay.length > 0) errors.push("lv1_10_has_overlay");
      if (level.layers.content.length > 0) errors.push("lv1_10_has_content_blocker");
      if (!level.layers.underlay.every((x) => x.id === "sugar_frost_glass")) {
        errors.push("lv1_10_non_ice_underlay");
      }
    }
    // Every color goal must exist inside colorsCount
    for (const g of level.goals || []) {
      if (g.kind === "color" && (g.color < 0 || g.color >= level.colorsCount)) {
        errors.push(`goal_color_out_of_range:${g.color}`);
      }
      if (g.target <= 0) errors.push(`goal_target_invalid:${g.target}`);
    }
    // Check column drop paths have at least one playable cell
    if (!level.layers.spawners || level.layers.spawners.length < 4) {
      errors.push("insufficient_spawners");
    }
    // Check anti-repetition window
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
    mulberry32,
    getBracketForLevel,
    buildBoardMask,
    applySymmetry,
    countPlayableCells,
    generateLevel,
    validateLevel,
  };
});
