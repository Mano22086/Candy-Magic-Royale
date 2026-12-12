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
      return { kind: "active", sprite: "/assets/orb_active_gold.png", unlocked: true, completed: false, stars: entry?.stars || 0 };
    }
    if (lvl < highest || entry?.completed) {
      return {
        kind: "completed",
        sprite: "/assets/orb_completed_emerald.png",
        unlocked: true,
        completed: true,
        stars: Math.max(1, Math.min(3, Number(entry?.stars || 1))),
      };
    }
    if (getLocalLevel(lvl) === 50 || lvl % 10 === 0) {
      return { kind: "milestone", sprite: "/assets/orb_frosted_blue.png", unlocked: false, completed: false, stars: 0 };
    }
    return { kind: "locked", sprite: "/assets/orb_locked_padlock.png", unlocked: false, completed: false, stars: 0 };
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
      titleAr: "الخطوة 1: مطابقة ثلاثية",
      hintAr: "اسحب الحلوى لجمع 3 قطع متشابهة!",
      expectedSpecial: null,
    },
    {
      id: "rocket",
      titleAr: "الخطوة 2: صاروخ مخطط (4 حلوى)",
      hintAr: "طابق 4 حلوى في صف واحد لصنع صاروخ يمسح الصف أو العمود!",
      expectedSpecial: "striped",
    },
    {
      id: "bomb",
      titleAr: "الخطوة 3: قنبلة ملفوفة (شكل L / T)",
      hintAr: "اصنع تقاطع L أو T لتفجير مساحة 3×3 بالكامل!",
      expectedSpecial: "wrapped",
    },
    {
      id: "color_bomb",
      titleAr: "الخطوة 4: كرة الألوان السحرية (5 حلوى)",
      hintAr: "طابق 5 حلوى على استقامة واحدة لصنع كرة الألوان الأسطورية!",
      expectedSpecial: "color_bomb",
    },
  ];

  const STAGE5_PLUS_OBSTACLES = [
    {
      id: "obs_41_time_bomb",
      sprite: "/assets/obs_41_time_bomb.png",
      unlockStage: 5,
      defaultHp: 1,
      movable: true,
      nameAr: "القنبلة الموقوتة",
      descAr: "طابق هذه القنبلة أو فجّرها بالصواريخ قبل نفاد الحركات!",
    },
    {
      id: "obs_42_magic_vortex",
      sprite: "/assets/obs_42_magic_vortex.png",
      unlockStage: 7,
      defaultHp: 2,
      movable: false,
      nameAr: "الدوامة السحرية",
      descAr: "دوامة بلورية تُدمَّر بتطابق مجاور أو انفجار صاروخ وقنبلة (ضربتان).",
    },
    {
      id: "obs_43_magic_potion",
      sprite: "/assets/obs_43_magic_potion.png",
      unlockStage: 9,
      defaultHp: 2,
      movable: true,
      nameAr: "إكسير السحر",
      descAr: "اكسر قارورة الإكسير بتطابق بجانبها لتعبئة شحناتك السحرية!",
    },
    {
      id: "obs_44_candy_toaster",
      sprite: "/assets/obs_44_candy_toaster.png",
      unlockStage: 12,
      defaultHp: 3,
      movable: false,
      nameAr: "محمصة الحلوى",
      descAr: "محمصة قوية بـ 3 طبقات — فجّر الحلوى بجانبها لإخراج الوافل الذهبي!",
    },
    {
      id: "obs_45_chameleon_tile",
      sprite: "/assets/obs_45_chameleon_tile.png",
      unlockStage: 15,
      defaultHp: 1,
      movable: true,
      nameAr: "البلاطة المتلونة",
      descAr: "يتغير لونها باستمرار — طابق بجانبها أو اضربها بالصاروخ لتحطيمها!",
    },
    {
      id: "obs_46_sleeping_owl",
      sprite: "/assets/obs_46_sleeping_owl.png",
      unlockStage: 18,
      defaultHp: 2,
      movable: true,
      nameAr: "البومة النائمة",
      descAr: "أيقظ البومة السحرية بمطابقتين مجاورتين أو بانفجار مباشر!",
    },
    {
      id: "obs_47_mirror_portal",
      sprite: "/assets/obs_47_mirror_portal.png",
      unlockStage: 22,
      defaultHp: 2,
      movable: false,
      nameAr: "مرآة البوابة",
      descAr: "مرآة عاكسة محصنة — استهدفها بالمطابقات المجاورة أو الصواريخ!",
    },
    {
      id: "obs_48_pinata_star",
      sprite: "/assets/obs_48_pinata_star.png",
      unlockStage: 26,
      defaultHp: 3,
      movable: true,
      nameAr: "بينيانا النجوم",
      descAr: "اكسر بينيانا النجوم بـ 3 ضربات لإطلاق الحلوى اللامعة!",
    },
    {
      id: "obs_49_golden_bell",
      sprite: "/assets/obs_49_golden_bell.png",
      unlockStage: 30,
      defaultHp: 2,
      movable: true,
      nameAr: "الجرس الذهبي",
      descAr: "اقرع الجرس الذهبي مرتين بالمطابقات المجاورة لإسقاطه!",
    },
    {
      id: "obs_50_firework_crate",
      sprite: "/assets/obs_50_firework_crate.png",
      unlockStage: 35,
      defaultHp: 3,
      movable: false,
      nameAr: "صندوق الألعاب النارية",
      descAr: "صندوق احتفالي بـ 3 ضربات ينفجر بأشعة ساطعة عند تحطيمه!",
    },
  ];

  function getObstaclesForStage(stageNum) {
    const s = Math.max(1, Math.floor(Number(stageNum) || 1));
    if (s < 5) return [];
    const unlocked = STAGE5_PLUS_OBSTACLES.filter((o) => s >= o.unlockStage);
    if (!unlocked.length) return [];
    // Progressive scaling: primary newest obstacle + optional secondary obstacle at later stages
    const primary = unlocked[(s - 5) % unlocked.length];
    const newest = unlocked[unlocked.length - 1];
    const count = Math.min(8, 3 + Math.floor((s - 5) / 4));
    const list = [];
    if (s === newest.unlockStage) {
      list.push({ def: newest, count });
    } else {
      list.push({ def: primary, count });
      if (s >= 10 && unlocked.length > 1) {
        const secondary = unlocked[(s - 3) % unlocked.length];
        if (secondary.id !== primary.id) {
          list.push({ def: secondary, count: Math.max(2, Math.floor(count / 2)) });
        }
      }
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
