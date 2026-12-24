(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.CMRUnified = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const LEVELS_PER_WORLD = 50;
  const HEART_REGEN_MS = 30 * 60 * 1000;
  const DAILY_OFFER_MS = 24 * 60 * 60 * 1000;
  const WEEKLY_CUP_MS = 7 * 24 * 60 * 60 * 1000;

  /* =========================================================================
   * 1. EXACT 1-BASED WORLD/CHUNK FORMULAS & CHUNK VIRTUALIZATION
   * ========================================================================= */
  function getWorldIndex(globalLevel) {
    const lvl = Math.max(1, Math.floor(Number(globalLevel) || 1));
    return Math.floor((lvl - 1) / LEVELS_PER_WORLD);
  }

  function getLocalLevel(globalLevel) {
    const lvl = Math.max(1, Math.floor(Number(globalLevel) || 1));
    return ((lvl - 1) % LEVELS_PER_WORLD) + 1;
  }

  function getFirstLevelOfWorld(worldIndex) {
    const w = Math.max(0, Math.floor(Number(worldIndex) || 0));
    return w * LEVELS_PER_WORLD + 1;
  }

  function getLastLevelOfWorld(worldIndex) {
    return getFirstLevelOfWorld(worldIndex) + (LEVELS_PER_WORLD - 1);
  }

  function getNearbyWorldIndices(currentWorldIndex) {
    const w = Math.max(0, Math.floor(Number(currentWorldIndex) || 0));
    const list = [];
    if (w > 0) list.push(w - 1);
    list.push(w);
    list.push(w + 1);
    return list;
  }

  function diffMountedChunks(prevMounted, targetNearby) {
    const prevSet = new Set(prevMounted || []);
    const nextSet = new Set(targetNearby || []);
    const toDispose = [];
    const toMount = [];
    for (const w of prevSet) {
      if (!nextSet.has(w)) toDispose.push(w);
    }
    for (const w of nextSet) {
      if (!prevSet.has(w)) toMount.push(w);
    }
    return { toMount, toDispose, active: [...nextSet].sort((a, b) => a - b) };
  }

  /* =========================================================================
   * 2. DETERMINISTIC SINE-WAVE PLACEMENT & SEAMLESS GOLDEN PATH
   * ========================================================================= */
  function computeLevelNodeX(globalLevel, containerWidth = 390, safeMargin = 62, freq = 0.56, ampRatio = 0.28) {
    const w = Math.max(240, Number(containerWidth) || 390);
    const margin = Math.min(safeMargin, w * 0.22);
    const centerX = w * 0.5;
    const amp = Math.min(w * 0.5 - margin, Math.max(44, w * ampRatio));
    const lvl = Math.max(1, Number(globalLevel) || 1);
    const raw = centerX + Math.sin(lvl * freq) * amp;
    return Math.round(Math.max(margin, Math.min(w - margin, raw)) * 10) / 10;
  }

  function computeChunkNodeLayout(worldIndex, options = {}) {
    const w = Math.max(0, Math.floor(Number(worldIndex) || 0));
    const firstLevel = getFirstLevelOfWorld(w);
    const lastLevel = getLastLevelOfWorld(w);
    const width = Math.max(240, Number(options.containerWidth) || 390);
    const rowSpacing = Math.max(64, Number(options.rowSpacing) || 78);
    const topPad = Number(options.topPad ?? 68);
    const bottomPad = Number(options.bottomPad ?? 68);
    const chunkHeight = topPad + bottomPad + (LEVELS_PER_WORLD - 1) * rowSpacing;

    const nodes = [];
    for (let i = 0; i < LEVELS_PER_WORLD; i++) {
      const globalLevel = firstLevel + i;
      const localLevel = i + 1;
      // localLevel 1 sits at the bottom of the chunk, localLevel 50 at the top
      const y = chunkHeight - bottomPad - i * rowSpacing;
      const x = computeLevelNodeX(globalLevel, width, options.safeMargin ?? 62, options.freq ?? 0.56, options.ampRatio ?? 0.28);
      nodes.push({
        globalLevel,
        localLevel,
        worldIndex: w,
        x,
        y,
        isMilestone: localLevel === 50 || localLevel % 10 === 0,
      });
    }

    // Cross-boundary seam anchors so level 50 connects smoothly into level 51 above it
    const prevTopLevel = firstLevel - 1;
    const prevBridge = prevTopLevel >= 1
      ? {
          globalLevel: prevTopLevel,
          x: computeLevelNodeX(prevTopLevel, width, options.safeMargin ?? 62, options.freq ?? 0.56, options.ampRatio ?? 0.28),
          y: chunkHeight + (topPad + bottomPad - bottomPad), // matches previous chunk top node distance across boundary
        }
      : null;

    const nextBottomLevel = lastLevel + 1;
    const nextBridge = {
      globalLevel: nextBottomLevel,
      x: computeLevelNodeX(nextBottomLevel, width, options.safeMargin ?? 62, options.freq ?? 0.56, options.ampRatio ?? 0.28),
      y: -(topPad + bottomPad), // exact vertical span across chunk seam
    };

    return {
      worldIndex: w,
      firstLevel,
      lastLevel,
      width,
      height: chunkHeight,
      rowSpacing,
      nodes,
      prevBridge,
      nextBridge,
    };
  }

  function buildGoldenPathSvgD(layout) {
    const pts = [];
    if (layout.prevBridge) pts.push(layout.prevBridge);
    for (let i = 0; i < layout.nodes.length; i++) {
      pts.push(layout.nodes[i]);
    }
    if (layout.nextBridge) pts.push(layout.nextBridge);
    if (pts.length < 2) return "";

    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1];
      const p1 = pts[i];
      const midY = ((p0.y + p1.y) * 0.5).toFixed(1);
      d += ` C ${p0.x.toFixed(1)} ${midY}, ${p1.x.toFixed(1)} ${midY}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    return d;
  }

  /* =========================================================================
   * 3. PROCEDURAL INFINITE WORLD THEMES (CYCLES FOREVER)
   * ========================================================================= */
  const WORLD_THEMES = [
    {
      key: "candy_meadow",
      nameEn: "Candy Meadow",
      nameAr: "مرج الحلوى",
      gradient: "linear-gradient(180deg, #1d4e89 0%, #2a6f97 46%, #4ea8de 100%)",
      bandColors: ["#1a365d", "#2a6f97", "#48bfe3"],
      accent: "#fbbf24",
      pathColor: "#fde047",
      pathGlow: "rgba(250, 204, 21, 0.72)",
      particleColors: ["#fef08a", "#f9a8d4", "#a7f3d0"],
    },
    {
      key: "lemon_lagoon",
      nameEn: "Lemon Lagoon",
      nameAr: "بحيرة الليمون",
      gradient: "linear-gradient(180deg, #0f766e 0%, #0d9488 48%, #38bdf8 100%)",
      bandColors: ["#115e59", "#0d9488", "#38bdf8"],
      accent: "#fde047",
      pathColor: "#fef08a",
      pathGlow: "rgba(253, 224, 71, 0.75)",
      particleColors: ["#fef08a", "#bae6fd", "#bef264"],
    },
    {
      key: "mint_glacier",
      nameEn: "Mint Glacier",
      nameAr: "نهر النعناع الجليدي",
      gradient: "linear-gradient(180deg, #164e63 0%, #0284c7 48%, #6ee7b7 100%)",
      bandColors: ["#155e75", "#0284c7", "#34d399"],
      accent: "#6ee7b7",
      pathColor: "#fde68a",
      pathGlow: "rgba(110, 231, 183, 0.75)",
      particleColors: ["#a7f3d0", "#e0f2fe", "#fef08a"],
    },
    {
      key: "grape_twilight",
      nameEn: "Grape Twilight",
      nameAr: "شفق العنب السحري",
      gradient: "linear-gradient(180deg, #3b0764 0%, #6d28d9 48%, #a855f7 100%)",
      bandColors: ["#3b0764", "#6d28d9", "#9333ea"],
      accent: "#f472b6",
      pathColor: "#fcd34d",
      pathGlow: "rgba(232, 121, 249, 0.72)",
      particleColors: ["#f5d0fe", "#fde047", "#c4b5fd"],
    },
    {
      key: "chocolate_peaks",
      nameEn: "Chocolate Peaks",
      nameAr: "قمم الشوكولاتة",
      gradient: "linear-gradient(180deg, #451a03 0%, #78350f 48%, #d97706 100%)",
      bandColors: ["#451a03", "#78350f", "#b45309"],
      accent: "#fbbf24",
      pathColor: "#fde047",
      pathGlow: "rgba(251, 191, 36, 0.78)",
      particleColors: ["#fde68a", "#fed7aa", "#fca5a5"],
    },
    {
      key: "rainbow_orchard",
      nameEn: "Rainbow Orchard",
      nameAr: "بستان قوس قزح",
      gradient: "linear-gradient(180deg, #4c1d95 0%, #be185d 48%, #f59e0b 100%)",
      bandColors: ["#4c1d95", "#be185d", "#d97706"],
      accent: "#38bdf8",
      pathColor: "#fef08a",
      pathGlow: "rgba(250, 204, 21, 0.8)",
      particleColors: ["#fde047", "#f9a8d4", "#7dd3fc", "#86efac"],
    },
  ];

  function getWorldTheme(worldIndex) {
    const w = Math.max(0, Math.floor(Number(worldIndex) || 0));
    const base = WORLD_THEMES[w % WORLD_THEMES.length];
    return Object.assign({}, base, {
      worldIndex: w,
      realmNumber: w + 1,
      firstLevel: getFirstLevelOfWorld(w),
      lastLevel: getLastLevelOfWorld(w),
    });
  }

  /* =========================================================================
   * 4. PROGRESS STORE & PLAYER PROGRESS SYNC
   * ========================================================================= */
  function createDefaultProgress() {
    return {
      highestUnlockedLevel: 1,
      lastPlayedLevel: 1,
      levels: {},
    };
  }

  function normalizeProgress(raw) {
    const base = createDefaultProgress();
    if (!raw || typeof raw !== "object") return base;
    const highestUnlockedLevel = Math.max(1, Math.floor(Number(raw.highestUnlockedLevel || raw.highestStage || 1)));
    const lastPlayedLevel = Math.max(1, Math.min(highestUnlockedLevel, Math.floor(Number(raw.lastPlayedLevel || highestUnlockedLevel))));
    const levels = {};
    if (raw.levels && typeof raw.levels === "object") {
      for (const [id, entry] of Object.entries(raw.levels)) {
        if (!entry || typeof entry !== "object") continue;
        levels[String(id)] = {
          completed: Boolean(entry.completed),
          stars: Math.max(0, Math.min(3, Math.floor(Number(entry.stars || 0)))),
          bestScore: Math.max(0, Math.floor(Number(entry.bestScore || 0))),
        };
      }
    }
    return { highestUnlockedLevel, lastPlayedLevel, levels };
  }

  function recordLevelCompletion(progress, levelId, stars, score = 0) {
    const cur = normalizeProgress(progress);
    const id = Math.max(1, Math.floor(Number(levelId) || 1));
    const key = String(id);
    const prev = cur.levels[key] || { completed: false, stars: 0, bestScore: 0 };
    const cleanStars = Math.max(1, Math.min(3, Math.floor(Number(stars) || 1)));
    const cleanScore = Math.max(0, Math.floor(Number(score) || 0));
    cur.levels[key] = {
      completed: true,
      stars: Math.max(prev.stars || 0, cleanStars),
      bestScore: Math.max(prev.bestScore || 0, cleanScore),
    };
    cur.lastPlayedLevel = id;
    if (id >= cur.highestUnlockedLevel) {
      cur.highestUnlockedLevel = id + 1;
    }
    return cur;
  }

  function syncProgressFromPlayer(progress, playerObj) {
    const cur = normalizeProgress(progress);
    if (!playerObj || typeof playerObj !== "object") return cur;
    cur.highestUnlockedLevel = Math.max(
      cur.highestUnlockedLevel,
      Math.max(1, Math.floor(Number(playerObj.highestStage || 1)))
    );
    cur.lastPlayedLevel = Math.max(1, cur.lastPlayedLevel || cur.highestUnlockedLevel);
    if (playerObj.starsByStage && typeof playerObj.starsByStage === "object") {
      for (const [k, s] of Object.entries(playerObj.starsByStage)) {
        const stars = Math.max(0, Math.min(3, Math.floor(Number(s || 0))));
        if (stars <= 0) continue;
        const prev = cur.levels[k] || { completed: false, stars: 0, bestScore: 0 };
        cur.levels[k] = {
          completed: true,
          stars: Math.max(prev.stars, stars),
          bestScore: prev.bestScore,
        };
      }
    }
    return cur;
  }

  function getOrbSpriteForLevel(globalLevel, progress) {
    const lvl = Math.max(1, Math.floor(Number(globalLevel) || 1));
    const highest = Math.max(1, Math.floor(Number(progress?.highestUnlockedLevel || 1)));
    const entry = progress?.levels?.[String(lvl)];
    if (lvl === highest) {
      return { kind: "active", sprite: "./assets/orb_active_gold.webp", unlocked: true, completed: false, stars: entry?.stars || 0 };
    }
    if (lvl < highest || entry?.completed) {
      return {
        kind: "completed",
        sprite: "./assets/orb_completed_emerald.webp",
        unlocked: true,
        completed: true,
        stars: Math.max(1, Math.min(3, Number(entry?.stars || 1))),
      };
    }
    if (getLocalLevel(lvl) === 50 || lvl % 10 === 0) {
      return { kind: "milestone", sprite: "./assets/orb_frosted_blue.webp", unlocked: false, completed: false, stars: 0 };
    }
    return { kind: "locked", sprite: "./assets/orb_locked_padlock.webp", unlocked: false, completed: false, stars: 0 };
  }

  /* =========================================================================
   * 5. REAL Date.now() TIMERS (heartRegenAt, dailyOfferEndsAt, weeklyCupEndsAt)
   * ========================================================================= */
  function createOrSyncTimers(raw, now = Date.now(), needsHeartRegen = false) {
    const t = raw && typeof raw === "object" ? Object.assign({}, raw) : {};
    let heartRegenAt = Number(t.heartRegenAt || 0);
    if (needsHeartRegen) {
      if (!Number.isFinite(heartRegenAt) || heartRegenAt <= now) {
        heartRegenAt = now + HEART_REGEN_MS;
      }
    } else {
      heartRegenAt = 0;
    }

    let dailyOfferEndsAt = Number(t.dailyOfferEndsAt || 0);
    if (!Number.isFinite(dailyOfferEndsAt) || dailyOfferEndsAt <= now) {
      dailyOfferEndsAt = now + DAILY_OFFER_MS;
    }

    let weeklyCupEndsAt = Number(t.weeklyCupEndsAt || 0);
    if (!Number.isFinite(weeklyCupEndsAt) || weeklyCupEndsAt <= now) {
      weeklyCupEndsAt = now + WEEKLY_CUP_MS;
    }

    return { heartRegenAt, dailyOfferEndsAt, weeklyCupEndsAt };
  }

  function formatCountdownHMS(msRemaining) {
    const totalSec = Math.max(0, Math.floor(Number(msRemaining || 0) / 1000));
    const days = Math.floor(totalSec / 86400);
    const hrs = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const pad = (n) => String(n).padStart(2, "0");
    if (days > 0) return `${days}ي ${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
    if (hrs > 0) return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
    return `${pad(mins)}:${pad(secs)}`;
  }

  /* =========================================================================
   * 6. STAGE 1 INTERACTIVE TUTORIAL + STAGE 5+ OBSTACLES + FINALE HIT SYNC
   * ========================================================================= */
  const STAGE1_TUTORIAL_STEPS = [
    {
      id: "match3",
      titleEn: "Step 1: Match 3",
      hintEn: "Swipe a candy to match 3 of the same color!",
      titleAr: "الخطوة 1: مطابقة ثلاثية",
      hintAr: "اسحب الحلوى لجمع 3 قطع متشابهة!",
      expectedSpecial: null,
    },
    {
      id: "rocket",
      titleEn: "Step 2: Striped Rocket (Match 4)",
      hintEn: "Match 4 candies in a line to forge a row or column Rocket!",
      titleAr: "الخطوة 2: صاروخ مخطط (4 حلوى)",
      hintAr: "طابق 4 حلوى في صف واحد لصنع صاروخ يمسح الصف أو العمود!",
      expectedSpecial: "striped",
    },
    {
      id: "bomb",
      titleEn: "Step 3: Wrapped Bomb (L / T Shape)",
      hintEn: "Make an L or T intersection to blast a 3×3 Royal Bomb!",
      titleAr: "الخطوة 3: قنبلة ملفوفة (شكل L / T)",
      hintAr: "اصنع تقاطع L أو T لتفجير مساحة 3×3 بالكامل!",
      expectedSpecial: "wrapped",
    },
    {
      id: "color_bomb",
      titleEn: "Step 4: Color Bomb (Match 5)",
      hintEn: "Match 5 candies in a straight line to create a legendary Color Bomb!",
      titleAr: "الخطوة 4: كرة الألوان السحرية (5 حلوى)",
      hintAr: "طابق 5 حلوى على استقامة واحدة لصنع كرة الألوان الأسطورية!",
      expectedSpecial: "color_bomb",
    },
  ];

  const ROYAL_OBSTACLE_SHEET = "./assets/blockers_v4/09_sugar_frost_glass_3f.webp";

  const ROYAL_OBSTACLES = [
    {
      id: "crystal_ice_dome",
      blockerV4Id: "berry_glaze_shell",
      row: 0,
      sprite: "./assets/blockers_v4/07_berry_glaze_shell_2f.webp",
      sheetUrl: "./assets/blockers_v4/07_berry_glaze_shell_2f.webp",
      frames: 2,
      is3StageSheet: false,
      unlockStage: 2,
      defaultHp: 2,
      placement: "overlay",
      movable: true,
      swapLocked: false,
      color: "#f43f5e",
      nameEn: "Berry Glaze Shell",
      nameAr: "غلاف التوت",
      descEn: "Crack the glaze shell around the gem twice to clear!",
      descAr: "طابق الجوهرة بداخلها أو فجّرها مرتين لإزالة الغلاف!",
    },
    {
      id: "royal_gold_chain",
      blockerV4Id: "gilded_cage",
      row: 1,
      sprite: "./assets/blockers_v4/06_gilded_cage_1f.webp",
      sheetUrl: "./assets/blockers_v4/06_gilded_cage_1f.webp",
      frames: 1,
      is3StageSheet: false,
      unlockStage: 3,
      defaultHp: 1,
      placement: "overlay",
      movable: false,
      swapLocked: true,
      color: "#fbbf24",
      nameEn: "Gilded Cage",
      nameAr: "القفص الذهبي",
      descEn: "Match the pinned gem to break open the gilded cage!",
      descAr: "طابق الجوهرة المحبوسة لفتح القفص الذهبي!",
    },
    {
      id: "velvet_sugar_box",
      blockerV4Id: "biscuit_fortress",
      row: 2,
      sprite: "./assets/blockers_v4/03_biscuit_fortress_3f.webp",
      sheetUrl: "./assets/blockers_v4/03_biscuit_fortress_3f.webp",
      frames: 3,
      is3StageSheet: true,
      unlockStage: 4,
      defaultHp: 3,
      placement: "obstacle",
      movable: false,
      coinBonus: 25,
      color: "#f59e0b",
      nameEn: "Biscuit Fortress",
      nameAr: "قلعة البسكويت",
      descEn: "Make adjacent matches or hit with boosters to crumble (+25 coins)!",
      descAr: "طابق بجوارها لتحطيمها وكشف +25 عملة مكافأة!",
    },
    {
      id: "amber_honey_vault",
      blockerV4Id: "royal_honey_spread",
      row: 3,
      sprite: "./assets/blockers_v4/12_royal_honey_spread_2f.webp",
      sheetUrl: "./assets/blockers_v4/12_royal_honey_spread_2f.webp",
      frames: 2,
      is3StageSheet: false,
      unlockStage: 6,
      defaultHp: 2,
      placement: "obstacle",
      movable: false,
      spreads: true,
      color: "#f59e0b",
      nameEn: "Royal Honey",
      nameAr: "العسل الملكي",
      descEn: "Sticky royal honey! Clear one each turn or it spreads nearby.",
      descAr: "عسل ملكي لزج! حطم واحداً كل حركة وإلا انتشر لمربع مجاور.",
    },
    {
      id: "starlight_mirror",
      blockerV4Id: "sugar_frost_glass",
      row: 4,
      sprite: "./assets/blockers_v4/09_sugar_frost_glass_3f.webp",
      sheetUrl: "./assets/blockers_v4/09_sugar_frost_glass_3f.webp",
      frames: 3,
      is3StageSheet: true,
      unlockStage: 8,
      defaultHp: 2,
      placement: "floor",
      movable: false,
      color: "#7dd3fc",
      nameEn: "Sugar Frost Ice",
      nameAr: "جليد السكر",
      descEn: "Fixed beneath gems. Match or blast candies on top to clear!",
      descAr: "جليد ملكي أسفل الجواهر. طابق الجواهر فوقه لإزالته!",
    },
    {
      id: "frost_macaron_safe",
      blockerV4Id: "whipped_cream_block",
      row: 5,
      sprite: "./assets/blockers_v4/02_whipped_cream_block_5f.webp",
      sheetUrl: "./assets/blockers_v4/02_whipped_cream_block_5f.webp",
      frames: 5,
      is3StageSheet: false,
      unlockStage: 11,
      defaultHp: 3,
      placement: "obstacle",
      movable: false,
      color: "#fde68a",
      nameEn: "Whipped Cream",
      nameAr: "كريمة مخفوقة",
      descEn: "Multi-layer frosting! Hit with adjacent matches or boosters.",
      descAr: "كريمة متعددة الطبقات! حطمها بالمطابقات المجاورة أو المعززات.",
    },
    {
      id: "enchanted_rose",
      blockerV4Id: "royal_jelly_tile",
      row: 6,
      sprite: "./assets/blockers_v4/01_royal_jelly_tile_2f.webp",
      sheetUrl: "./assets/blockers_v4/01_royal_jelly_tile_2f.webp",
      frames: 2,
      is3StageSheet: false,
      unlockStage: 14,
      defaultHp: 2,
      placement: "overlay",
      movable: true,
      passThrough: true,
      color: "#c084fc",
      nameEn: "Royal Jelly",
      nameAr: "جيلي ملكي",
      descEn: "Semi-transparent overlay! Match gems inside to peel layers.",
      descAr: "طبقة شفافة فوق الجوهرة! طابق الجوهرة بداخلها لإزالتها.",
    },
    {
      id: "amethyst_geode",
      blockerV4Id: "sapphire_crystal",
      row: 7,
      sprite: "./assets/blockers_v4/05_sapphire_crystal_4f.webp",
      sheetUrl: "./assets/blockers_v4/05_sapphire_crystal_4f.webp",
      frames: 4,
      is3StageSheet: false,
      unlockStage: 18,
      defaultHp: 4,
      placement: "obstacle",
      movable: false,
      color: "#38bdf8",
      nameEn: "Sapphire Crystal",
      nameAr: "بلورة الياقوت",
      descEn: "Royal crystal (4 hits). Special combos shatter it faster!",
      descAr: "بلورة صلبة بـ 4 طبقات. الكومبوهات تحطمها بسرعة!",
    },
    {
      id: "royal_elixir_bottle",
      blockerV4Id: "bubblegum_gem",
      row: 8,
      sprite: "./assets/blockers_v4/15_bubblegum_gem_2f.webp",
      sheetUrl: "./assets/blockers_v4/15_bubblegum_gem_2f.webp",
      frames: 2,
      is3StageSheet: false,
      unlockStage: 22,
      defaultHp: 2,
      placement: "overlay",
      movable: true,
      splashRadius: 1,
      color: "#f472b6",
      nameEn: "Bubblegum Pop",
      nameAr: "فقاعة الحلوى",
      descEn: "Elastic bubblegum! Pop it to burst the surrounding 3×3 tiles.",
      descAr: "فقاعة حلوى مرنة! فجّرها لإصابة مساحة 3×3.",
    },
  ];

  const EXTRA_ROYAL_OBSTACLES = [
    {
      id: "magic_royal_safe",
      blockerV4Id: "locked_velvet_box",
      row: 9,
      sprite: "./assets/blockers_v4/10_locked_velvet_box_5f.webp",
      sheetUrl: "./assets/blockers_v4/10_locked_velvet_box_5f.webp",
      frames: 5,
      is3StageSheet: false,
      unlockStage: 12,
      defaultHp: 3,
      placement: "obstacle",
      movable: false,
      coinBonus: 40,
      color: "#be123c",
      nameEn: "Locked Velvet Box",
      nameAr: "صندوق المخمل",
      descEn: "Gilded velvet vault! Crack it open for bonus sparks & +40 coins.",
      descAr: "صندوق مخملي مقفل! افتحه لمكافأة +40 عملة.",
    },
    {
      id: "crown_choco_box",
      blockerV4Id: "molten_fudge",
      row: 10,
      sprite: "./assets/blockers_v4/11_molten_fudge_3f.webp",
      sheetUrl: "./assets/blockers_v4/11_molten_fudge_3f.webp",
      frames: 3,
      is3StageSheet: true,
      unlockStage: 16,
      defaultHp: 2,
      placement: "obstacle",
      movable: false,
      spreads: true,
      color: "#92400e",
      nameEn: "Molten Fudge",
      nameAr: "شوكولاتة ذائبة",
      descEn: "Spreading chocolate fudge! Clear one per turn or it grows.",
      descAr: "شوكولاتة ذائبة منتشرة! أزل واحدة كل دور.",
    },
    {
      id: "mystery_crystal_egg",
      blockerV4Id: "starlight_chest",
      row: 11,
      sprite: "./assets/blockers_v4/17_starlight_chest_3f.webp",
      sheetUrl: "./assets/blockers_v4/17_starlight_chest_3f.webp",
      frames: 3,
      is3StageSheet: true,
      unlockStage: 20,
      defaultHp: 3,
      placement: "obstacle",
      movable: false,
      specialOnly: true,
      color: "#e879f9",
      nameEn: "Starlight Chest",
      nameAr: "صندوق النجوم",
      descEn: "Special blasts only! Hit with Rockets, Bombs, or Color Bombs.",
      descAr: "يتحطم بالتفجيرات الخاصة فقط!",
    },
  ];

  const ALL_ROYAL_OBSTACLES = [...ROYAL_OBSTACLES, ...EXTRA_ROYAL_OBSTACLES];
  const ROYAL_OBSTACLE_SHEETS_12 = ALL_ROYAL_OBSTACLES.map((o) => o.sheetUrl);

  function getAllRoyalObstacles() {
    return ALL_ROYAL_OBSTACLES;
  }

  const STAGE5_PLUS_OBSTACLES = ROYAL_OBSTACLES;

  function getObstaclesForStage(stageNum) {
    const s = Math.max(1, Math.floor(Number(stageNum) || 1));
    // Strict Level 1-10 difficulty curve:
    // Lv 1: 0 obstacles (pure match-3 tutorial)
    // Lv 2-10: MAX 3 obstacles total & MAX 3 types
    if (s === 1) return [];
    const unlocked = ALL_ROYAL_OBSTACLES
      .filter((o) => s >= o.unlockStage)
      .sort((a, b) => a.unlockStage - b.unlockStage);
    if (!unlocked.length) return [];

    if (s <= 10) {
      const totalAllowed = s === 2 ? 1 : s <= 5 ? 2 : 3;
      const list = [];
      let remaining = totalAllowed;
      const newest = unlocked[unlocked.length - 1];
      if (s === newest.unlockStage) {
        const take = Math.min(remaining, totalAllowed);
        list.push({ def: newest, count: take });
        remaining -= take;
      }
      let idx = (s - 2) % unlocked.length;
      while (remaining > 0 && list.length < 3) {
        const candidate = unlocked[idx % unlocked.length];
        idx++;
        if (list.some((x) => x.def.id === candidate.id)) {
          if (unlocked.length === 1) {
            list[0].count += remaining;
            remaining = 0;
          }
          continue;
        }
        const take = list.length === 0 && remaining >= 2 ? 2 : 1;
        list.push({ def: candidate, count: take });
        remaining -= take;
      }
      return list.slice(0, 3);
    }

    // Progressive ramp for Lv 11+: smoothly scales from 4 up to 9 blockers across max 3 types
    const totalCount = Math.min(9, 4 + Math.floor((s - 11) / 4));
    const typeCount = Math.min(3, unlocked.length, s >= 20 ? 3 : 2);
    const chosen = [];
    const newest = unlocked[unlocked.length - 1];
    if (s === newest.unlockStage) chosen.push(newest);
    for (let i = 0; chosen.length < typeCount && i < unlocked.length; i++) {
      const cand = unlocked[(s + i * 2) % unlocked.length];
      if (!chosen.some((x) => x.id === cand.id)) chosen.push(cand);
    }

    const list = [];
    let rem = totalCount;
    for (let i = 0; i < chosen.length && rem > 0; i++) {
      const leftSlots = chosen.length - i;
      const take = i === chosen.length - 1 ? rem : Math.max(1, Math.round(rem / leftSlots));
      list.push({ def: chosen[i], count: take });
      rem -= take;
    }
    return list;
  }

  function computeFinaleBlastCells(specialType, r, c, rows = 10, cols = 8, mask = null) {
    const hits = [];
    const seen = new Set();
    const pushIfValid = (rr, cc) => {
      if (rr < 0 || rr >= rows || cc < 0 || cc >= cols) return;
      if (mask && mask[rr] && mask[rr][cc] !== 1) return;
      const k = `${rr},${cc}`;
      if (seen.has(k)) return;
      seen.add(k);
      hits.push({ r: rr, c: cc });
    };

    if (specialType === "striped_h") {
      for (let cc = 0; cc < cols; cc++) pushIfValid(r, cc);
    } else if (specialType === "striped_v") {
      for (let rr = 0; rr < rows; rr++) pushIfValid(rr, c);
    } else if (specialType === "wrapped") {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          pushIfValid(r + dr, c + dc);
        }
      }
    } else {
      pushIfValid(r, c);
    }
    return hits;
  }

  return {
    LEVELS_PER_WORLD,
    HEART_REGEN_MS,
    DAILY_OFFER_MS,
    WEEKLY_CUP_MS,
    WORLD_THEMES,
    STAGE1_TUTORIAL_STEPS,
    ROYAL_OBSTACLE_SHEET,
    ROYAL_OBSTACLES,
    EXTRA_ROYAL_OBSTACLES,
    ALL_ROYAL_OBSTACLES,
    ROYAL_OBSTACLE_SHEETS_12,
    getAllRoyalObstacles,
    STAGE5_PLUS_OBSTACLES,
    getWorldIndex,
    getLocalLevel,
    getFirstLevelOfWorld,
    getLastLevelOfWorld,
    getNearbyWorldIndices,
    diffMountedChunks,
    computeLevelNodeX,
    computeChunkNodeLayout,
    buildGoldenPathSvgD,
    getWorldTheme,
    createDefaultProgress,
    normalizeProgress,
    recordLevelCompletion,
    syncProgressFromPlayer,
    getOrbSpriteForLevel,
    createOrSyncTimers,
    formatCountdownHMS,
    getObstaclesForStage,
    computeFinaleBlastCells,
  };
});
