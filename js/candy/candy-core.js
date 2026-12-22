/* Candy Magic Royale — Pure Royal Candy Kingdom Core Engine
 * Deterministic, framework-free game rules, 1,200-level realm loader,
 * Match-3 grid solver, economy, 5-minute heart regen, shop & profile state.
 * Works in both Browser (window.CandyKingdomCore) and Node.js (module.exports).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.CandyKingdomCore = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const BOARD_SIZE = 8;
  const MAX_LEVELS = 1200;
  const MAX_HEARTS = 5;
  const HEART_REGEN_SECONDS = 300; // 05:00 exact countdown

  const CANDY_TYPES = [
    { id: "red", nameEn: "Red Strawberry", nameAr: "فراولة حمراء", img: "/01_candies/candy_red_strawberry.png", color: "#EF4444" },
    { id: "orange", nameEn: "Orange Gummy Bear", nameAr: "دب برتقالي", img: "/01_candies/candy_orange_gummy_bear.png", color: "#F97316" },
    { id: "yellow", nameEn: "Yellow Gummy Bear", nameAr: "دب أصفر", img: "/01_candies/candy_yellow_gummy_bear.png", color: "#EAB308" },
    { id: "green", nameEn: "Green Jelly", nameAr: "جيلي أخضر", img: "/01_candies/candy_green_jelly.png", color: "#22C55E" },
    { id: "blue", nameEn: "Blue Drop", nameAr: "قطرة زرقاء", img: "/01_candies/candy_blue_drop.png", color: "#3B82F6" },
    { id: "purple", nameEn: "Purple Striped", nameAr: "حلوى بنفسجية", img: "/01_candies/candy_purple_striped.png", color: "#A855F7" },
  ];

  const SPECIAL_ASSETS = {
    rainbow: "/02_boosters_and_obstacles/special_rainbow_lollipop.png",
    rainbowSwirl: "/01_candies/special_rainbow_swirl.png",
  };

  const BOOSTER_ASSETS = {
    hammer: "/02_boosters_and_obstacles/booster_candy_hammer.png",
    magic_wand: "/02_boosters_and_obstacles/booster_magic_wand.png",
    swap_glove: "/02_boosters_and_obstacles/booster_swap_glove.png",
    rainbow_lollipop: "/02_boosters_and_obstacles/special_rainbow_lollipop.png",
  };

  const OBSTACLE_TYPES = {
    chocolate: {
      id: "chocolate",
      nameEn: "Chocolate Bar",
      nameAr: "لوح شوكولاتة",
      img: "/02_boosters_and_obstacles/obs_chocolate_bar.png",
      blocksPiece: true,
    },
    donut: {
      id: "donut",
      nameEn: "Pink Donut Icing",
      nameAr: "دونات وردي",
      img: "/02_boosters_and_obstacles/obs_pink_donut_icing.png",
      blocksPiece: false,
    },
    cage: {
      id: "cage",
      nameEn: "Locked Candy Cage",
      nameAr: "قفص الحلوى",
      img: "/02_boosters_and_obstacles/obs_locked_candy_cage.png",
      blocksPiece: false,
      locksSwap: true,
    },
    caramel: {
      id: "caramel",
      nameEn: "Caramel Swirl Box",
      nameAr: "صندوق الكراميل",
      img: "/02_boosters_and_obstacles/obs_caramel_swirl_box.png",
      blocksPiece: true,
    },
  };

  const RAW_OBSTACLE_MAP = {
    obs_desert_sand_mound: "chocolate",
    obs_hieroglyph_stone_slab: "chocolate",
    obs_frozen_nile_ice: "donut",
    obs_cursed_purple_amulet: "donut",
    obs_crystal_scarab_cage: "cage",
    obs_chained_pharaoh_chest: "cage",
    obs_golden_canopic_jar: "caramel",
    obs_wrapped_mummy_block: "caramel",
    obs_chocolate_bar: "chocolate",
    obs_pink_donut_icing: "donut",
    obs_locked_candy_cage: "cage",
    obs_caramel_swirl_box: "caramel",
    chocolate: "chocolate",
    donut: "donut",
    cage: "cage",
    caramel: "caramel",
  };

  const AVATARS = [
    { id: "prince", nameEn: "Candy Prince", nameAr: "أمير الحلوى", img: "/03_avatars_6/avatar_1_prince.png" },
    { id: "princess", nameEn: "Sugar Princess", nameAr: "أميرة السكر", img: "/03_avatars_6/avatar_2_princess.png" },
    { id: "gingerbread", nameEn: "Ginger Knight", nameAr: "فارس البسكويت", img: "/03_avatars_6/avatar_3_gingerbread.webp" },
    { id: "wizard", nameEn: "Sweet Wizard", nameAr: "ساحر الحلوى", img: "/03_avatars_6/avatar_4_wizard.webp" },
    { id: "licorice", nameEn: "Licorice Rogue", nameAr: "بطل العرقسوس", img: "/03_avatars_6/avatar_5_licorice.webp" },
    { id: "cupcake_fairy", nameEn: "Cupcake Fairy", nameAr: "جنية الكب كيك", img: "/03_avatars_6/avatar_6_cupcake_fairy.webp" },
  ];

  const LEVEL_REALM_FOLDERS = [
    "realm_01_nile_gate",
    "realm_02_lapis_temple",
    "realm_03_obsidian_vault",
    "realm_04_scarab_sanctum",
    "realm_05_sobek_marsh",
    "realm_06_sekhmet_forge",
    "realm_07_horus_sky",
    "realm_08_infinity_cosmos",
    "realm_09_golden_pyramid",
    "realm_10_astral_sanctuary",
    "realm_11_solar_citadel",
    "realm_12_eternal_nebula",
  ];

  const CANDY_REALM_NAMES = [
    { en: "Sugar Wafer Meadow", ar: "مرج الويفر السكري" },
    { en: "Strawberry Frost Hills", ar: "تلال كريمة الفراولة" },
    { en: "Caramel Waffle Valley", ar: "وادي الوافل بالكراميل" },
    { en: "Rainbow Lollipop Gardens", ar: "حدائق المصاصات الملونة" },
    { en: "Gummy Bear Kingdom", ar: "مملكة الدببة الحلوة" },
    { en: "Pink Donut Castle", ar: "قلعة الدونات الوردي" },
    { en: "Chocolate River Bridge", ar: "جسر نهر الشوكولاتة" },
    { en: "Cotton Candy Clouds", ar: "غيوم غزل البنات" },
    { en: "Golden Cupcake Spire", ar: "برج الكب كيك الذهبي" },
    { en: "Royal Macaron Palace", ar: "قصر الماكرون الملكي" },
    { en: "Starlight Jelly Terrace", ar: "شرفة الجيلي المضيء" },
    { en: "Grand Candy Citadel", ar: "قلعة الحلوى العظمى" },
  ];

  const DEFAULT_SHOP_CONFIG = {
    tabs: ["Bundles", "Hearts", "Coins & Gems", "Coins Boosters", "Rare Gem Vault"],
    bundles: [
      {
        id: "bundle_royal_starter",
        nameEn: "Royal Starter Pack",
        nameAr: "باقة البداية الملكية",
        descEn: "500 Coins + 15 Gems + 3 Boosters",
        descAr: "500 عملة + 15 جوهرة + 3 معززات",
        priceUsd: 2.99,
        badgeEn: "BEST VALUE",
        badgeAr: "أفضل قيمة",
        rewards: { coins: 500, gems: 15, hammer: 1, swap_glove: 1, rainbow_lollipop: 1 },
        icon: "/02_boosters_and_obstacles/special_rainbow_lollipop.png",
      },
      {
        id: "bundle_candy_chest",
        nameEn: "Grand Candy Chest",
        nameAr: "صندوق الحلوى الأعظم",
        descEn: "1,500 Coins + 45 Gems + 3h Hearts",
        descAr: "1,500 عملة + 45 جوهرة + 3 ساعات قلوب",
        priceUsd: 6.99,
        badgeEn: "POPULAR",
        badgeAr: "الأكثر طلباً",
        rewards: { coins: 1500, gems: 45, infiniteHours: 3, hammer: 2, magic_wand: 2 },
        icon: "/02_boosters_and_obstacles/booster_magic_wand.png",
      },
    ],
    infiniteHearts: [
      { id: "hearts_3h", durationHours: 3, priceUsd: 1.99, nameEn: "3 Hours Unlimited", nameAr: "3 ساعات قلوب لا نهائية" },
      { id: "hearts_10h", durationHours: 10, priceUsd: 3.99, nameEn: "10 Hours Unlimited", nameAr: "10 ساعات قلوب لا نهائية" },
      { id: "hearts_24h", durationHours: 24, priceUsd: 5.99, nameEn: "1 Day Unlimited", nameAr: "يوم كامل قلوب لا نهائية" },
    ],
    coinsAndGemsPacks: [
      { id: "pack_coins_500", nameEn: "Pouch of Coins", nameAr: "كيس عملات", amountLabelEn: "500 Coins", amountLabelAr: "500 عملة", priceUsd: 0.99, rewards: { coins: 500 } },
      { id: "pack_coins_1500", nameEn: "Royal Coin Bag", nameAr: "حقيبة العملات الملكية", amountLabelEn: "1,500 Coins", amountLabelAr: "1,500 عملة", priceUsd: 2.99, rewards: { coins: 1500 } },
      { id: "pack_gems_40", nameEn: "Sparkling Gems", nameAr: "حزمة جواهر لامعة", amountLabelEn: "40 Rare Gems", amountLabelAr: "40 جوهرة نادرة", priceUsd: 1.99, rewards: { gems: 40 } },
      { id: "pack_gems_120", nameEn: "Royal Gem Vault", nameAr: "خزنة الجواهر الملكية", amountLabelEn: "120 Rare Gems", amountLabelAr: "120 جوهرة نادرة", priceUsd: 4.99, rewards: { gems: 120 } },
    ],
    coinsBoosters: [
      { id: "hammer", nameEn: "Candy Hammer", nameAr: "مطرقة الحلوى", descEn: "Smash any single candy or obstacle", descAr: "تحطيم أي قطعة حلوى أو عائق", costCoins: 150, icon: "/02_boosters_and_obstacles/booster_candy_hammer.png" },
      { id: "swap_glove", nameEn: "Swap Glove", nameAr: "قفاز التبديل", descEn: "Swap any two adjacent candies freely", descAr: "تبديل أي قطعتين متجاورتين بحرية", costCoins: 200, icon: "/02_boosters_and_obstacles/booster_swap_glove.png" },
      { id: "rocket", nameEn: "Candy Rocket", nameAr: "صاروخ الحلوى", descEn: "Start level with a Striped Rocket", descAr: "ابدأ المرحلة بصاروخ مخطط", costCoins: 250, icon: "/01_candies/candy_purple_striped.png" },
    ],
    rareGemVault: [
      { id: "rainbow_lollipop", nameEn: "Rainbow Lollipop", nameAr: "مصاصة قوس قزح", descEn: "Clears every candy of one color", descAr: "تمسح جميع الحلوى من نفس اللون", costGems: 15, icon: "/02_boosters_and_obstacles/special_rainbow_lollipop.png" },
      { id: "magic_wand", nameEn: "Magic Wand", nameAr: "العصا السحرية", descEn: "Blasts a full row & column cross", descAr: "تفجر صفاً وعموداً بالكامل", costGems: 20, icon: "/02_boosters_and_obstacles/booster_magic_wand.png" },
      { id: "vip_crown_avatar", nameEn: "VIP Crown", nameAr: "تاج كبار الشخصيات", descEn: "Golden VIP Crown on your Map Pin", descAr: "تاج ذهبي مميز على صورتك بالخريطة", costGems: 50, icon: "/02_boosters_and_obstacles/vip_crown.png", unique: true },
      { id: "revive_5_moves", nameEn: "+5 Moves Pass", nameAr: "بطاقة +5 حركات", descEn: "Instant +5 Moves continue token", descAr: "بطاقة استمرار فورية +5 حركات", costGems: 15, icon: "/01_candies/candy_red_strawberry.png" },
      { id: "extra_spin", nameEn: "Extra Lucky Spin", nameAr: "دورة حظ إضافية", descEn: "Bonus spin on Daily Lucky Wheel", descAr: "دورة إضافية في عجلة الحظ اليومية", costGems: 10, icon: "/01_candies/special_rainbow_swirl.png" },
    ],
    rewardedAds: [
      { id: "ad_coins", nameEn: "+100 Coins", nameAr: "+100 عملة", rewardCoins: 100 },
      { id: "ad_heart", nameEn: "+1 Heart", nameAr: "+1 قلب", rewardHearts: 1 },
      { id: "ad_booster", nameEn: "Free Booster", nameAr: "معزز مجاني", rewardRandomBooster: 1 },
      { id: "ad_moves", nameEn: "+5 Moves", nameAr: "+5 حركات", rewardMoves: 5 },
    ],
  };

  const LUCKY_WHEEL_SLICES = [
    { id: "coins_120", labelEn: "+120 Coins", labelAr: "+120 عملة", color: "#FACC15", reward: { coins: 120 } },
    { id: "hammer_1", labelEn: "1 Hammer", labelAr: "1 مطرقة", color: "#FB7185", reward: { hammer: 1 } },
    { id: "gems_5", labelEn: "+5 Gems", labelAr: "+5 جواهر", color: "#C084FC", reward: { gems: 5 } },
    { id: "coins_200", labelEn: "+200 Coins", labelAr: "+200 عملة", color: "#38BDF8", reward: { coins: 200 } },
    { id: "wand_1", labelEn: "1 Wand", labelAr: "1 عصا", color: "#4ADE80", reward: { magic_wand: 1 } },
    { id: "heart_1", labelEn: "+1 Heart", labelAr: "+1 قلب", color: "#F43F5E", reward: { hearts: 1 } },
    { id: "lollipop_1", labelEn: "1 Lollipop", labelAr: "1 مصاصة", color: "#FB923C", reward: { rainbow_lollipop: 1 } },
    { id: "gems_10", labelEn: "+10 Gems", labelAr: "+10 جواهر", color: "#A855F7", reward: { gems: 10 } },
  ];

  function clampLevel(level) {
    const n = Math.floor(Number(level) || 1);
    return Math.max(1, Math.min(MAX_LEVELS, n));
  }

  function getLevelFilePath(level) {
    const lvl = clampLevel(level);
    const realmIdx = Math.floor((lvl - 1) / 100);
    const folder = LEVEL_REALM_FOLDERS[realmIdx] || LEVEL_REALM_FOLDERS[0];
    const padded = String(lvl).padStart(4, "0");
    return `/07_levels/${folder}/level_${padded}.json`;
  }

  function getRealmInfo(level) {
    const lvl = clampLevel(level);
    const realmIdx = Math.floor((lvl - 1) / 100);
    const names = CANDY_REALM_NAMES[realmIdx] || CANDY_REALM_NAMES[0];
    return {
      realmIndex: realmIdx + 1,
      folder: LEVEL_REALM_FOLDERS[realmIdx] || LEVEL_REALM_FOLDERS[0],
      nameEn: names.en,
      nameAr: names.ar,
      stageInRealm: ((lvl - 1) % 100) + 1,
    };
  }

  function mapObstacleType(rawType) {
    return RAW_OBSTACLE_MAP[rawType] || "chocolate";
  }

  function normalizeLevelData(raw, fallbackLevel) {
    const level = clampLevel(raw?.level || fallbackLevel || 1);
    const colors = Math.max(4, Math.min(6, Number(raw?.colors) || (level <= 5 ? 4 : level <= 15 ? 5 : 6)));
    const moves = Math.max(12, Math.min(40, Number(raw?.moves) || 24));
    const obstacles = [];
    const seenCoords = new Set();

    for (const o of Array.isArray(raw?.obstacles) ? raw.obstacles : []) {
      const row = Math.max(0, Math.min(BOARD_SIZE - 1, Number(o.row) || 0));
      const col = Math.max(0, Math.min(BOARD_SIZE - 1, Number(o.col) || 0));
      const key = `${row},${col}`;
      if (seenCoords.has(key)) continue;
      seenCoords.add(key);
      obstacles.push({
        row,
        col,
        type: mapObstacleType(o.type),
        hp: Math.max(1, Math.min(3, Number(o.hp) || 1)),
      });
    }

    // Build clear Candy Kingdom targets: obstacles from JSON + strawberry collection on early/standard levels
    const obsCounts = {};
    for (const o of obstacles) {
      obsCounts[o.type] = (obsCounts[o.type] || 0) + 1;
    }

    const targets = [];
    if (level === 1) {
      // Stage 1 friendly intro matching ref_board & tutorial: collect Red Strawberries + break Chocolate Bars
      targets.push({ kind: "candy", id: "red", required: 6, current: 0 });
    } else if (level % 2 === 0 || Object.keys(obsCounts).length <= 1) {
      const candyTarget = CANDY_TYPES[(level - 1) % colors];
      targets.push({
        kind: "candy",
        id: candyTarget.id,
        required: Math.min(28, 10 + Math.floor(level % 12)),
        current: 0,
      });
    }

    for (const [obsId, count] of Object.entries(obsCounts)) {
      if (targets.length < 3) {
        targets.push({ kind: "obstacle", id: obsId, required: count, current: 0 });
      }
    }

    if (targets.length === 0) {
      targets.push({ kind: "candy", id: "red", required: 12, current: 0 });
    }

    const rewards = {
      coins: Math.max(100, Number(raw?.rewards?.coins) || 120 + (level % 10) * 15),
      rareGems: Math.max(level % 5 === 0 ? 5 : 2, Number(raw?.rewards?.rareGems) || 0),
    };

    const starThresholds = [
      Math.max(800, level * 150 + 700),
      Math.max(1800, level * 260 + 1600),
      Math.max(3000, level * 380 + 2800),
    ];

    return {
      level,
      realm: getRealmInfo(level),
      colors,
      moves,
      obstacles,
      targets,
      rewards,
      starThresholds,
    };
  }

  function createDefaultPlayerState(nowMs = Date.now()) {
    return {
      name: "SweetRoyalty",
      avatarId: "prince",
      accountType: "guest",
      vipCrown: false,
      lang: "en",
      muted: false,
      tutorialDone: false,
      highestUnlocked: 1,
      currentLevel: 1,
      starsByLevel: {},
      coins: 500,
      gems: 30,
      hearts: MAX_HEARTS,
      lastHeartRegenAt: nowMs,
      infiniteHeartsUntil: 0,
      boosters: {
        hammer: 3,
        magic_wand: 2,
        swap_glove: 3,
        rocket: 2,
        bomb: 2,
        rainbow_lollipop: 2,
      },
      reviveTokens: 0,
      extraSpins: 1,
      lastDailySpinDate: "",
      treasureKeys: 0,
      treasureChestsOpened: 0,
      totalScore: 0,
      starCupPoints: 120,
    };
  }

  function syncHeartRegen(player, nowMs = Date.now()) {
    const next = { ...player };
    if (next.infiniteHeartsUntil && next.infiniteHeartsUntil > nowMs) {
      next.hearts = MAX_HEARTS;
      return {
        player: next,
        isInfinite: true,
        infiniteRemainingSec: Math.ceil((next.infiniteHeartsUntil - nowMs) / 1000),
        nextHeartInSec: 0,
      };
    }

    if (next.hearts >= MAX_HEARTS) {
      next.hearts = MAX_HEARTS;
      next.lastHeartRegenAt = nowMs;
      return { player: next, isInfinite: false, infiniteRemainingSec: 0, nextHeartInSec: 0 };
    }

    const base = Number(next.lastHeartRegenAt) || nowMs;
    const elapsedSec = Math.max(0, Math.floor((nowMs - base) / 1000));
    const gained = Math.floor(elapsedSec / HEART_REGEN_SECONDS);
    if (gained > 0) {
      next.hearts = Math.min(MAX_HEARTS, next.hearts + gained);
      if (next.hearts >= MAX_HEARTS) {
        next.lastHeartRegenAt = nowMs;
      } else {
        next.lastHeartRegenAt = base + gained * HEART_REGEN_SECONDS * 1000;
      }
    }
    const rem =
      next.hearts >= MAX_HEARTS
        ? 0
        : Math.max(1, HEART_REGEN_SECONDS - Math.floor((nowMs - next.lastHeartRegenAt) / 1000));

    return { player: next, isInfinite: false, infiniteRemainingSec: 0, nextHeartInSec: rem };
  }

  function formatTimerMMSS(totalSeconds) {
    const s = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    if (hrs > 0) {
      return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function getTotalStars(player) {
    const map = player?.starsByLevel || {};
    return Object.values(map).reduce((sum, s) => sum + (Number(s) || 0), 0);
  }

  function calculateStars(score, movesLeft, starThresholds) {
    const t = Array.isArray(starThresholds) && starThresholds.length === 3 ? starThresholds : [800, 1800, 3000];
    if (score >= t[2] || movesLeft >= 8) return 3;
    if (score >= t[1] || movesLeft >= 4) return 2;
    return 1;
  }

  function applyShopPurchase(player, item, nowMs = Date.now()) {
    if (!player || !item) return { ok: false, reason: "invalid_item", player };
    const next = {
      ...player,
      boosters: { ...(player.boosters || {}) },
    };

    // 1. Coins-only booster purchase
    if (item.costCoins > 0) {
      if (next.coins < item.costCoins) {
        return { ok: false, reason: "insufficient_coins", player };
      }
      next.coins -= item.costCoins;
      if (item.id === "refill_hearts") {
        next.hearts = MAX_HEARTS;
        next.lastHeartRegenAt = nowMs;
      } else {
        next.boosters[item.id] = (next.boosters[item.id] || 0) + 1;
      }
      return { ok: true, player: next, currency: "coins" };
    }

    // 2. Rare Gem Vault purchase (strictly Gems only)
    if (item.costGems > 0) {
      if (item.id === "vip_crown_avatar" && next.vipCrown) {
        return { ok: false, reason: "already_owned", player };
      }
      if (next.gems < item.costGems) {
        return { ok: false, reason: "insufficient_gems", player };
      }
      next.gems -= item.costGems;
      if (item.id === "vip_crown_avatar") {
        next.vipCrown = true;
      } else if (item.id === "revive_5_moves") {
        next.reviveTokens = (next.reviveTokens || 0) + 1;
      } else if (item.id === "extra_spin") {
        next.extraSpins = (next.extraSpins || 0) + 1;
      } else {
        next.boosters[item.id] = (next.boosters[item.id] || 0) + 1;
      }
      return { ok: true, player: next, currency: "gems" };
    }

    // 3. Real-money simulated store pack (Hearts / Bundles / Coins & Gems)
    if (item.priceUsd > 0) {
      if (item.durationHours > 0) {
        const baseTime = Math.max(nowMs, next.infiniteHeartsUntil || 0);
        next.infiniteHeartsUntil = baseTime + item.durationHours * 3600 * 1000;
        next.hearts = MAX_HEARTS;
        return { ok: true, player: next, currency: "usd" };
      }
      if (item.rewards) {
        applyRewardBundle(next, item.rewards, nowMs);
        return { ok: true, player: next, currency: "usd" };
      }
    }

    return { ok: false, reason: "unsupported_item", player };
  }

  function applyRewardBundle(player, rewards, nowMs = Date.now()) {
    if (!rewards) return player;
    if (!player.boosters) player.boosters = {};
    if (rewards.coins) player.coins = (player.coins || 0) + rewards.coins;
    if (rewards.gems) player.gems = (player.gems || 0) + rewards.gems;
    if (rewards.hearts) player.hearts = Math.min(MAX_HEARTS, (player.hearts || 0) + rewards.hearts);
    if (rewards.infiniteHours) {
      const baseTime = Math.max(nowMs, player.infiniteHeartsUntil || 0);
      player.infiniteHeartsUntil = baseTime + rewards.infiniteHours * 3600 * 1000;
      player.hearts = MAX_HEARTS;
    }
    for (const k of ["hammer", "magic_wand", "swap_glove", "rocket", "bomb", "rainbow_lollipop"]) {
      if (rewards[k]) {
        player.boosters[k] = (player.boosters[k] || 0) + rewards[k];
      }
    }
    return player;
  }

  // ---- Pure Match-3 8x8 Grid Rules ----

  function createRng(seed) {
    let s = (Number(seed) || 123456) >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function createCell(colorIndex, special = null, obstacle = null) {
    return {
      color: colorIndex, // 0..5, or -1 if blocked by solid obstacle (chocolate/caramel)
      special, // null | "striped_h" | "striped_v" | "wrapped" | "rainbow"
      obstacle, // null | { type: "chocolate"|"donut"|"cage"|"caramel", hp: 1..3 }
    };
  }

  function isCellSolidBlocker(cell) {
    return Boolean(cell && cell.obstacle && OBSTACLE_TYPES[cell.obstacle.type]?.blocksPiece);
  }

  function isCellSwappable(cell) {
    if (!cell) return false;
    if (isCellSolidBlocker(cell)) return false;
    if (cell.obstacle && OBSTACLE_TYPES[cell.obstacle.type]?.locksSwap) return false;
    return cell.color >= 0 || cell.special === "rainbow";
  }

  function findMatchGroups(grid) {
    const groups = [];
    const rows = grid.length;
    const cols = grid[0].length;

    // Horizontal runs
    for (let r = 0; r < rows; r++) {
      let c = 0;
      while (c < cols) {
        const cell = grid[r][c];
        if (!cell || cell.color < 0 || isCellSolidBlocker(cell)) {
          c++;
          continue;
        }
        let end = c + 1;
        while (end < cols && grid[r][end] && !isCellSolidBlocker(grid[r][end]) && grid[r][end].color === cell.color) {
          end++;
        }
        if (end - c >= 3) {
          const cells = [];
          for (let k = c; k < end; k++) cells.push({ r, c: k });
          groups.push({ orientation: "h", color: cell.color, cells });
        }
        c = end;
      }
    }

    // Vertical runs
    for (let c = 0; c < cols; c++) {
      let r = 0;
      while (r < rows) {
        const cell = grid[r][c];
        if (!cell || cell.color < 0 || isCellSolidBlocker(cell)) {
          r++;
          continue;
        }
        let end = r + 1;
        while (end < rows && grid[end][c] && !isCellSolidBlocker(grid[end][c]) && grid[end][c].color === cell.color) {
          end++;
        }
        if (end - r >= 3) {
          const cells = [];
          for (let k = r; k < end; k++) cells.push({ r: k, c });
          groups.push({ orientation: "v", color: cell.color, cells });
        }
        r = end;
      }
    }

    // Merge intersecting same-color groups to detect L/T wrapped bombs & 5-match rainbows
    const merged = [];
    const used = new Array(groups.length).fill(false);

    for (let i = 0; i < groups.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      const cluster = [groups[i]];
      const coordSet = new Set(groups[i].cells.map((p) => `${p.r},${p.c}`));
      let changed = true;
      while (changed) {
        changed = false;
        for (let j = 0; j < groups.length; j++) {
          if (used[j] || groups[j].color !== groups[i].color) continue;
          if (groups[j].cells.some((p) => coordSet.has(`${p.r},${p.c}`))) {
            used[j] = true;
            cluster.push(groups[j]);
            for (const p of groups[j].cells) coordSet.add(`${p.r},${p.c}`);
            changed = true;
          }
        }
      }

      const uniqueCells = Array.from(coordSet).map((key) => {
        const [r, c] = key.split(",").map(Number);
        return { r, c };
      });
      const maxLine = Math.max(...cluster.map((g) => g.cells.length));
      const hasH = cluster.some((g) => g.orientation === "h");
      const hasV = cluster.some((g) => g.orientation === "v");

      let spawnSpecial = null;
      if (maxLine >= 5) {
        spawnSpecial = "rainbow";
      } else if (hasH && hasV) {
        spawnSpecial = "wrapped";
      } else if (maxLine === 4) {
        spawnSpecial = cluster[0].orientation === "h" ? "striped_v" : "striped_h";
      }

      merged.push({
        color: groups[i].color,
        cells: uniqueCells,
        spawnSpecial,
      });
    }

    return merged;
  }

  function findFirstValidMove(grid) {
    const rows = grid.length;
    const cols = grid[0].length;
    const tryPair = (r1, c1, r2, c2) => {
      const a = grid[r1][c1];
      const b = grid[r2][c2];
      if (!isCellSwappable(a) || !isCellSwappable(b)) return false;
      if (a.special === "rainbow" || b.special === "rainbow") return true;
      if (a.special && b.special) return true;
      if (a.color === b.color) return false;
      // Swap colors temporarily
      const tmp = a.color;
      a.color = b.color;
      b.color = tmp;
      const hasMatch = findMatchGroups(grid).length > 0;
      b.color = a.color;
      a.color = tmp;
      return hasMatch;
    };

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (c + 1 < cols && tryPair(r, c, r, c + 1)) {
          return { from: { r, c }, to: { r, c: c + 1 } };
        }
        if (r + 1 < rows && tryPair(r, c, r + 1, c)) {
          return { from: { r, c }, to: { r: r + 1, c } };
        }
      }
    }
    return null;
  }

  function generateBoard(levelData, seed = 1) {
    const rng = createRng(seed);
    const numColors = Math.max(4, Math.min(6, levelData?.colors || 5));
    const obsMap = new Map();
    for (const o of levelData?.obstacles || []) {
      obsMap.set(`${o.row},${o.col}`, { type: mapObstacleType(o.type), hp: Math.max(1, o.hp || 1) });
    }

    const grid = Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(null));
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const obs = obsMap.get(`${r},${c}`) || null;
        if (obs && OBSTACLE_TYPES[obs.type]?.blocksPiece) {
          grid[r][c] = createCell(-1, null, { ...obs });
          continue;
        }
        let color = Math.floor(rng() * numColors);
        for (let tries = 0; tries < 18; tries++) {
          const leftSame =
            c >= 2 &&
            grid[r][c - 1]?.color === color &&
            grid[r][c - 2]?.color === color;
          const upSame =
            r >= 2 &&
            grid[r - 1][c]?.color === color &&
            grid[r - 2][c]?.color === color;
          if (!leftSame && !upSame) break;
          color = (color + 1) % numColors;
        }
        grid[r][c] = createCell(color, null, obs ? { ...obs } : null);
      }
    }

    // For Level 1, guarantee a crisp center Red Strawberry swap for the New Player Hand-Swipe Tutorial!
    if (levelData?.level === 1) {
      const tutorialProtected = new Set(["3,2", "3,3", "3,4", "3,5"]);
      const setTutorialCell = (r, c, color) => {
        if (!isCellSolidBlocker(grid[r][c])) {
          grid[r][c].color = color;
          grid[r][c].obstacle = null;
          grid[r][c].special = null;
        }
      };
      setTutorialCell(3, 2, 0);
      setTutorialCell(3, 3, 0);
      setTutorialCell(3, 4, 2);
      setTutorialCell(3, 5, 0);

      // Break any accidental match caused by tutorial placement without touching the 4 protected cells
      for (let pass = 0; pass < 12; pass++) {
        const matches = findMatchGroups(grid);
        if (matches.length === 0) break;
        for (const m of matches) {
          const target = m.cells.find((p) => !tutorialProtected.has(`${p.r},${p.c}`)) || m.cells[0];
          if (!tutorialProtected.has(`${target.r},${target.c}`)) {
            grid[target.r][target.c].color = (grid[target.r][target.c].color + 1) % numColors;
          }
        }
      }
    }

    if (!findFirstValidMove(grid)) {
      shuffleBoardInPlace(grid, numColors, seed + 99);
    }
    return grid;
  }

  function shuffleBoardInPlace(grid, numColors = 5, seed = 77) {
    const rng = createRng(seed);
    const swappable = [];
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (isCellSwappable(grid[r][c]) && !grid[r][c].special) {
          swappable.push({ r, c });
        }
      }
    }
    for (let attempt = 0; attempt < 25; attempt++) {
      for (let i = 0; i < swappable.length; i++) {
        const { r, c } = swappable[i];
        grid[r][c].color = Math.floor(rng() * numColors);
      }
      if (findMatchGroups(grid).length === 0 && findFirstValidMove(grid)) {
        return true;
      }
    }
    // Guaranteed fallback pattern
    if (swappable.length >= 4) {
      for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE - 3; c++) {
          if (
            isCellSwappable(grid[r][c]) &&
            isCellSwappable(grid[r][c + 1]) &&
            isCellSwappable(grid[r][c + 2]) &&
            isCellSwappable(grid[r][c + 3])
          ) {
            grid[r][c].color = 0;
            grid[r][c + 1].color = 0;
            grid[r][c + 2].color = 1;
            grid[r][c + 3].color = 0;
            return true;
          }
        }
      }
    }
    return false;
  }

  function applyGravityAndRefill(grid, numColors = 5, rng = Math.random) {
    const spawned = [];
    for (let c = 0; c < BOARD_SIZE; c++) {
      // Drop candies within segments separated by solid obstacles (chocolate/caramel)
      let writeR = BOARD_SIZE - 1;
      for (let r = BOARD_SIZE - 1; r >= 0; r--) {
        const cell = grid[r][c];
        if (isCellSolidBlocker(cell)) {
          writeR = r - 1;
          continue;
        }
        if (cell && (cell.color >= 0 || cell.special === "rainbow")) {
          if (writeR !== r) {
            // Preserve non-blocking obstacle (donut icing) on its tile while candy falls through
            const targetObs = grid[writeR][c]?.obstacle && !OBSTACLE_TYPES[grid[writeR][c].obstacle.type]?.blocksPiece
              ? grid[writeR][c].obstacle
              : null;
            const sourceObs = cell.obstacle && !OBSTACLE_TYPES[cell.obstacle.type]?.blocksPiece
              ? cell.obstacle
              : null;

            grid[writeR][c] = createCell(cell.color, cell.special, targetObs);
            grid[r][c] = createCell(-2, null, sourceObs); // marked empty slot
          }
          writeR--;
        }
      }

      // Refill empty slots (-2)
      for (let r = BOARD_SIZE - 1; r >= 0; r--) {
        const cell = grid[r][c];
        if (!cell || (!isCellSolidBlocker(cell) && cell.color < 0 && cell.special !== "rainbow")) {
          const keepObs = cell?.obstacle && !OBSTACLE_TYPES[cell.obstacle.type]?.blocksPiece ? cell.obstacle : null;
          const color = Math.floor(rng() * numColors);
          grid[r][c] = createCell(color, null, keepObs);
          spawned.push({ r, c });
        }
      }
    }
    return spawned;
  }

  return {
    BOARD_SIZE,
    MAX_LEVELS,
    MAX_HEARTS,
    HEART_REGEN_SECONDS,
    CANDY_TYPES,
    SPECIAL_ASSETS,
    BOOSTER_ASSETS,
    OBSTACLE_TYPES,
    AVATARS,
    LEVEL_REALM_FOLDERS,
    CANDY_REALM_NAMES,
    DEFAULT_SHOP_CONFIG,
    LUCKY_WHEEL_SLICES,
    clampLevel,
    getLevelFilePath,
    getRealmInfo,
    mapObstacleType,
    normalizeLevelData,
    createDefaultPlayerState,
    syncHeartRegen,
    formatTimerMMSS,
    getTotalStars,
    calculateStars,
    applyShopPurchase,
    applyRewardBundle,
    createCell,
    isCellSolidBlocker,
    isCellSwappable,
    findMatchGroups,
    findFirstValidMove,
    generateBoard,
    shuffleBoardInPlace,
    applyGravityAndRefill,
  };
});
