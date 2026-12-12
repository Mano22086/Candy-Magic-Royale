(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.CMRApacheMap = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const LEVELS_PER_CHUNK = 50;

  /* =========================================================================
   * 1. CONFIGURABLE BIOME & WORLD THEME METADATA
   * World 4 = Candy Kingdom (عالم الحلويات)
   * World 5 = Enchanted Forest (الغابة السحرية)
   * Opening Chunk (World 1) visibly bridges Candy Kingdom valley -> Enchanted Forest
   * ========================================================================= */
  const APACHE_WORLD_THEMES = [
    {
      worldNumber: 1,
      id: "candy_forest_opening",
      biomePair: ["candy_kingdom", "enchanted_forest"],
      primaryBiome: "candy_kingdom",
      signAr: "مملكة الحلويات",
      subSignAr: "والغابة السحرية",
      badgeAr: "العالم الأول: وادي الحلويات",
      gradient: "linear-gradient(180deg, #1a6b73 0%, #2b8a78 24%, #40a578 46%, #f472b6 70%, #f59e0b 100%)",
      roadBorder: "#f43f5e",
      roadFill: "#fde68a",
      roadShadow: "rgba(92, 22, 48, 0.34)",
      roadDash: "#d97706",
      accent: "#fbbf24",
    },
    {
      worldNumber: 2,
      id: "caramel_glade",
      biomePair: ["candy_kingdom", "enchanted_forest"],
      primaryBiome: "candy_kingdom",
      signAr: "جداول الكراميل",
      subSignAr: "وتلال الجيلي",
      badgeAr: "العالم الثاني: جداول الكراميل",
      gradient: "linear-gradient(180deg, #0d9488 0%, #22c55e 38%, #f472b6 74%, #fb923c 100%)",
      roadBorder: "#ec4899",
      roadFill: "#fef08a",
      roadShadow: "rgba(88, 28, 54, 0.34)",
      roadDash: "#ea580c",
      accent: "#fde047",
    },
    {
      worldNumber: 3,
      id: "crystal_cocoa",
      biomePair: ["enchanted_forest", "candy_kingdom"],
      primaryBiome: "enchanted_forest",
      signAr: "أبراج الشوكولاتة",
      subSignAr: "وشلالات الفيروز",
      badgeAr: "العالم الثالث: شلالات الفيروز",
      gradient: "linear-gradient(180deg, #4338ca 0%, #0ea5e9 34%, #10b981 68%, #db2777 100%)",
      roadBorder: "#f59e0b",
      roadFill: "#fde68a",
      roadShadow: "rgba(30, 27, 75, 0.36)",
      roadDash: "#b45309",
      accent: "#38bdf8",
    },
    {
      worldNumber: 4,
      id: "candy_kingdom",
      biomePair: ["candy_kingdom", "candy_kingdom"],
      primaryBiome: "candy_kingdom",
      signAr: "العالم الرابع",
      subSignAr: "عالم الحلويات",
      badgeAr: "العالم الرابع: عالم الحلويات",
      gradient: "linear-gradient(180deg, #db2777 0%, #f472b6 36%, #fbbf24 72%, #f97316 100%)",
      roadBorder: "#e11d48",
      roadFill: "#fef3c7",
      roadShadow: "rgba(120, 22, 52, 0.36)",
      roadDash: "#d97706",
      accent: "#f472b6",
    },
    {
      worldNumber: 5,
      id: "enchanted_forest",
      biomePair: ["enchanted_forest", "enchanted_forest"],
      primaryBiome: "enchanted_forest",
      signAr: "العالم الخامس",
      subSignAr: "الغابة السحرية",
      badgeAr: "العالم الخامس: الغابة السحرية",
      gradient: "linear-gradient(180deg, #312e81 0%, #0f766e 38%, #059669 72%, #34d399 100%)",
      roadBorder: "#10b981",
      roadFill: "#fde68a",
      roadShadow: "rgba(15, 42, 46, 0.38)",
      roadDash: "#ca8a04",
      accent: "#34d399",
    },
  ];

  function getBiomeThemeForWorld(worldIndex) {
    const w = Math.max(0, Math.floor(Number(worldIndex) || 0));
    if (w < APACHE_WORLD_THEMES.length) {
      return Object.assign({}, APACHE_WORLD_THEMES[w], {
        worldIndex: w,
        worldNumber: w + 1,
        firstLevel: w * LEVELS_PER_CHUNK + 1,
        lastLevel: (w + 1) * LEVELS_PER_CHUNK,
      });
    }
    const base = APACHE_WORLD_THEMES[3 + ((w - 3) % 2)];
    const isForest = ((w - 3) % 2) === 1;
    return Object.assign({}, base, {
      worldIndex: w,
      worldNumber: w + 1,
      firstLevel: w * LEVELS_PER_CHUNK + 1,
      lastLevel: (w + 1) * LEVELS_PER_CHUNK,
      signAr: `العالم ${w + 1}`,
      subSignAr: isForest ? "الغابة السحرية" : "عالم الحلويات",
      badgeAr: `العالم ${w + 1}: ${isForest ? "الغابة السحرية" : "عالم الحلويات"}`,
    });
  }

  function getBiomeForLevel(globalLevel) {
    const lvl = Math.max(1, Math.floor(Number(globalLevel) || 1));
    const worldIdx = Math.floor((lvl - 1) / LEVELS_PER_CHUNK);
    const local = ((lvl - 1) % LEVELS_PER_CHUNK) + 1;
    if (worldIdx === 3) return "candy_kingdom";
    if (worldIdx === 4) return "enchanted_forest";
    if (worldIdx > 4) return (worldIdx - 3) % 2 === 0 ? "candy_kingdom" : "enchanted_forest";
    return local <= 25 ? "candy_kingdom" : "enchanted_forest";
  }

  /* =========================================================================
   * 2. LEVEL DATA SEQUENCE, PROGRESS READING & CAMERA MATH
   * ========================================================================= */
  function resolveCatalogCapabilities(options = {}) {
    const maxStage = options.maxAvailableLevel == null ? Infinity : Math.max(1, Math.floor(Number(options.maxAvailableLevel)));
    const highestUnlocked = Math.max(1, Math.floor(Number(options.highestStage || 1)));
    return {
      isFinite: Number.isFinite(maxStage),
      maxAvailableLevel: maxStage,
      highestPlayableLevel: Number.isFinite(maxStage) ? Math.min(highestUnlocked, maxStage) : highestUnlocked,
    };
  }

  function getLevelNodeState(globalLevel, playerData, catalogOptions = {}) {
    const lvl = Math.max(1, Math.floor(Number(globalLevel) || 1));
    const caps = resolveCatalogCapabilities(catalogOptions);
    if (caps.isFinite && lvl > caps.maxAvailableLevel) {
      return {
        level: lvl,
        exists: false,
        unlocked: false,
        completed: false,
        isCurrent: false,
        stars: 0,
        kind: "upcoming",
      };
    }

    const highest = caps.highestPlayableLevel;
    const savedStars = Math.max(
      0,
      Math.min(3, Math.floor(Number(playerData?.starsByStage?.[lvl] || playerData?.starsByStage?.[String(lvl)] || 0)))
    );

    if (lvl === highest) {
      return {
        level: lvl,
        exists: true,
        unlocked: true,
        completed: savedStars > 0,
        isCurrent: true,
        stars: savedStars,
        kind: "active",
      };
    }
    if (lvl < highest || savedStars > 0) {
      return {
        level: lvl,
        exists: true,
        unlocked: true,
        completed: true,
        isCurrent: false,
        stars: Math.max(1, savedStars),
        kind: "completed",
      };
    }
    return {
      level: lvl,
      exists: true,
      unlocked: false,
      completed: false,
      isCurrent: false,
      stars: 0,
      kind: "locked",
    };
  }

  function canLaunchLevel(globalLevel, playerData, catalogOptions = {}) {
    const st = getLevelNodeState(globalLevel, playerData, catalogOptions);
    return Boolean(st.exists && st.unlocked);
  }

  /* =========================================================================
   * 3. WINDING PATH COORDINATES & CHUNK LAYOUT (SAFE FROM RIGHT EVENT DOCK)
   * ========================================================================= */
  function computeApachePathX(globalLevel, containerWidth = 390, options = {}) {
    const w = Math.max(280, Number(containerWidth) || 390);
    const leftMargin = Number(options.leftMargin ?? Math.max(54, w * 0.145));
    // Leave extra breathing room on the right on narrow mobile screens for side event badges
    const rightMargin = Number(options.rightMargin ?? Math.max(74, w * 0.2));
    const minX = leftMargin;
    const maxX = Math.max(minX + 40, w - rightMargin);
    const midX = (minX + maxX) * 0.5;
    const amp = (maxX - minX) * 0.5;
    const lvl = Math.max(1, Number(globalLevel) || 1);
    const wave = Math.sin(lvl * 0.62) * 0.8 + Math.sin(lvl * 0.29 + 0.6) * 0.2;
    const raw = midX + wave * amp;
    return Math.round(Math.max(minX, Math.min(maxX, raw)) * 10) / 10;
  }

  function computeApacheChunkLayout(worldIndex, options = {}) {
    const w = Math.max(0, Math.floor(Number(worldIndex) || 0));
    const width = Math.max(280, Number(options.containerWidth) || 390);
    const rowSpacing = Math.max(70, Number(options.rowSpacing) || 88);
    const topPad = Number(options.topPad ?? 92);
    const bottomPad = Number(options.bottomPad ?? 92);
    const chunkHeight = topPad + bottomPad + (LEVELS_PER_CHUNK - 1) * rowSpacing;
    const firstLevel = w * LEVELS_PER_CHUNK + 1;
    const lastLevel = firstLevel + LEVELS_PER_CHUNK - 1;
    const maxAvailable = options.maxAvailableLevel == null ? Infinity : Math.max(1, Math.floor(Number(options.maxAvailableLevel)));

    const nodes = [];
    for (let i = 0; i < LEVELS_PER_CHUNK; i++) {
      const globalLevel = firstLevel + i;
      if (Number.isFinite(maxAvailable) && globalLevel > maxAvailable) break;
      const localLevel = i + 1;
      const y = chunkHeight - bottomPad - i * rowSpacing;
      const x = computeApachePathX(globalLevel, width, options);
      nodes.push({
        globalLevel,
        localLevel,
        worldIndex: w,
        biome: getBiomeForLevel(globalLevel),
        x,
        y,
        isMilestone: localLevel === 50 || localLevel % 10 === 0,
        isBiomeTransition: localLevel === 26 || localLevel === 1,
      });
    }

    const prevTopLevel = firstLevel - 1;
    const prevBridge = prevTopLevel >= 1 && (!Number.isFinite(maxAvailable) || prevTopLevel <= maxAvailable)
      ? {
          globalLevel: prevTopLevel,
          x: computeApachePathX(prevTopLevel, width, options),
          y: chunkHeight + topPad,
        }
      : null;

    const nextBottomLevel = lastLevel + 1;
    const nextBridge = !Number.isFinite(maxAvailable) || nextBottomLevel <= maxAvailable
      ? {
          globalLevel: nextBottomLevel,
          x: computeApachePathX(nextBottomLevel, width, options),
          y: -bottomPad,
        }
      : null;

    return {
      worldIndex: w,
      firstLevel,
      lastLevel,
      width,
      height: chunkHeight,
      rowSpacing,
      topPad,
      bottomPad,
      nodes,
      prevBridge,
      nextBridge,
    };
  }

  function buildRoadSvgPathD(layout) {
    const pts = [];
    if (layout.prevBridge) pts.push(layout.prevBridge);
    for (let i = 0; i < layout.nodes.length; i++) pts.push(layout.nodes[i]);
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

  function computeCameraScrollTop(nodeGlobalY, viewportHeight) {
    const vpH = Math.max(360, Number(viewportHeight) || 740);
    return Math.max(0, Math.round(nodeGlobalY - vpH * 0.54));
  }

  /* =========================================================================
   * 4. ORIGINAL LAYERED 2.5D FANTASY SCENERY PROPS (SVG ARTWORK — NO FLAT PHOTO)
   * ========================================================================= */
  function buildCandyCastleSvg(uid) {
    return `<svg viewBox="0 0 180 175" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id="ccWall_${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff5f7"/><stop offset="100%" stop-color="#fbcfe8"/></linearGradient>
        <linearGradient id="ccRoof_${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fb7185"/><stop offset="100%" stop-color="#be185d"/></linearGradient>
        <linearGradient id="ccGold_${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#d97706"/></linearGradient>
      </defs>
      <ellipse cx="90" cy="162" rx="76" ry="11" fill="rgba(88,28,54,0.34)"/>
      <!-- Left & Right Wafer Towers -->
      <rect x="22" y="72" width="30" height="84" rx="6" fill="url(#ccWall_${uid})" stroke="#db2777" stroke-width="2.5"/>
      <rect x="128" y="72" width="30" height="84" rx="6" fill="url(#ccWall_${uid})" stroke="#db2777" stroke-width="2.5"/>
      <!-- Main Keep -->
      <rect x="48" y="54" width="84" height="104" rx="8" fill="url(#ccWall_${uid})" stroke="#be185d" stroke-width="2.5"/>
      <!-- Frosting Drip Band -->
      <path d="M46 76 Q58 92 70 76 Q82 94 94 76 Q106 92 118 76 Q126 88 134 76 L134 54 L46 54 Z" fill="#ffffff" opacity="0.92"/>
      <!-- Pink Frosting Domes & Cones -->
      <path d="M16 74 L37 32 L58 74 Z" fill="url(#ccRoof_${uid})" stroke="#831843" stroke-width="2"/>
      <path d="M122 74 L143 32 L164 74 Z" fill="url(#ccRoof_${uid})" stroke="#831843" stroke-width="2"/>
      <path d="M58 56 Q90 8 122 56 Z" fill="url(#ccRoof_${uid})" stroke="#831843" stroke-width="2.5"/>
      <circle cx="90" cy="16" r="9" fill="#ef4444" stroke="#fff" stroke-width="2"/>
      <circle cx="37" cy="30" r="6" fill="url(#ccGold_${uid})"/>
      <circle cx="143" cy="30" r="6" fill="url(#ccGold_${uid})"/>
      <!-- Candy Cane Arch Gate -->
      <path d="M72 158 L72 112 A18 18 0 0 1 108 112 L108 158 Z" fill="#78350f" stroke="#f43f5e" stroke-width="4"/>
      <path d="M76 158 L76 114 A14 14 0 0 1 104 114 L104 158 Z" fill="#92400e"/>
      <circle cx="90" cy="112" r="5" fill="#fde047"/>
      <!-- Peppermint Windows -->
      <circle cx="37" cy="100" r="7" fill="#38bdf8" stroke="#fef08a" stroke-width="2.5"/>
      <circle cx="143" cy="100" r="7" fill="#38bdf8" stroke="#fef08a" stroke-width="2.5"/>
      <rect x="70" y="76" width="12" height="16" rx="6" fill="#fef08a" stroke="#d97706" stroke-width="2"/>
      <rect x="98" y="76" width="12" height="16" rx="6" fill="#fef08a" stroke="#d97706" stroke-width="2"/>
    </svg>`;
  }

  function buildChocolateWaterfallSvg(uid) {
    return `<svg viewBox="0 0 160 150" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id="chRock_${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#92400e"/><stop offset="100%" stop-color="#451a03"/></linearGradient>
        <linearGradient id="chStream_${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fbbf24"/><stop offset="55%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
      </defs>
      <path d="M18 122 L32 36 Q80 18 128 36 L144 122 Z" fill="url(#chRock_${uid})" stroke="#3b1704" stroke-width="2.5"/>
      <ellipse cx="80" cy="36" rx="46" ry="12" fill="#f9a8d4" stroke="#ffffff" stroke-width="2"/>
      <!-- Flowing Caramel/Chocolate Stream -->
      <path d="M58 34 Q68 85 52 126 L108 126 Q92 85 102 34 Z" fill="url(#chStream_${uid})"/>
      <path class="apache-waterfall-streak" d="M70 42 L67 116 M84 40 L86 118 M95 45 L97 112" stroke="#fef3c7" stroke-width="3" stroke-linecap="round" stroke-dasharray="14 10" opacity="0.85"/>
      <!-- Cupcake Bush & Gumdrops -->
      <ellipse cx="80" cy="130" rx="58" ry="14" fill="#78350f" stroke="#fbbf24" stroke-width="2"/>
      <ellipse cx="80" cy="128" rx="40" ry="7" fill="#fef3c7" opacity="0.65"/>
      <circle cx="28" cy="116" r="10" fill="#ef4444" stroke="#fff" stroke-width="1.5"/>
      <circle cx="134" cy="114" r="11" fill="#34d399" stroke="#fff" stroke-width="1.5"/>
      <circle cx="122" cy="40" r="12" fill="#f472b6" stroke="#fff" stroke-width="2"/>
    </svg>`;
  }

  function buildLollipopClusterSvg(uid) {
    return `<svg viewBox="0 0 110 130" width="100%" height="100%" aria-hidden="true">
      <rect x="49" y="56" width="8" height="68" rx="4" fill="#fff1f2" stroke="#e11d48" stroke-width="1.5"/>
      <circle cx="53" cy="44" r="28" fill="#fb7185" stroke="#fff" stroke-width="3"/>
      <path d="M53 44 m-18 0 a18 18 0 1 0 36 0 a14 14 0 1 0 -28 0 a9 9 0 1 0 18 0" fill="none" stroke="#fff7ed" stroke-width="5" stroke-linecap="round"/>
      <!-- Candy Cane -->
      <path d="M84 120 L84 46 A12 12 0 0 1 104 46" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>
      <path d="M84 120 L84 46 A12 12 0 0 1 104 46" fill="none" stroke="#ef4444" stroke-width="8" stroke-linecap="round" stroke-dasharray="9 9"/>
      <!-- Gumdrops -->
      <path d="M10 124 Q20 94 34 124 Z" fill="#a855f7" stroke="#f3e8ff" stroke-width="2"/>
      <path d="M62 124 Q72 100 84 124 Z" fill="#22c55e" stroke="#dcfce7" stroke-width="2"/>
    </svg>`;
  }

  function buildFriendlyBunnySvg() {
    return `<svg viewBox="0 0 100 120" width="100%" height="100%" aria-hidden="true">
      <ellipse cx="50" cy="112" rx="30" ry="7" fill="rgba(15,23,42,0.32)"/>
      <!-- Ears -->
      <ellipse cx="36" cy="24" rx="9" ry="22" transform="rotate(-10 36 24)" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
      <ellipse cx="36" cy="25" rx="4.5" ry="14" transform="rotate(-10 36 25)" fill="#fbcfe8"/>
      <ellipse cx="62" cy="24" rx="9" ry="22" transform="rotate(10 62 24)" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
      <ellipse cx="62" cy="25" rx="4.5" ry="14" transform="rotate(10 62 25)" fill="#fbcfe8"/>
      <!-- Head & Body -->
      <ellipse cx="48" cy="86" rx="22" ry="24" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
      <circle cx="49" cy="52" r="22" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
      <!-- Eyes & Nose -->
      <circle cx="41" cy="50" r="4.5" fill="#0284c7"/><circle cx="42" cy="49" r="1.6" fill="#ffffff"/>
      <circle cx="57" cy="50" r="4.5" fill="#0284c7"/><circle cx="58" cy="49" r="1.6" fill="#ffffff"/>
      <ellipse cx="49" cy="57" rx="3.2" ry="2.2" fill="#f43f5e"/>
      <path d="M44 62 Q49 66 54 62" fill="none" stroke="#9f1239" stroke-width="2" stroke-linecap="round"/>
      <!-- Red Bowtie -->
      <polygon points="36,70 49,75 36,80" fill="#ef4444" stroke="#991b1b" stroke-width="1.2"/>
      <polygon points="62,70 49,75 62,80" fill="#ef4444" stroke="#991b1b" stroke-width="1.2"/>
      <circle cx="49" cy="75" r="3.5" fill="#f87171"/>
      <!-- Rainbow Lollipop -->
      <rect x="76" y="48" width="4.5" height="44" rx="2" fill="#f8fafc" stroke="#94a3b8" stroke-width="1"/>
      <circle cx="78" cy="40" r="14" fill="#fbbf24" stroke="#ffffff" stroke-width="2"/>
      <circle cx="78" cy="40" r="9" fill="#ec4899"/>
      <circle cx="78" cy="40" r="4.5" fill="#38bdf8"/>
    </svg>`;
  }

  function buildFloatingCastleSvg(uid) {
    return `<svg viewBox="0 0 160 175" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id="fiRock_${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6ee7b7"/><stop offset="32%" stop-color="#64748b"/><stop offset="100%" stop-color="#312e81"/></linearGradient>
      </defs>
      <!-- Floating Rock Base -->
      <path d="M22 104 Q80 94 138 104 L106 164 Q80 174 54 164 Z" fill="url(#fiRock_${uid})" stroke="#1e1b4b" stroke-width="2"/>
      <path d="M20 104 Q80 88 140 104 Q112 114 80 112 Q46 114 20 104 Z" fill="#10b981"/>
      <!-- Water Stream Falling From Island -->
      <path class="apache-waterfall-streak" d="M74 108 L72 168 M86 108 L88 168" stroke="#7dd3fc" stroke-width="4" stroke-dasharray="10 8" stroke-linecap="round"/>
      <!-- Castle Spires -->
      <rect x="44" y="54" width="72" height="48" rx="6" fill="#e0f2fe" stroke="#6366f1" stroke-width="2"/>
      <rect x="64" y="34" width="32" height="68" rx="5" fill="#f5d0fe" stroke="#7c3aed" stroke-width="2"/>
      <path d="M36 56 L54 24 L72 56 Z" fill="#a855f7" stroke="#fef08a" stroke-width="1.5"/>
      <path d="M88 56 L106 24 L124 56 Z" fill="#a855f7" stroke="#fef08a" stroke-width="1.5"/>
      <path d="M58 36 L80 6 L102 36 Z" fill="#ec4899" stroke="#fef08a" stroke-width="2"/>
      <circle cx="80" cy="58" r="7" fill="#38bdf8" stroke="#fde047" stroke-width="2"/>
    </svg>`;
  }

  function buildWaterfallCliffSvg(uid) {
    return `<svg viewBox="0 0 160 155" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id="wfWater_${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#bae6fd"/><stop offset="55%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0284c7"/></linearGradient>
      </defs>
      <path d="M14 132 L26 28 Q80 12 134 28 L146 132 Z" fill="#1e3a5f" stroke="#0f172a" stroke-width="2"/>
      <path d="M18 32 Q50 18 80 26 Q112 18 142 32 L136 46 Q80 38 24 46 Z" fill="#22c55e"/>
      <path d="M54 32 L42 132 L118 132 L106 32 Z" fill="url(#wfWater_${uid})"/>
      <path class="apache-waterfall-streak" d="M64 38 L58 124 M80 36 L80 126 M96 38 L102 124" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="14 10" opacity="0.88"/>
      <ellipse cx="80" cy="136" rx="64" ry="13" fill="#0ea5e9" stroke="#bae6fd" stroke-width="2"/>
      <ellipse cx="80" cy="134" rx="44" ry="7" fill="#e0f2fe" opacity="0.72"/>
      <!-- Glowing Mushrooms & Canopy Trees -->
      <circle cx="28" cy="112" r="14" fill="#a855f7" stroke="#f5d0fe" stroke-width="2"/>
      <circle cx="24" cy="108" r="3" fill="#fef08a"/>
      <circle cx="134" cy="108" r="16" fill="#06b6d4" stroke="#cffafe" stroke-width="2"/>
      <circle cx="138" cy="104" r="3" fill="#ffffff"/>
    </svg>`;
  }

  function buildWoodlandFawnSvg() {
    return `<svg viewBox="0 0 110 125" width="100%" height="100%" aria-hidden="true">
      <ellipse cx="56" cy="115" rx="30" ry="7" fill="rgba(15,23,42,0.32)"/>
      <!-- Legs -->
      <rect x="40" y="78" width="7" height="34" rx="3" fill="#b45309"/>
      <rect x="64" y="78" width="7" height="34" rx="3" fill="#b45309"/>
      <!-- Body -->
      <ellipse cx="56" cy="74" rx="22" ry="16" fill="#d97706" stroke="#78350f" stroke-width="2"/>
      <circle cx="50" cy="70" r="3" fill="#fef3c7"/><circle cx="62" cy="74" r="3.5" fill="#fef3c7"/><circle cx="56" cy="80" r="2.5" fill="#fef3c7"/>
      <!-- Neck & Head -->
      <rect x="42" y="42" width="14" height="32" rx="7" fill="#d97706"/>
      <ellipse cx="48" cy="38" rx="18" ry="15" fill="#f59e0b" stroke="#78350f" stroke-width="2"/>
      <ellipse cx="32" cy="28" rx="8" ry="4.5" transform="rotate(-24 32 28)" fill="#f59e0b" stroke="#78350f" stroke-width="1.5"/>
      <ellipse cx="64" cy="28" rx="8" ry="4.5" transform="rotate(24 64 28)" fill="#f59e0b" stroke="#78350f" stroke-width="1.5"/>
      <!-- Little Antlers -->
      <path d="M40 24 L36 10 M38 16 L43 13 M56 24 L60 10 M58 16 L53 13" stroke="#78350f" stroke-width="2.5" stroke-linecap="round"/>
      <!-- Eyes & Nose -->
      <circle cx="42" cy="36" r="3.5" fill="#1e1b4b"/><circle cx="43" cy="35" r="1.2" fill="#ffffff"/>
      <circle cx="55" cy="36" r="3.5" fill="#1e1b4b"/><circle cx="56" cy="35" r="1.2" fill="#ffffff"/>
      <ellipse cx="48" cy="44" rx="3.5" ry="2.4" fill="#451a03"/>
    </svg>`;
  }

  function buildGlowingMushroomsSvg() {
    return `<svg viewBox="0 0 110 110" width="100%" height="100%" aria-hidden="true">
      <ellipse cx="55" cy="96" rx="42" ry="9" fill="#14532d" opacity="0.55"/>
      <!-- Big Teal Mushroom -->
      <rect x="44" y="48" width="16" height="44" rx="7" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
      <path d="M18 54 Q52 10 86 54 Z" fill="#06b6d4" stroke="#cffafe" stroke-width="2"/>
      <circle cx="40" cy="38" r="5" fill="#fef08a"/><circle cx="62" cy="40" r="4" fill="#ffffff"/>
      <!-- Small Magenta Mushroom -->
      <rect x="74" y="68" width="10" height="24" rx="4" fill="#fde68a"/>
      <path d="M58 72 Q79 48 100 72 Z" fill="#ec4899" stroke="#fbcfe8" stroke-width="2"/>
      <circle cx="78" cy="62" r="3" fill="#ffffff"/>
      <!-- Lush Leaves -->
      <ellipse cx="26" cy="86" rx="14" ry="8" fill="#22c55e" stroke="#15803d" stroke-width="1.5"/>
      <circle cx="24" cy="82" r="4" fill="#fde047"/>
    </svg>`;
  }

  function buildCandyTreesSvg(uid) {
    return `<svg viewBox="0 0 130 120" width="100%" height="100%" aria-hidden="true">
      <ellipse cx="64" cy="108" rx="52" ry="10" fill="rgba(190, 24, 93, 0.25)"/>
      <!-- Swirl Cotton Candy Tree -->
      <rect x="34" y="56" width="10" height="48" rx="5" fill="#fff1f2" stroke="#f43f5e" stroke-width="1.8"/>
      <circle cx="39" cy="44" r="24" fill="#f472b6" stroke="#ffffff" stroke-width="2.5"/>
      <circle cx="28" cy="36" r="10" fill="#fbcfe8" opacity="0.65"/>
      <circle cx="48" cy="34" r="4" fill="#fde047"/>
      <circle cx="33" cy="52" r="3.5" fill="#38bdf8"/>
      <!-- Cupcake Bush & Peppermint Shrub -->
      <rect x="82" y="68" width="9" height="36" rx="4" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
      <path d="M62 72 Q86 30 112 72 Z" fill="#34d399" stroke="#ffffff" stroke-width="2.2"/>
      <circle cx="86" cy="46" r="6" fill="#ef4444" stroke="#ffffff" stroke-width="1.5"/>
      <ellipse cx="64" cy="100" rx="20" ry="12" fill="#fb7185" stroke="#fff1f2" stroke-width="2"/>
      <circle cx="64" cy="90" r="4" fill="#fef08a"/>
    </svg>`;
  }

  function buildForestCanopySvg(uid) {
    return `<svg viewBox="0 0 130 125" width="100%" height="100%" aria-hidden="true">
      <ellipse cx="65" cy="112" rx="50" ry="10" fill="rgba(6, 78, 59, 0.36)"/>
      <!-- Enchanted Pine Tree -->
      <rect x="40" y="76" width="11" height="34" rx="4" fill="#78350f"/>
      <polygon points="45,16 14,56 76,56" fill="#10b981" stroke="#a7f3d0" stroke-width="2"/>
      <polygon points="45,38 10,82 80,82" fill="#059669" stroke="#6ee7b7" stroke-width="2"/>
      <!-- Glowing Blossom Tree -->
      <rect x="86" y="70" width="10" height="38" rx="4" fill="#92400e"/>
      <circle cx="91" cy="54" r="24" fill="#2dd4bf" stroke="#ccfbf1" stroke-width="2"/>
      <circle cx="84" cy="46" r="4" fill="#fef08a"/><circle cx="100" cy="52" r="3.5" fill="#f472b6"/><circle cx="91" cy="64" r="3.5" fill="#ffffff"/>
    </svg>`;
  }

  function buildHillsLayerSvg(worldIndex, width, height, theme) {
    const isForest = theme.primaryBiome === "enchanted_forest";
    const c1 = isForest ? "rgba(16, 185, 129, 0.24)" : "rgba(251, 146, 60, 0.24)";
    const c2 = isForest ? "rgba(56, 189, 248, 0.16)" : "rgba(244, 114, 182, 0.22)";
    const c3 = worldIndex <= 2 ? "rgba(52, 211, 153, 0.22)" : c1;
    let ribbons = "";
    const bands = 6;
    for (let i = 0; i < bands; i++) {
      const y = Math.round((height / bands) * (i + 0.55));
      const fill = i % 2 === 0 ? c1 : (i < 2 && worldIndex <= 2 ? c3 : c2);
      const waveA = i % 2 === 0 ? 55 : -55;
      ribbons += `<path d="M 0 ${y} Q ${(width * 0.28).toFixed(0)} ${y - waveA} ${(width * 0.55).toFixed(0)} ${y + 12} T ${width} ${y - 14} L ${width} ${y + 180} L 0 ${y + 180} Z" fill="${fill}" />`;
    }
    return `<svg viewBox="0 0 ${width} ${height}" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">${ribbons}</svg>`;
  }

  function buildBridgeHtml(yPx) {
    return `
      <div class="apache-stream-band" style="top:${yPx - 28}px;" aria-hidden="true">
        <div class="apache-bridge-plank"></div>
      </div>
    `;
  }

  function buildWoodenSignHtml(titleAr, subAr, yPx, side = "left", isForest = false) {
    const posStyle = side === "right" ? "right: 12px;" : "left: 12px;";
    const cherryBadge = isForest ? "🌿✨" : "🍒🍬";
    return `
      <div class="apache-biome-sign ${side === "right" ? "is-right" : "is-left"} ${isForest ? "is-forest" : "is-candy"}" style="top:${yPx}px;${posStyle}" aria-hidden="true">
        <span class="sign-top-ornament">${cherryBadge}</span>
        <div class="sign-board-inner" dir="rtl">
          <div class="sign-title">${titleAr}</div>
          ${subAr ? `<div class="sign-sub">${subAr}</div>` : ""}
        </div>
      </div>
    `;
  }

  function pickOpenSideForY(layout, yPx, width, fallback = "left") {
    if (!layout || !layout.nodes || !layout.nodes.length) return fallback;
    let nearest = layout.nodes[0];
    let bestDist = Infinity;
    for (let i = 0; i < layout.nodes.length; i++) {
      const d = Math.abs(layout.nodes[i].y - yPx);
      if (d < bestDist) {
        bestDist = d;
        nearest = layout.nodes[i];
      }
    }
    return nearest.x > width * 0.52 ? "left" : "right";
  }

  function buildSidePropHtml(className, svgMarkup, yPx, side, rightDockClear = true) {
    const horiz = side === "right"
      ? `right:${rightDockClear ? "58px" : "8px"};`
      : "left:6px;";
    return `<div class="apache-prop ${className}" style="top:${Math.round(yPx)}px;${horiz}">${svgMarkup}</div>`;
  }

  /* =========================================================================
   * 5. APACHE LEVEL NODE DOM COMPONENT (Real Interactive <button>)
   * ========================================================================= */
  function createApacheLevelNode(nodeData, state, onSelect) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.stage = String(nodeData.globalLevel);
    btn.dataset.stateKind = state.kind;
    btn.dataset.biome = nodeData.biome;
    btn.className = `apache-level-node is-${state.kind}${nodeData.isMilestone ? " is-milestone" : ""}`;
    btn.style.left = `${nodeData.x}px`;
    btn.style.top = `${nodeData.y}px`;

    if (state.isCurrent) {
      btn.setAttribute("aria-label", `المرحلة الحالية ${nodeData.globalLevel} — اضغط للبدء`);
    } else if (state.completed) {
      btn.setAttribute("aria-label", `المرحلة ${nodeData.globalLevel} مكتملة بـ ${state.stars} نجوم`);
    } else {
      btn.setAttribute("aria-label", `المرحلة ${nodeData.globalLevel} مقفلة`);
    }

    let extraHtml = "";
    if (state.isCurrent) {
      extraHtml += `
        <span class="apache-current-aura" aria-hidden="true"></span>
        <span class="apache-current-crown" aria-hidden="true">👑</span>
      `;
    }

    if (state.kind === "locked") {
      extraHtml += `<span class="apache-lock-badge" aria-hidden="true">🔒</span>`;
    }

    if (state.completed && state.stars > 0) {
      let starsHtml = `<div class="apache-node-stars" aria-hidden="true">`;
      for (let s = 1; s <= 3; s++) {
        const earned = s <= state.stars;
        starsHtml += `<span class="apache-star ${earned ? "is-lit" : "is-empty"}">${earned ? "★" : "☆"}</span>`;
      }
      starsHtml += `</div>`;
      extraHtml += starsHtml;
    }

    btn.innerHTML = `
      ${extraHtml}
      <span class="apache-orb-disc">
        <span class="apache-orb-gloss" aria-hidden="true"></span>
        <span class="apache-orb-num" dir="ltr">${nodeData.globalLevel}</span>
      </span>
    `;

    btn.onclick = () => {
      if (!state.unlocked) {
        btn.classList.remove("is-locked-shake");
        void btn.offsetWidth;
        btn.classList.add("is-locked-shake");
      }
      onSelect(nodeData, state);
    };
    return btn;
  }

  /* =========================================================================
   * 6. VIRTUALIZED APACHE WORLD CHUNK MOUNTING
   * ========================================================================= */
  function mountApacheWorldChunk(worldIndex, width, playerData, options, onSelectNode) {
    const theme = getBiomeThemeForWorld(worldIndex);
    const layout = computeApacheChunkLayout(worldIndex, {
      containerWidth: width,
      rowSpacing: options.rowSpacing || 88,
      topPad: options.topPad || 92,
      bottomPad: options.bottomPad || 92,
      maxAvailableLevel: options.maxAvailableLevel,
    });

    const sec = document.createElement("section");
    sec.className = `apache-world-chunk biome-${theme.primaryBiome}`;
    sec.dataset.worldIndex = String(worldIndex);
    sec.style.height = `${layout.height}px`;
    sec.style.background = theme.gradient;

    // Layer 1: Rolling layered terrain hills & upper/lower biome mist glow
    const hills = document.createElement("div");
    hills.className = "apache-hills-layer";
    hills.innerHTML = `
      ${buildHillsLayerSvg(worldIndex, layout.width, layout.height, theme)}
      <div class="apache-zone-tint is-upper ${worldIndex <= 2 ? "is-forest" : (theme.primaryBiome === "enchanted_forest" ? "is-forest" : "is-candy")}"></div>
      <div class="apache-zone-tint is-lower ${worldIndex <= 2 ? "is-candy" : (theme.primaryBiome === "candy_kingdom" ? "is-candy" : "is-forest")}"></div>
    `;
    sec.appendChild(hills);

    // Layer 2: Dense Original 2.5D Scenery Props placed safely in open side pockets away from path nodes
    const propsLayer = document.createElement("div");
    propsLayer.className = "apache-scenery-layer";
    const h = layout.height;
    const isBlendedOpening = worldIndex < 3;
    const isFullCandy = worldIndex === 3 || (worldIndex > 4 && (worldIndex - 3) % 2 === 0);
    const isFullForest = worldIndex === 4 || (worldIndex > 4 && (worldIndex - 3) % 2 === 1);

    let propsHtml = "";
    // Bridges over sparkling streams
    if (!isFullForest) propsHtml += buildBridgeHtml(Math.round(h * 0.72));
    propsHtml += buildBridgeHtml(Math.round(h * 0.34));

    const placeSmart = (className, svgMarkup, yFrac, preferredSide = null) => {
      const yPx = Math.round(h * yFrac);
      const side = preferredSide || pickOpenSideForY(layout, yPx, width, "left");
      return buildSidePropHtml(className, svgMarkup, yPx, side, true);
    };

    if (isBlendedOpening) {
      // Rich Candy Kingdom props spanning lower stages (1..25) including Stage 1 valley
      propsHtml += placeSmart("prop-trees", buildCandyTreesSvg(`ct1_${worldIndex}`), 0.925, "left");
      propsHtml += placeSmart("prop-bunny", buildFriendlyBunnySvg(), 0.895, "right");
      propsHtml += placeSmart("prop-lollipop", buildLollipopClusterSvg(`l1_${worldIndex}`), 0.84, "left");
      propsHtml += placeSmart("prop-waterfall", buildChocolateWaterfallSvg(`cw_${worldIndex}`), 0.765);
      propsHtml += placeSmart("prop-trees", buildCandyTreesSvg(`ct2_${worldIndex}`), 0.675);
      propsHtml += placeSmart("prop-castle", buildCandyCastleSvg(`c_${worldIndex}`), 0.585);
      // Rich Enchanted Forest props spanning upper stages (26..50)
      propsHtml += placeSmart("prop-mushrooms", buildGlowingMushroomsSvg(), 0.44);
      propsHtml += placeSmart("prop-trees", buildForestCanopySvg(`fc1_${worldIndex}`), 0.375);
      propsHtml += placeSmart("prop-fawn", buildWoodlandFawnSvg(), 0.27);
      propsHtml += placeSmart("prop-forest-waterfall", buildWaterfallCliffSvg(`wf_${worldIndex}`), 0.175);
      propsHtml += placeSmart("prop-trees", buildForestCanopySvg(`fc2_${worldIndex}`), 0.105);
      propsHtml += placeSmart("prop-floating-island", buildFloatingCastleSvg(`fi_${worldIndex}`), 0.035);
    } else if (isFullCandy) {
      // World 4 (151-200) & cyclic Candy worlds: rich candy vignettes from top to bottom
      propsHtml += placeSmart("prop-trees", buildCandyTreesSvg(`ct0_${worldIndex}`), 0.915);
      propsHtml += placeSmart("prop-bunny", buildFriendlyBunnySvg(), 0.845);
      propsHtml += placeSmart("prop-waterfall", buildChocolateWaterfallSvg(`cw1_${worldIndex}`), 0.765);
      propsHtml += placeSmart("prop-lollipop", buildLollipopClusterSvg(`l1_${worldIndex}`), 0.66);
      propsHtml += placeSmart("prop-castle", buildCandyCastleSvg(`c1_${worldIndex}`), 0.56);
      propsHtml += placeSmart("prop-trees", buildCandyTreesSvg(`ct2_${worldIndex}`), 0.43);
      propsHtml += placeSmart("prop-waterfall", buildChocolateWaterfallSvg(`cw2_${worldIndex}`), 0.305);
      propsHtml += placeSmart("prop-bunny", buildFriendlyBunnySvg(), 0.215);
      propsHtml += placeSmart("prop-lollipop", buildLollipopClusterSvg(`l2_${worldIndex}`), 0.145);
      propsHtml += placeSmart("prop-castle", buildCandyCastleSvg(`c2_${worldIndex}`), 0.055);
    } else if (isFullForest) {
      // World 5 (201-250) & cyclic Forest worlds: enchanted forest vignettes from top to bottom
      propsHtml += placeSmart("prop-mushrooms", buildGlowingMushroomsSvg(), 0.915);
      propsHtml += placeSmart("prop-trees", buildForestCanopySvg(`fc0_${worldIndex}`), 0.835);
      propsHtml += placeSmart("prop-fawn", buildWoodlandFawnSvg(), 0.745);
      propsHtml += placeSmart("prop-forest-waterfall", buildWaterfallCliffSvg(`wf1_${worldIndex}`), 0.635);
      propsHtml += placeSmart("prop-floating-island", buildFloatingCastleSvg(`fi1_${worldIndex}`), 0.515);
      propsHtml += placeSmart("prop-trees", buildForestCanopySvg(`fc1_${worldIndex}`), 0.405);
      propsHtml += placeSmart("prop-mushrooms", buildGlowingMushroomsSvg(), 0.30);
      propsHtml += placeSmart("prop-fawn", buildWoodlandFawnSvg(), 0.215);
      propsHtml += placeSmart("prop-forest-waterfall", buildWaterfallCliffSvg(`wf2_${worldIndex}`), 0.125);
      propsHtml += placeSmart("prop-floating-island", buildFloatingCastleSvg(`fi2_${worldIndex}`), 0.04);
    }

    // Wooden Biome Transition Landmarks (placed clearly on open margin)
    if (isBlendedOpening) {
      propsHtml += buildWoodenSignHtml(theme.signAr, `${theme.firstLevel} – ${theme.firstLevel + 24}`, Math.round(h * 0.53), pickOpenSideForY(layout, Math.round(h * 0.53), width, "left"), false);
      propsHtml += buildWoodenSignHtml("الغابة السحرية", `${theme.firstLevel + 25} – ${theme.lastLevel}`, Math.round(h * 0.22), pickOpenSideForY(layout, Math.round(h * 0.22), width, "right"), true);
    } else {
      const signY = Math.round(h * 0.48);
      propsHtml += buildWoodenSignHtml(
        theme.signAr,
        theme.subSignAr,
        signY,
        pickOpenSideForY(layout, signY, width, worldIndex % 2 === 0 ? "right" : "left"),
        theme.primaryBiome === "enchanted_forest"
      );
    }

    // Ambient floating fireflies / sugar sparkles (GPU CSS transforms only)
    for (let p = 0; p < 16; p++) {
      const px = (8 + ((p * 29 + worldIndex * 13) % 80)).toFixed(1);
      const py = (5 + ((p * 19 + worldIndex * 17) % 90)).toFixed(1);
      const sz = 5 + (p % 3) * 2;
      propsHtml += `<span class="apache-ambient-spark" style="left:${px}%;top:${py}%;width:${sz}px;height:${sz}px;animation-delay:${-(p * 0.4)}s;"></span>`;
    }
    propsLayer.innerHTML = propsHtml;
    sec.appendChild(propsLayer);

    // Layer 3: Continuous Winding Cobblestone & Candy-Cane Border Road SVG
    const pathD = buildRoadSvgPathD(layout);
    const svgNS = "http://www.w3.org/2000/svg";
    const roadSvg = document.createElementNS(svgNS, "svg");
    roadSvg.setAttribute("class", "apache-road-svg");
    roadSvg.setAttribute("viewBox", `0 0 ${layout.width} ${layout.height}`);
    roadSvg.setAttribute("preserveAspectRatio", "none");

    const mkPath = (stroke, widthPx, dash = null) => {
      const p = document.createElementNS(svgNS, "path");
      p.setAttribute("d", pathD);
      p.setAttribute("fill", "none");
      p.setAttribute("stroke", stroke);
      p.setAttribute("stroke-width", String(widthPx));
      p.setAttribute("stroke-linecap", "round");
      p.setAttribute("stroke-linejoin", "round");
      if (dash) p.setAttribute("stroke-dasharray", dash);
      return p;
    };
    roadSvg.appendChild(mkPath(theme.roadShadow, 50));
    roadSvg.appendChild(mkPath(theme.roadBorder, 42));
    roadSvg.appendChild(mkPath("#ffffff", 42, "10 12"));
    roadSvg.appendChild(mkPath(theme.roadFill, 32));
    roadSvg.appendChild(mkPath(theme.roadDash, 4, "10 14"));
    sec.appendChild(roadSvg);

    // Layer 4: Real Interactive Circular Level Nodes
    const coordsByStage = new Map();
    for (const nd of layout.nodes) {
      const st = getLevelNodeState(nd.globalLevel, playerData, options);
      const nodeEl = createApacheLevelNode(nd, st, onSelectNode);
      sec.appendChild(nodeEl);
      coordsByStage.set(nd.globalLevel, { x: nd.x, y: nd.y });
    }

    // Optional finite catalog endpoint marker if maxAvailableLevel falls in this chunk
    if (Number.isFinite(options.maxAvailableLevel) && options.maxAvailableLevel >= layout.firstLevel && options.maxAvailableLevel <= layout.lastLevel) {
      const capBanner = document.createElement("div");
      capBanner.className = "apache-endpoint-gate";
      capBanner.dir = "rtl";
      capBanner.innerHTML = `<span>✨ وصلت إلى نهاية المراحل المتاحة حالياً — المزيد من العوالم قريباً!</span>`;
      sec.appendChild(capBanner);
    }

    return {
      worldIndex,
      theme,
      layout,
      el: sec,
      coordsByStage,
      dispose() {
        if (sec.parentNode) sec.parentNode.removeChild(sec);
      },
    };
  }

  return {
    LEVELS_PER_CHUNK,
    APACHE_WORLD_THEMES,
    getBiomeThemeForWorld,
    getBiomeForLevel,
    resolveCatalogCapabilities,
    getLevelNodeState,
    canLaunchLevel,
    computeApachePathX,
    computeApacheChunkLayout,
    buildRoadSvgPathD,
    computeCameraScrollTop,
    mountApacheWorldChunk,
  };
});
