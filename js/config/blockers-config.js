/* ============================================================================
 * Candy Magic Royale — 20 Blocker Pack Configuration & Save Migration (v4)
 * Covers Sections 24, 40, 46, 65, 70 of the Addendum Specification.
 * Pure UMD module usable in browser (window.CMRBlockersConfig) & Node tests.
 * ========================================================================== */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.CMRBlockersConfig = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const ASSET_VERSION = "cmr-v4-blockers-20";
  const SAVE_VERSION = 4;
  const BASE_DIR = "./assets/blockers_v4/";

  const BLOCKERS = Object.freeze([
    {
      id: "royal_jelly_tile",
      index: 1,
      file: "01_royal_jelly_tile_2f.webp",
      sheetUrl: `${BASE_DIR}01_royal_jelly_tile_2f.webp`,
      frames: 2,
      frameWidth: 256,
      frameHeight: 256,
      bgSizeCss: "200% 100%",
      layer: "solid",
      mechanic: "standalone_solid",
      unlockStage: 11,
      defaultHp: 1,
      maxHp: 2,
      frameOrder: "asc", // [0]=1 layer, [1]=2 layers
      isFoundation: true,
      passThrough: false,
      overlayOpacity: 1,
      blocksSwap: true,
      blocksGravity: true,
      blocksLinearBlast: true,
      specialOnly: false,
      indestructible: false,
      color: "#c084fc",
      nameEn: "Royal Jelly",
      nameAr: "جيلي ملكي",
      cardTipEn: "Match next to it to break the jelly!",
      cardTipAr: "طابق بجانبه لكسر الجيلي!",
    },
    {
      id: "whipped_cream_block",
      index: 2,
      file: "02_whipped_cream_block_5f.webp",
      sheetUrl: `${BASE_DIR}02_whipped_cream_block_5f.webp`,
      frames: 5,
      frameWidth: 256,
      frameHeight: 256,
      bgSizeCss: "500% 100%",
      layer: "solid",
      mechanic: "frosting_1_to_5_layers",
      unlockStage: 11,
      defaultHp: 1,
      maxHp: 5,
      frameOrder: "asc", // [0]=1 layer .. [4]=5 layers
      isFoundation: true,
      passThrough: false,
      blocksSwap: true,
      blocksGravity: true,
      blocksLinearBlast: false,
      specialOnly: false,
      indestructible: false,
      color: "#fde68a",
      nameEn: "Whipped Cream",
      nameAr: "كريمة مخفوقة",
      cardTipEn: "Match adjacent gems to clear layers!",
      cardTipAr: "طابق الجواهر المجاورة لإزالة الطبقات!",
    },
    {
      id: "biscuit_fortress",
      index: 3,
      file: "03_biscuit_fortress_3f.webp",
      sheetUrl: `${BASE_DIR}03_biscuit_fortress_3f.webp`,
      frames: 3,
      frameWidth: 256,
      frameHeight: 256,
      bgSizeCss: "300% 100%",
      layer: "solid",
      mechanic: "adjacent_match_3hp",
      unlockStage: 24,
      defaultHp: 3,
      maxHp: 3,
      frameOrder: "desc", // [0]=intact(3), [1]=cracked(2), [2]=shattering(1)
      coinBonus: 25,
      blocksSwap: true,
      blocksGravity: true,
      blocksLinearBlast: false,
      specialOnly: false,
      indestructible: false,
      color: "#f59e0b",
      nameEn: "Biscuit Fortress",
      nameAr: "قلعة البسكويت",
      cardTipEn: "Hit beside it 3 times to crumble!",
      cardTipAr: "طابق بجانبها 3 مرات لتفتيتها!",
    },
    {
      id: "velvet_caramel_cube",
      index: 4,
      file: "04_velvet_caramel_cube_3f.webp",
      sheetUrl: `${BASE_DIR}04_velvet_caramel_cube_3f.webp`,
      frames: 3,
      frameWidth: 256,
      frameHeight: 256,
      bgSizeCss: "300% 100%",
      layer: "solid",
      mechanic: "adjacent_match_3hp",
      unlockStage: 42,
      defaultHp: 3,
      maxHp: 3,
      frameOrder: "desc",
      blocksSwap: true,
      blocksGravity: true,
      blocksLinearBlast: false,
      specialOnly: false,
      indestructible: false,
      color: "#d97706",
      nameEn: "Velvet Caramel",
      nameAr: "مكعب الكراميل",
      cardTipEn: "Adjacent matches melt thick caramel!",
      cardTipAr: "المطابقات المجاورة تُذيب الكراميل!",
    },
    {
      id: "sapphire_crystal",
      index: 5,
      file: "05_sapphire_crystal_4f.webp",
      sheetUrl: `${BASE_DIR}05_sapphire_crystal_4f.webp`,
      frames: 4,
      frameWidth: 256,
      frameHeight: 256,
      bgSizeCss: "400% 100%",
      layer: "solid",
      mechanic: "adjacent_match_4hp",
      unlockStage: 120,
      defaultHp: 4,
      maxHp: 4,
      frameOrder: "desc",
      blocksSwap: true,
      blocksGravity: true,
      blocksLinearBlast: false,
      specialOnly: false,
      indestructible: false,
      color: "#38bdf8",
      nameEn: "Sapphire Crystal",
      nameAr: "بلورة الياقوت",
      cardTipEn: "4 hits shatter this royal crystal!",
      cardTipAr: "4 ضربات تحطم هذه البلورة الملكية!",
    },
    {
      id: "gilded_cage",
      index: 6,
      file: "06_gilded_cage_1f.webp",
      sheetUrl: `${BASE_DIR}06_gilded_cage_1f.webp`,
      frames: 1,
      frameWidth: 256,
      frameHeight: 256,
      bgSizeCss: "100% 100%",
      layer: "overlay",
      mechanic: "lock_pins_gem",
      unlockStage: 101,
      defaultHp: 1,
      maxHp: 1,
      frameOrder: "fixed",
      passThrough: false,
      overlayOpacity: 0.96,
      blocksSwap: true,
      blocksGravity: true,
      blocksLinearBlast: false,
      specialOnly: false,
      indestructible: false,
      color: "#fbbf24",
      nameEn: "Gilded Cage",
      nameAr: "القفص الذهبي",
      cardTipEn: "Match the pinned gem to break free!",
      cardTipAr: "طابق الجوهرة المحبوسة لفتح القفص!",
    },
    {
      id: "berry_glaze_shell",
      index: 7,
      file: "07_berry_glaze_shell_2f.webp",
      sheetUrl: `${BASE_DIR}07_berry_glaze_shell_2f.webp`,
      frames: 2,
      frameWidth: 256,
      frameHeight: 256,
      bgSizeCss: "200% 100%",
      layer: "overlay",
      mechanic: "marmalade_cover",
      unlockStage: 65,
      defaultHp: 2,
      maxHp: 2,
      frameOrder: "desc",
      passThrough: false,
      overlayOpacity: 0.88,
      blocksSwap: true,
      blocksGravity: false,
      blocksLinearBlast: false,
      specialOnly: false,
      indestructible: false,
      color: "#f43f5e",
      nameEn: "Berry Glaze",
      nameAr: "غلاف التوت",
      cardTipEn: "Crack the glaze shell around the gem!",
      cardTipAr: "اكسر غلاف التوت حول الجوهرة!",
    },
    {
      id: "silk_ribbon_seal",
      index: 8,
      file: "08_silk_ribbon_seal_2f.webp",
      sheetUrl: `${BASE_DIR}08_silk_ribbon_seal_2f.webp`,
      frames: 2,
      frameWidth: 256,
      frameHeight: 256,
      bgSizeCss: "200% 100%",
      layer: "overlay",
      mechanic: "seal_2hp",
      unlockStage: 145,
      defaultHp: 2,
      maxHp: 2,
      frameOrder: "desc",
      passThrough: false,
      overlayOpacity: 0.92,
      blocksSwap: true,
      blocksGravity: true,
      blocksLinearBlast: false,
      specialOnly: false,
      indestructible: false,
      color: "#a855f7",
      nameEn: "Silk Ribbon Seal",
      nameAr: "ختم الشريط الحريري",
      cardTipEn: "Two matches untie the royal seal!",
      cardTipAr: "مطابقتان تفكان الختم الملكي!",
    },
    {
      id: "sugar_frost_glass",
      index: 9,
      file: "09_sugar_frost_glass_3f.webp",
      sheetUrl: `${BASE_DIR}09_sugar_frost_glass_3f.webp`,
      frames: 3,
      frameWidth: 256,
      frameHeight: 256,
      bgSizeCss: "300% 100%",
      layer: "underlay",
      mechanic: "ice_fixed_below_gems_levels_1_10",
      unlockStage: 1,
      defaultHp: 1,
      maxHp: 2,
      frameOrder: "ice", // hp>=2 -> frame 0 (intact), hp===1 -> frame 1 (cracked), break VFX -> frame 2
      isFoundation: true,
      passThrough: true,
      blocksSwap: false,
      blocksGravity: false,
      blocksLinearBlast: false,
      specialOnly: false,
      indestructible: false,
      color: "#7dd3fc",
      nameEn: "Sugar Frost Ice",
      nameAr: "جليد السكر",
      cardTipEn: "Match gems on top to crack the ice!",
      cardTipAr: "طابق الجواهر فوقه لكسر الجليد!",
    },
    {
      id: "locked_velvet_box",
      index: 10,
      file: "10_locked_velvet_box_5f.webp",
      sheetUrl: `${BASE_DIR}10_locked_velvet_box_5f.webp`,
      frames: 5,
      frameWidth: 256,
      frameHeight: 256,
      bgSizeCss: "500% 100%",
      layer: "solid",
      mechanic: "sugar_chest_1_to_5_layers",
      unlockStage: 180,
      defaultHp: 3,
      maxHp: 5,
      frameOrder: "asc", // [0]=1 layer .. [4]=5 layers
      coinBonus: 40,
      blocksSwap: true,
      blocksGravity: true,
      blocksLinearBlast: false,
      specialOnly: false,
      indestructible: false,
      color: "#be123c",
      nameEn: "Locked Velvet Box",
      nameAr: "صندوق المخمل",
      cardTipEn: "Blast beside it to open each lock!",
      cardTipAr: "فجّر بجانبه لفتح كل قفل!",
    },
    {
      id: "molten_fudge",
      index: 11,
      file: "11_molten_fudge_3f.webp",
      sheetUrl: `${BASE_DIR}11_molten_fudge_3f.webp`,
      frames: 3,
      frameWidth: 256,
      frameHeight: 256,
      bgSizeCss: "300% 100%",
      layer: "spreading",
      mechanic: "chocolate_1_to_3_layers",
      unlockStage: 110,
      defaultHp: 1,
      maxHp: 3,
      frameOrder: "asc", // [0]=1 layer .. [2]=3 layers
      spreads: true,
      blocksSwap: true,
      blocksGravity: true,
      blocksLinearBlast: false,
      specialOnly: false,
      indestructible: false,
      color: "#92400e",
      nameEn: "Molten Fudge",
      nameAr: "شوكولاتة ذائبة",
      cardTipEn: "Clear one per turn or it spreads!",
      cardTipAr: "أزل واحدة كل دور وإلا ستنتشر!",
    },
    {
      id: "royal_honey_spread",
      index: 12,
      file: "12_royal_honey_spread_2f.webp",
      sheetUrl: `${BASE_DIR}12_royal_honey_spread_2f.webp`,
      frames: 2,
      frameWidth: 256,
      frameHeight: 256,
      bgSizeCss: "200% 100%",
      layer: "spreading",
      mechanic: "honey_2hp",
      unlockStage: 130,
      defaultHp: 2,
      maxHp: 2,
      frameOrder: "asc", // [0]=thin 1hp, [1]=thick 2hp
      spreads: true,
      blocksSwap: true,
      blocksGravity: true,
      blocksLinearBlast: false,
      specialOnly: false,
      indestructible: false,
      color: "#f59e0b",
      nameEn: "Royal Honey",
      nameAr: "العسل الملكي",
      cardTipEn: "Sticky honey! Clear before it spreads!",
      cardTipAr: "عسل لزج! أزله قبل أن ينتشر!",
    },
    {
      id: "licorice_pinwheel",
      index: 13,
      file: "13_licorice_pinwheel_1f.webp",
      sheetUrl: `${BASE_DIR}13_licorice_pinwheel_1f.webp`,
      frames: 1,
      frameWidth: 256,
      frameHeight: 256,
      bgSizeCss: "100% 100%",
      layer: "movable",
      mechanic: "blocks_linear_blasts",
      unlockStage: 160,
      defaultHp: 1,
      maxHp: 1,
      frameOrder: "fixed",
      blocksSwap: false,
      blocksGravity: false,
      blocksLinearBlast: true,
      specialOnly: false,
      indestructible: false,
      color: "#6b7280",
      nameEn: "Licorice Pinwheel",
      nameAr: "دولاب العرقسوس",
      cardTipEn: "Stops Rocket beams passing through!",
      cardTipAr: "يوقف أشعة الصواريخ العابرة!",
    },
    {
      id: "crowned_bomb",
      index: 14,
      file: "14_crowned_bomb_1f.webp",
      sheetUrl: `${BASE_DIR}14_crowned_bomb_1f.webp`,
      frames: 1,
      frameWidth: 256,
      frameHeight: 256,
      bgSizeCss: "100% 100%",
      layer: "movable_hazard",
      mechanic: "countdown_bomb_dynamic_text",
      unlockStage: 150,
      defaultHp: 1,
      maxHp: 1,
      frameOrder: "fixed",
      isHazardBomb: true,
      defaultCountdown: 12,
      bombMedallion: { x: 0.435, y: 0.605, r: 0.14 },
      blocksSwap: false,
      blocksGravity: false,
      blocksLinearBlast: false,
      specialOnly: false,
      indestructible: false,
      color: "#9333ea",
      nameEn: "Crowned Bomb",
      nameAr: "القنبلة المتوجة",
      cardTipEn: "Defuse before the countdown hits 0!",
      cardTipAr: "عطّلها قبل وصول العداد إلى الصفر!",
    },
    {
      id: "bubblegum_gem",
      index: 15,
      file: "15_bubblegum_gem_2f.webp",
      sheetUrl: `${BASE_DIR}15_bubblegum_gem_2f.webp`,
      frames: 2,
      frameWidth: 256,
      frameHeight: 256,
      bgSizeCss: "200% 100%",
      layer: "movable",
      mechanic: "bubblegum_pop_2f",
      unlockStage: 210,
      defaultHp: 1,
      maxHp: 2,
      frameOrder: "desc",
      splashRadius: 1,
      blocksSwap: false,
      blocksGravity: false,
      blocksLinearBlast: false,
      specialOnly: false,
      indestructible: false,
      color: "#f472b6",
      nameEn: "Bubblegum Pop",
      nameAr: "فقاعة الحلوى",
      cardTipEn: "Pop it to burst nearby tiles!",
      cardTipAr: "فجّرها لإصابة المربعات المجاورة!",
    },
    {
      id: "grand_cake_2x2",
      index: 16,
      file: "16_grand_cake_2x2_4f.webp",
      sheetUrl: `${BASE_DIR}16_grand_cake_2x2_4f.webp`,
      frames: 4,
      frameWidth: 384,
      frameHeight: 384,
      bgSizeCss: "400% 100%",
      layer: "multi_tile_2x2",
      mechanic: "clears_board_when_broken",
      unlockStage: 501,
      defaultHp: 4,
      maxHp: 4,
      frameOrder: "desc",
      spanRows: 2,
      spanCols: 2,
      clearsBoardOnBreak: true,
      blocksSwap: true,
      blocksGravity: true,
      blocksLinearBlast: false,
      specialOnly: false,
      indestructible: false,
      color: "#fb7185",
      nameEn: "Grand Cake",
      nameAr: "الكعكة الملكية",
      cardTipEn: "Clear all 4 slices to blast the board!",
      cardTipAr: "اقطع الشرائح الـ4 لتفجير اللوحة!",
    },
    {
      id: "starlight_chest",
      index: 17,
      file: "17_starlight_chest_3f.webp",
      sheetUrl: `${BASE_DIR}17_starlight_chest_3f.webp`,
      frames: 3,
      frameWidth: 256,
      frameHeight: 256,
      bgSizeCss: "300% 100%",
      layer: "special_only",
      mechanic: "damaged_by_specials_only",
      unlockStage: 520,
      defaultHp: 3,
      maxHp: 3,
      frameOrder: "desc",
      blocksSwap: true,
      blocksGravity: true,
      blocksLinearBlast: false,
      specialOnly: true,
      indestructible: false,
      color: "#e879f9",
      nameEn: "Starlight Chest",
      nameAr: "صندوق النجوم",
      cardTipEn: "Special blasts only!",
      cardTipAr: "يتحطم بالتفجيرات الخاصة فقط!",
    },
    {
      id: "fudge_fountain",
      index: 18,
      file: "18_fudge_fountain_1f.webp",
      sheetUrl: `${BASE_DIR}18_fudge_fountain_1f.webp`,
      frames: 1,
      frameWidth: 256,
      frameHeight: 256,
      bgSizeCss: "100% 100%",
      layer: "spawner",
      mechanic: "indestructible_fudge_spawner",
      unlockStage: 1001,
      defaultHp: 999,
      maxHp: 999,
      frameOrder: "fixed",
      spawns: "molten_fudge",
      blocksSwap: true,
      blocksGravity: true,
      blocksLinearBlast: true,
      specialOnly: false,
      indestructible: true,
      color: "#78350f",
      nameEn: "Fudge Fountain",
      nameAr: "نافورة الشوكولاتة",
      cardTipEn: "Indestructible! Spawns Molten Fudge.",
      cardTipAr: "لا تتحطم! تُنتج شوكولاتة ذائبة.",
    },
    {
      id: "arcane_mixer",
      index: 19,
      file: "19_arcane_mixer_5f.webp",
      sheetUrl: `${BASE_DIR}19_arcane_mixer_5f.webp`,
      frames: 5,
      frameWidth: 256,
      frameHeight: 256,
      bgSizeCss: "500% 100%",
      layer: "spawner",
      mechanic: "destructible_mixer_5hp",
      unlockStage: 1010,
      defaultHp: 5,
      maxHp: 5,
      frameOrder: "desc",
      spawns: "whipped_cream_block",
      blocksSwap: true,
      blocksGravity: true,
      blocksLinearBlast: false,
      specialOnly: false,
      indestructible: false,
      color: "#a78bfa",
      nameEn: "Arcane Mixer",
      nameAr: "الخلاط السحري",
      cardTipEn: "Hit it 5 times to stop spawns!",
      cardTipAr: "اضربه 5 مرات لإيقاف التوليد!",
    },
    {
      id: "candy_cane_fence",
      index: 20,
      file: "20_candy_cane_fence_1f.webp",
      sheetUrl: `${BASE_DIR}20_candy_cane_fence_1f.webp`,
      frames: 1,
      frameWidth: 512,
      frameHeight: 240,
      bgSizeCss: "100% 100%",
      layer: "edge",
      mechanic: "indestructible_edge_barrier",
      unlockStage: 1501,
      defaultHp: 999,
      maxHp: 999,
      frameOrder: "fixed",
      isEdgeBarrier: true,
      blocksSwap: true,
      blocksGravity: false,
      blocksLinearBlast: false,
      specialOnly: false,
      indestructible: true,
      color: "#ef4444",
      nameEn: "Candy Cane Fence",
      nameAr: "سياج الحلوى",
      cardTipEn: "Blocks swaps across this edge!",
      cardTipAr: "يمنع التبديل عبر هذا الحاجز!",
    },
  ]);

  const BLOCKERS_BY_ID = Object.freeze(
    Object.fromEntries(BLOCKERS.map((b) => [b.id, b]))
  );

  // Legacy 12 -> New 20 ID mapping for Section 65 save migration
  const LEGACY_BLOCKER_MIGRATION_MAP = Object.freeze({
    crystal_ice_dome: "berry_glaze_shell",
    royal_gold_chain: "gilded_cage",
    velvet_sugar_box: "biscuit_fortress",
    amber_honey_vault: "royal_honey_spread",
    starlight_mirror: "sugar_frost_glass",
    frost_macaron_safe: "whipped_cream_block",
    enchanted_rose: "royal_jelly_tile",
    amethyst_geode: "sapphire_crystal",
    royal_elixir_bottle: "bubblegum_gem",
    magic_royal_safe: "locked_velvet_box",
    crown_choco_box: "molten_fudge",
    mystery_crystal_egg: "starlight_chest",
  });

  function resolveBlockerDef(idOrLegacy) {
    if (!idOrLegacy) return null;
    if (BLOCKERS_BY_ID[idOrLegacy]) return BLOCKERS_BY_ID[idOrLegacy];
    const mapped = LEGACY_BLOCKER_MIGRATION_MAP[idOrLegacy];
    return mapped ? BLOCKERS_BY_ID[mapped] : null;
  }

  function getBlockerFrameIndex(defOrId, hp = 1, maxHp = null) {
    const def = typeof defOrId === "string" ? resolveBlockerDef(defOrId) : defOrId;
    if (!def || def.frames <= 1) return 0;
    const max = Math.max(1, Number(maxHp ?? def.maxHp ?? def.defaultHp ?? 1));
    const cur = Math.max(0, Math.floor(Number(hp) || 0));
    if (def.frameOrder === "ice") {
      if (cur <= 0) return 2; // shatter frame VFX
      if (cur === 1) return 1; // cracked
      return 0; // intact
    }
    if (def.frameOrder === "asc") {
      return Math.max(0, Math.min(def.frames - 1, cur - 1));
    }
    if (def.frameOrder === "desc") {
      const idx = Math.round(((max - cur) / Math.max(1, max)) * def.frames);
      if (cur === max) return 0;
      if (cur <= 1) return def.frames - 1;
      return Math.max(0, Math.min(def.frames - 1, idx));
    }
    return 0;
  }

  function getBlockerCssBackground(defOrId, hp = 1, maxHp = null) {
    const def = typeof defOrId === "string" ? resolveBlockerDef(defOrId) : defOrId;
    if (!def) return null;
    const frameIdx = getBlockerFrameIndex(def, hp, maxHp);
    const pctX = def.frames <= 1 ? 0 : (frameIdx / (def.frames - 1)) * 100;
    return {
      url: def.sheetUrl,
      backgroundSize: def.bgSizeCss,
      backgroundPosition: `${pctX}% 50%`,
      frameIndex: frameIdx,
      frames: def.frames,
    };
  }

  function getAllBlockerSheetUrls() {
    return BLOCKERS.map((b) => b.sheetUrl);
  }

  function getBlockersUnlockedAt(stageNum) {
    const s = Math.max(1, Math.floor(Number(stageNum) || 1));
    return BLOCKERS.filter((b) => s >= b.unlockStage);
  }

  // Section 65: Pure save schema migration preserving all stars, coins, gems & progress
  function migrateSaveSchema(rawSave) {
    const src = rawSave && typeof rawSave === "object" ? rawSave : {};
    const out = Object.assign({}, src);
    const prevVersion = Math.floor(Number(src.saveVersion || 1));

    // Migrate seenBlockers / seenObstacles IDs
    const seenSet = new Set();
    for (const id of [...(Array.isArray(src.seenBlockers) ? src.seenBlockers : []), ...(Array.isArray(src.seenObstacles) ? src.seenObstacles : [])]) {
      if (!id) continue;
      const mapped = LEGACY_BLOCKER_MIGRATION_MAP[id] || id;
      if (BLOCKERS_BY_ID[mapped]) seenSet.add(mapped);
    }
    out.seenBlockers = Array.from(seenSet);

    // Migrate mission targets referencing legacy blocker IDs
    if (Array.isArray(src.dailyMissions)) {
      out.dailyMissions = src.dailyMissions.map((m) => {
        if (!m || typeof m !== "object") return m;
        const copy = Object.assign({}, m);
        if (copy.blockerId && LEGACY_BLOCKER_MIGRATION_MAP[copy.blockerId]) {
          copy.blockerId = LEGACY_BLOCKER_MIGRATION_MAP[copy.blockerId];
        }
        return copy;
      });
    }

    // Preserve numeric balances untouched
    if (typeof src.coins === "number") out.coins = Math.max(0, Math.floor(src.coins));
    if (typeof src.gems === "number") out.gems = Math.max(0, Math.floor(src.gems));
    if (typeof src.highestStage === "number") out.highestStage = Math.max(1, Math.floor(src.highestStage));
    if (!Array.isArray(out.achievements)) out.achievements = [];
    if (!out.stats || typeof out.stats !== "object") {
      out.stats = { iceCleared: 0, jellyCleared: 0, colorBombsCreated: 0, blockersBroken: 0 };
    }
    if (!out.failCount || typeof out.failCount !== "object") out.failCount = {};
    if (typeof out.royalVaultCoins !== "number") out.royalVaultCoins = 0;
    if (typeof out.winStreak !== "number") out.winStreak = 0;
    if (typeof out.superColorBombReady !== "boolean") out.superColorBombReady = out.winStreak >= 5;
    if (!out.funnel || typeof out.funnel !== "object") {
      out.funnel = {
        wins: 0,
        totalMovesLeftOnWin: 0,
        failsByLevel: {},
        boosterUsedCount: 0,
        attempts: 0,
        quitBeforeMove1: 0,
        rescuesOffered: 0,
        rescuesAccepted: 0,
      };
    }
    if (!Array.isArray(out.claimedIds)) out.claimedIds = [];

    out.saveVersion = Math.max(SAVE_VERSION, prevVersion);
    out.migratedFromVersion = prevVersion < SAVE_VERSION ? prevVersion : null;
    return out;
  }

  return {
    ASSET_VERSION,
    SAVE_VERSION,
    BASE_DIR,
    BLOCKERS,
    BLOCKERS_BY_ID,
    LEGACY_BLOCKER_MIGRATION_MAP,
    resolveBlockerDef,
    getBlockerFrameIndex,
    getBlockerCssBackground,
    getAllBlockerSheetUrls,
    getBlockersUnlockedAt,
    migrateSaveSchema,
  };
});
