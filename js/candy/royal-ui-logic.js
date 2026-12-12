(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.CMRRoyalUI = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const FONT_GLYPH_MAP = Object.freeze({
    "+": "plus",
    "-": "minus",
    "!": "excl",
    "?": "qmark",
    ":": "colon",
    "/": "slash",
    "%": "pct",
    "&": "amp",
  });

  const AVATARS_10 = Object.freeze([
    { id: "avatar_01", legacyIds: ["avatar_1_prince"], file: "avatar_01.png", nameEn: "Royal Prince", nameAr: "الأمير الملكي" },
    { id: "avatar_02", legacyIds: ["avatar_5_gummybear"], file: "avatar_02.png", nameEn: "King Candy", nameAr: "الملك السعيد" },
    { id: "avatar_03", legacyIds: ["avatar_2_princess"], file: "avatar_03.png", nameEn: "Sugar Princess", nameAr: "أميرة السكر" },
    { id: "avatar_04", legacyIds: [], file: "avatar_04.png", nameEn: "Queen Berry", nameAr: "ملكة التوت" },
    { id: "avatar_05", legacyIds: ["avatar_3_chef"], file: "avatar_05.png", nameEn: "Chef Lollipop", nameAr: "الشيف السكري" },
    { id: "avatar_06", legacyIds: [], file: "avatar_06.png", nameEn: "Grand Wizard", nameAr: "الساحر الأعظم" },
    { id: "avatar_07", legacyIds: ["avatar_6_knight"], file: "avatar_07.png", nameEn: "Caramel Knight", nameAr: "فارس الكراميل" },
    { id: "avatar_08", legacyIds: ["avatar_4_fairy"], file: "avatar_08.png", nameEn: "Crystal Queen", nameAr: "ملكة الكريستال" },
    { id: "avatar_09", legacyIds: [], file: "avatar_09.png", nameEn: "Emperor Gold", nameAr: "الإمبراطور الذهبي" },
    { id: "avatar_10", legacyIds: [], file: "avatar_10.png", nameEn: "Royal Jester", nameAr: "مهرج القصر" },
  ]);

  const FRAMES_10 = Object.freeze([
    { id: "frame_01", legacyIds: ["frame_1_joy"], file: "frame_01.png", nameEn: "Royal Gold", nameAr: "التاج الذهبي", unlockStage: 1 },
    { id: "frame_02", legacyIds: ["frame_2_icecream"], file: "frame_02.png", nameEn: "Sweet Heart", nameAr: "القلب الحلو", unlockStage: 15 },
    { id: "frame_03", legacyIds: [], file: "frame_03.png", nameEn: "Candy Ring", nameAr: "حلقة الحلوى", unlockStage: 30 },
    { id: "frame_04", legacyIds: [], file: "frame_04.png", nameEn: "Frost Crystal", nameAr: "كريستال الجليد", unlockStage: 51 },
    { id: "frame_05", legacyIds: ["frame_3_strawberry"], file: "frame_05.png", nameEn: "Amethyst Crest", nameAr: "تاج الجمشت", unlockStage: 75 },
    { id: "frame_06", legacyIds: [], file: "frame_06.png", nameEn: "Rainbow Star", nameAr: "نجمة القوس", unlockStage: 101 },
    { id: "frame_07", legacyIds: ["frame_4_chocolate"], file: "frame_07.png", nameEn: "Emerald Laurel", nameAr: "إكليل الزمرد", unlockStage: 151 },
    { id: "frame_08", legacyIds: [], file: "frame_08.png", nameEn: "Sapphire Nova", nameAr: "نجم الياقوت", unlockStage: 201 },
    { id: "frame_09", legacyIds: ["frame_5_caramel"], file: "frame_09.png", nameEn: "Imperial Ruby", nameAr: "العرش الملكي", unlockStage: 251 },
    { id: "frame_10", legacyIds: ["frame_weekly_champion"], file: "frame_10.png", nameEn: "Diamond Champion", nameAr: "بطل الأسبوع", unlockStage: 1, weeklyOnly: true },
  ]);

  function normalizeAvatarId(id) {
    const raw = String(id || "");
    const direct = AVATARS_10.find((a) => a.id === raw || a.legacyIds.includes(raw));
    return direct ? direct.id : AVATARS_10[0].id;
  }

  function normalizeFrameId(id) {
    const raw = String(id || "");
    const direct = FRAMES_10.find((f) => f.id === raw || f.legacyIds.includes(raw));
    return direct ? direct.id : FRAMES_10[0].id;
  }

  function getAvatarDef(id) {
    const norm = normalizeAvatarId(id);
    return AVATARS_10.find((a) => a.id === norm) || AVATARS_10[0];
  }

  function getFrameDef(id) {
    const norm = normalizeFrameId(id);
    return FRAMES_10.find((f) => f.id === norm) || FRAMES_10[0];
  }

  function isFrameUnlocked(frameDef, player) {
    if (!frameDef) return false;
    if (frameDef.weeklyOnly) return Boolean(player?.weeklyChampionUnlocked);
    return Math.max(1, Number(player?.highestStage) || 1) >= (frameDef.unlockStage || 1);
  }

  // Exact 4-screen JPG shop catalog aligned to 01_shop_gems, 02_shop_coins, 03_shop_hearts, 04_shop_special
  const SHOP_TABS = Object.freeze([
    { id: "gems", labelKey: "tabGems", img: "./assets/aistudio/01_shop_gems_a6baadca.jpg" },
    { id: "coins", labelKey: "tabCoins", img: "./assets/aistudio/02_shop_coins_6ade072e.jpg" },
    { id: "hearts", labelKey: "tabHearts", img: "./assets/aistudio/03_shop_hearts_63764c27.jpg" },
    { id: "special", labelKey: "tabSpecial", img: "./assets/aistudio/04_shop_special_96e62dd3.jpg" },
  ]);

  const SHOP_CATALOG = Object.freeze({
    gems: [
      { id: "gems_feast_500", titleEn: "Feast of Gems", titleAr: "كنز الجواهر (+500)", currency: "iap", displayPrice: "$4.99", grant: { gems: 500 }, icon: "./assets/map/ui/icon_chest.png" },
      { id: "gems_treasure_coins", titleEn: "Treasure Chest", titleAr: "صندوق العملات (+15,000)", currency: "iap", displayPrice: "$9.99", grant: { coins: 15000 }, icon: "./assets/map/ui/icon_coin.png" },
      { id: "gems_royal_hearts", titleEn: "Royal Hearts", titleAr: "قلوب ملكية (+5)", currency: "iap", displayPrice: "$4.99", grant: { hearts: 5 }, icon: "./assets/v2/ui/icon_heart.png" },
      { id: "gems_fortune_bundle", titleEn: "Fortune Bundle", titleAr: "حزمة الحظ الملكية", currency: "iap", displayPrice: "$9.99", hasTimer: true, grant: { gems: 300, coins: 5000, hearts: 5 }, icon: "./assets/map/ui/icon_gem.png" },
    ],
    coins: [
      { id: "coins_pile_1000", titleEn: "Pile of Coins", titleAr: "كومة عملات (+1,000)", currency: "gems", price: 150, grant: { coins: 1000 }, icon: "./assets/map/ui/icon_coin.png" },
      { id: "coins_pouch_3000", titleEn: "Pouch of Coins", titleAr: "كيس عملات (+3,000)", currency: "gems", price: 350, grant: { coins: 3000 }, icon: "./assets/map/ui/icon_coin.png" },
      { id: "coins_chest_7500", titleEn: "Chest of Coins", titleAr: "صندوق عملات (+7,500)", currency: "gems", price: 700, grant: { coins: 7500 }, icon: "./assets/map/ui/icon_chest.png" },
      { id: "coins_vault_20000", titleEn: "Royal Vault", titleAr: "الخزنة الملكية (+20,000)", currency: "gems", price: 1500, grant: { coins: 20000 }, icon: "./assets/map/ui/icon_chest.png" },
    ],
    hearts: [
      { id: "hearts_full_refill", titleEn: "Full Refill", titleAr: "تعبئة كاملة (5 قلوب)", currency: "coins", price: 10000, grant: { hearts: 5 }, icon: "./assets/v2/ui/icon_heart.png" },
      { id: "hearts_unlim_30m", titleEn: "30 Min Hearts", titleAr: "قلوب لا نهائية 30 دقيقة", currency: "gems", price: 150, grant: { unlimitedMinutes: 30 }, icon: "./assets/final/events/icon_unlimited_heart.png" },
      { id: "hearts_unlim_1h", titleEn: "1 Hour Hearts", titleAr: "قلوب لا نهائية ساعة", currency: "gems", price: 250, grant: { unlimitedMinutes: 60 }, icon: "./assets/final/events/icon_unlimited_heart.png" },
      { id: "hearts_unlim_24h", titleEn: "24 Hour Hearts", titleAr: "قلوب لا نهائية 24 ساعة", currency: "gems", price: 600, grant: { unlimitedMinutes: 1440 }, icon: "./assets/final/events/icon_unlimited_heart.png" },
    ],
    special: [
      { id: "spec_basic_boosters", titleEn: "Basic Boosters", titleAr: "مساعدات أساسية (×3 مطرقة + ×3 قنبلة)", currency: "coins", price: 1500, grant: { boosters: { hammer: 3, wrapped: 3 } }, icon: "./assets/ui_sliced/hud_btn_shop.png" },
      { id: "spec_power_boosters", titleEn: "Power Boosters", titleAr: "مساعدات القوة (×3 صاروخ + ×3 عصا)", currency: "gems", price: 150, grant: { boosters: { rocket: 3, wand: 3 } }, icon: "./assets/ui_sliced/hud_btn_shop.png" },
      { id: "spec_allstar_combo", titleEn: "All-Star Combo", titleAr: "كومبو النجوم (×2 من كل المساعدات)", currency: "gems", price: 250, grant: { boosters: { hammer: 2, rocket: 2, wrapped: 2, wand: 2 } }, icon: "./assets/ui_sliced/hud_btn_shop.png" },
      { id: "spec_royal_mega_pack", titleEn: "Royal Mega Pack", titleAr: "الباقة الملكية الكبرى", currency: "gems", price: 450, hasTimer: true, grant: { coins: 5000, unlimitedMinutes: 60, boosters: { wand: 3 } }, icon: "./assets/map/ui/icon_chest.png" },
    ],
  });

  function normalizeShopTab(tab) {
    const t = String(tab || "").toLowerCase();
    if (t === "boosters" || t === "offers") return "special";
    if (t === "gems" || t === "coins" || t === "hearts" || t === "special") return t;
    return "gems";
  }

  function applyShopPurchase(player, itemId, nowMs) {
    const now = Number(nowMs) || Date.now();
    let found = null;
    for (const items of Object.values(SHOP_CATALOG)) {
      const match = items.find((it) => it.id === itemId);
      if (match) {
        found = match;
        break;
      }
    }
    if (!found || !player) return { ok: false, reason: "not_found" };

    if (found.currency === "coins") {
      if ((player.coins || 0) < found.price) {
        return { ok: false, reason: "insufficient_coins", needed: found.price };
      }
      player.coins -= found.price;
    } else if (found.currency === "gems") {
      if ((player.gems || 0) < found.price) {
        return { ok: false, reason: "insufficient_gems", needed: found.price };
      }
      player.gems -= found.price;
    }

    const g = found.grant || {};
    if (g.gems) player.gems = (player.gems || 0) + g.gems;
    if (g.coins) player.coins = (player.coins || 0) + g.coins;
    if (g.hearts) {
      player.hearts = 5;
      player.lastHeartTs = now;
      player.lastHeartTimestamp = now;
    }
    if (g.unlimitedMinutes) {
      const base = Math.max(now, Number(player.unlimitedHeartUntil || 0));
      player.unlimitedHeartUntil = base + g.unlimitedMinutes * 60 * 1000;
      player.hearts = 5;
    }
    if (g.boosters) {
      player.boosters = player.boosters || { hammer: 0, swap: 0, rocket: 0, wrapped: 0, wand: 0 };
      for (const [k, qty] of Object.entries(g.boosters)) {
        player.boosters[k] = (player.boosters[k] || 0) + qty;
      }
    }

    return { ok: true, item: found };
  }

  // Exact 8 clockwise wheel slices on 1797023516350_ed7f90ed.png starting 12:00 clockwise
  const LUCKY_WHEEL_SLICES = Object.freeze([
    { idx: 0, labelEn: "+15 Gems", labelAr: "+15 جوهرة", icon: "./assets/map/ui/icon_gem.png", grant: { gems: 15 } },
    { idx: 1, labelEn: "x2 Rockets", labelAr: "صاروخ مخطط ×2", icon: "./assets/ui_sliced/hud_btn_shop.png", grant: { boosters: { rocket: 2 } } },
    { idx: 2, labelEn: "30m Hearts", labelAr: "قلوب لا نهائية 30 د", icon: "./assets/final/events/icon_unlimited_heart.png", grant: { unlimitedMinutes: 30 } },
    { idx: 3, labelEn: "x2 Candy Bombs", labelAr: "قنبلة حلوى ×2", icon: "./assets/v2/ui/star_gold.png", grant: { boosters: { wrapped: 2 } } },
    { idx: 4, labelEn: "x1 Rainbow Lollipop", labelAr: "عصا قوس قزح ×1", icon: "./assets/v2/ui/star_gold.png", grant: { boosters: { wand: 1 } } },
    { idx: 5, labelEn: "Mystery Gift", labelAr: "هدية ملكية (×1 مطرقة + ×1 قنبلة)", icon: "./assets/map/ui/icon_gift.png", grant: { boosters: { hammer: 1, wrapped: 1 } } },
    { idx: 6, labelEn: "Royal Chest", labelAr: "صندوق الكنز (+300 عملة +10 جواهر)", icon: "./assets/map/ui/icon_chest.png", grant: { coins: 300, gems: 10 } },
    { idx: 7, labelEn: "+200 Coins", labelAr: "+200 عملة ذهبية", icon: "./assets/map/ui/icon_coin.png", grant: { coins: 200 } },
  ]);

  function computeWheelTargetDeg(curDeg, sliceIdx, extraTurns) {
    const idx = ((Math.floor(Number(sliceIdx) || 0) % 8) + 8) % 8;
    const turns = Math.max(3, Math.floor(Number(extraTurns) || 5));
    const sliceCenterClockwiseFromTop = 22.5 + idx * 45;
    const desiredMod = (360 - sliceCenterClockwiseFromTop) % 360;
    const curMod = ((Number(curDeg) % 360) + 360) % 360;
    const delta = (desiredMod - curMod + 360) % 360;
    return Number(curDeg || 0) + turns * 360 + delta;
  }

  function applyGrantToPlayer(player, grant, nowMs) {
    const now = Number(nowMs) || Date.now();
    const g = grant || {};
    if (!player) return;
    if (g.coins) player.coins = (player.coins || 0) + g.coins;
    if (g.gems) player.gems = (player.gems || 0) + g.gems;
    if (g.hearts) {
      player.hearts = 5;
      player.lastHeartTs = now;
      player.lastHeartTimestamp = now;
    }
    if (g.unlimitedMinutes) {
      const base = Math.max(now, Number(player.unlimitedHeartUntil || 0));
      player.unlimitedHeartUntil = base + g.unlimitedMinutes * 60 * 1000;
      player.hearts = 5;
    }
    if (g.boosters) {
      player.boosters = player.boosters || { hammer: 0, swap: 0, rocket: 0, wrapped: 0, wand: 0 };
      for (const [k, qty] of Object.entries(g.boosters)) {
        player.boosters[k] = (player.boosters[k] || 0) + qty;
      }
    }
  }

  function computeBomb3x3Cells(centerR, centerC, rows, cols, mask) {
    const out = [];
    const R = Math.max(1, Number(rows) || 10);
    const C = Math.max(1, Number(cols) || 8);
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const rr = centerR + dr;
        const cc = centerC + dc;
        if (rr >= 0 && rr < R && cc >= 0 && cc < C) {
          if (!mask || !mask[rr] || mask[rr][cc] !== false) {
            out.push({ r: rr, c: cc });
          }
        }
      }
    }
    return out;
  }

  function buildMissionsList(player, tab) {
    const p = player || {};
    const cleared = Number(p.totalCleared || 0);
    const matches = Number(p.totalMatches || 0);
    const streak = Number(p.winStreak || 0);
    const stage = Math.max(1, Number(p.highestStage || 1));

    if (tab === "weekly") {
      return [
        { id: "wk_clear_10", titleEn: "Clear 10 Stages", titleAr: "أكمل 10 مراحل", cur: cleared, target: 10, rewardText: "+500 Coins", grant: { coins: 500 } },
        { id: "wk_matches_120", titleEn: "Make 120 Candy Matches", titleAr: "اصنع 120 مطابقة", cur: matches, target: 120, rewardText: "+25 Gems", grant: { gems: 25 } },
        { id: "wk_stage_15", titleEn: "Reach Stage 15", titleAr: "الوصول للمرحلة 15", cur: stage, target: 15, rewardText: "+2 Bombs", grant: { boosters: { wrapped: 2 } } },
      ];
    }
    return [
      { id: "q_clear_1", titleEn: "Clear 1 Stage", titleAr: "أكمل مرحلة واحدة", cur: cleared, target: 1, rewardText: "+150 Coins", grant: { coins: 150 } },
      { id: "q_match_15", titleEn: "Match 15 Candies", titleAr: "اصنع 15 مطابقة", cur: matches, target: 15, rewardText: "+200 Coins", grant: { coins: 200 } },
      { id: "q_streak_2", titleEn: "2-Win Streak", titleAr: "سلسلة فوز من مرحلتين", cur: streak, target: 2, rewardText: "+10 Gems", grant: { gems: 10 } },
    ];
  }

  function buildAchievementsList(player) {
    const p = player || {};
    const stage = Math.max(1, Number(p.highestStage || 1));
    const cleared = Number(p.totalCleared || 0);
    const matches = Number(p.totalMatches || 0);
    const maxStreak = Math.max(Number(p.streakMax || 0), Number(p.winStreak || 0));
    return [
      { id: "ach_stage_5", titleEn: "Royal Explorer (Stage 5)", titleAr: "مستكشف المملكة (المرحلة 5)", cur: stage, target: 5, rewardText: "+150 Coins", grant: { coins: 150 } },
      { id: "ach_matches_50", titleEn: "Master Matcher (50 Matches)", titleAr: "خبير المطابقة (50 مطابقة)", cur: matches, target: 50, rewardText: "+15 Gems", grant: { gems: 15 } },
      { id: "ach_streak_3", titleEn: "Unstoppable (3 Streak)", titleAr: "فوز متتالي (3 انتصارات)", cur: maxStreak, target: 3, rewardText: "+300 Coins", grant: { coins: 300 } },
      { id: "ach_clear_15", titleEn: "Candy Conqueror (15 Wins)", titleAr: "بطل الحلويات (15 فوز)", cur: cleared, target: 15, rewardText: "+25 Gems", grant: { gems: 25 } },
    ];
  }

  const DEFAULT_INBOX_MESSAGES = Object.freeze([
    { id: "mail_welcome_gift", titleEn: "Royal Welcome Gift!", titleAr: "هدية الترحيب الملكية!", bodyEn: "Welcome to Candy Magic Royale! Enjoy bonus gems & coins.", bodyAr: "أهلاً بك في كاندي ماجيك رويال! إليك هديتك الترحيبية.", rewardText: "+300 Coins & +20 Gems", grant: { coins: 300, gems: 20 } },
    { id: "mail_booster_pack", titleEn: "Candy Forest Arsenal", titleAr: "مساعدات غابة الحلوى", bodyEn: "Fresh Hammer & Candy Bomb delivered to your bag!", bodyAr: "تم إرسال مطرقة وقنبلة حلوى لحقيبتك!", rewardText: "x1 Hammer + x1 Bomb", grant: { boosters: { hammer: 1, wrapped: 1 } } },
    { id: "mail_heart_care", titleEn: "Queen Luma's Blessing", titleAr: "بركة الملكة لوما", bodyEn: "Extra Hearts blessing for your journey!", bodyAr: "قلوب لا نهائية لمدة 15 دقيقة لمواصلة مغامرتك!", rewardText: "15m Hearts", grant: { unlimitedMinutes: 15 } },
  ]);

  function getInboxList(player) {
    const claimedMap = player?.claimedInbox && typeof player.claimedInbox === "object" ? player.claimedInbox : {};
    return DEFAULT_INBOX_MESSAGES.map((m) => ({
      ...m,
      claimed: Boolean(claimedMap[m.id]),
    }));
  }

  function computeAlertBadges(player, nowMs) {
    const p = player || {};
    const now = Number(nowMs) || Date.now();
    const today = new Date(now).toISOString().slice(0, 10);

    const dailyMissions = buildMissionsList(p, "daily");
    const weeklyMissions = buildMissionsList(p, "weekly");
    const cq = p.claimedQuests || {};
    const missionsHasAlert = dailyMissions.concat(weeklyMissions).some((m) => m.cur >= m.target && !cq[m.id]);

    const achs = buildAchievementsList(p);
    const ca = p.claimedAchievements || {};
    const achievementsHasAlert = achs.some((a) => a.cur >= a.target && !ca[a.id]);

    const inboxHasAlert = getInboxList(p).some((m) => !m.claimed);
    const wheelHasAlert = p.lastSpinDate !== today;
    const shopHasAlert = p.dailyAdDate !== today || Number(p.dailyAdCount || 0) < 3;

    return {
      missions: missionsHasAlert,
      achievements: achievementsHasAlert,
      inbox: inboxHasAlert,
      luckySpin: wheelHasAlert,
      shop: shopHasAlert,
    };
  }

  const LANGUAGES_10 = Object.freeze([
    { code: "en", native: "ENGLISH", col: 0, row: 0, rtl: false },
    { code: "ar", native: "العربية", col: 1, row: 0, rtl: true },
    { code: "fr", native: "FRANÇAIS", col: 0, row: 1, rtl: false },
    { code: "es", native: "ESPAÑOL", col: 1, row: 1, rtl: false },
    { code: "de", native: "DEUTSCH", col: 0, row: 2, rtl: false },
    { code: "tr", native: "TÜRKÇE", col: 1, row: 2, rtl: false },
    { code: "pt", native: "PORTUGUÊS", col: 0, row: 3, rtl: false },
    { code: "it", native: "ITALIANO", col: 1, row: 3, rtl: false },
    { code: "ru", native: "РУССКИЙ", col: 0, row: 4, rtl: false },
    { code: "ja", native: "日本語", col: 1, row: 4, rtl: false },
  ]);

  const UI_STRINGS = Object.freeze({
    en: {
      missions: "Missions",
      achievements: "Achievements",
      shop: "Shop",
      leaderboard: "Rank",
      play: "PLAY",
      level: "LEVEL",
      moves: "MOVES",
      locate: "Current",
      goals: "GOALS",
      boosters: "BOOSTERS",
      claim: "CLAIM",
      claimed: "CLAIMED",
      music: "MUSIC",
      soundFx: "SOUND FX",
      notifications: "NOTIFICATIONS",
      noMovesLeft: "NO MOVES LEFT!",
      score: "SCORE",
      x2Ad: "x2 AD",
      guestStatus: "Guest Account — Link to sync cloud saves",
      connectedGoogle: "Connected via Google",
      connectedFacebook: "Connected via Facebook",
      noInbox: "All rewards claimed!",
    },
    ar: {
      missions: "المهام",
      achievements: "الإنجازات",
      shop: "المتجر",
      leaderboard: "المتصدرون",
      play: "العب",
      level: "المرحلة",
      moves: "حركات",
      locate: "مرحلتي",
      goals: "الأهداف",
      boosters: "المساعدات",
      claim: "استلام",
      claimed: "تم",
      music: "الموسيقى",
      soundFx: "المؤثرات",
      notifications: "الإشعارات",
      noMovesLeft: "نفدت الحركات!",
      score: "النتيجة",
      x2Ad: "×2 إعلان",
      guestStatus: "حساب ضيف — اربط حسابك لحفظ تقدمك",
      connectedGoogle: "متصل بحساب جوجل ✓",
      connectedFacebook: "متصل بحساب فيسبوك ✓",
      noInbox: "تم استلام جميع المكافآت!",
    },
    fr: { missions: "Missions", achievements: "Succès", shop: "Boutique", leaderboard: "Classement", play: "JOUER", level: "NIVEAU", moves: "COUPS", locate: "Actuel", claim: "PRENDRE", claimed: "REÇU", score: "SCORE", x2Ad: "x2 PUB" },
    es: { missions: "Misiones", achievements: "Logros", shop: "Tienda", leaderboard: "Ranking", play: "JUGAR", level: "NIVEL", moves: "MOVS", locate: "Actual", claim: "RECLAMAR", claimed: "LISTO", score: "PUNTOS", x2Ad: "x2 PUB" },
    de: { missions: "Missionen", achievements: "Erfolge", shop: "Shop", leaderboard: "Rangliste", play: "SPIELEN", level: "LEVEL", moves: "ZÜGE", locate: "Aktuell", claim: "HOLEN", claimed: "FERTIG", score: "PUNKTE", x2Ad: "x2 WERB" },
    tr: { missions: "Görevler", achievements: "Başarılar", shop: "Mağaza", leaderboard: "Sıralama", play: "OYNA", level: "SEVİYE", moves: "HAMLE", locate: "Şimdi", claim: "AL", claimed: "ALINDI", score: "PUAN", x2Ad: "x2 REK" },
    pt: { missions: "Missões", achievements: "Conquistas", shop: "Loja", leaderboard: "Ranking", play: "JOGAR", level: "NÍVEL", moves: "JOGADAS", locate: "Atual", claim: "PEGAR", claimed: "FEITO", score: "PONTOS", x2Ad: "x2 AD" },
    it: { missions: "Missioni", achievements: "Obiettivi", shop: "Negozio", leaderboard: "Classifica", play: "GIOCA", level: "LIVELLO", moves: "MOSSE", locate: "Attuale", claim: "PRENDI", claimed: "PRESO", score: "PUNTI", x2Ad: "x2 AD" },
    ru: { missions: "Миссии", achievements: "Успехи", shop: "Магазин", leaderboard: "Топ", play: "ИГРАТЬ", level: "УРОВЕНЬ", moves: "ХОДЫ", locate: "Текущий", claim: "ВЗЯТЬ", claimed: "ВЗЯТО", score: "СЧЁТ", x2Ad: "x2 РЕК" },
    ja: { missions: "ミッション", achievements: "実績", shop: "ショップ", leaderboard: "順位", play: "プレイ", level: "レベル", moves: "手数", locate: "現在地", claim: "受取", claimed: "済", score: "スコア", x2Ad: "x2 広告" },
  });

  function isRtlLanguage(code) {
    return String(code || "").toLowerCase() === "ar";
  }

  function t(langCode, key) {
    const code = LANGUAGES_10.some((l) => l.code === langCode) ? langCode : "en";
    return (UI_STRINGS[code] && UI_STRINGS[code][key]) || UI_STRINGS.en[key] || key;
  }

  function glyphFileForChar(ch) {
    const upper = String(ch || "").toUpperCase();
    if (/^[A-Z0-9]$/.test(upper)) return "font_" + upper + ".png";
    if (FONT_GLYPH_MAP[upper]) return "font_" + FONT_GLYPH_MAP[upper] + ".png";
    return null;
  }

  return {
    AVATARS_10: AVATARS_10,
    FRAMES_10: FRAMES_10,
    SHOP_TABS: SHOP_TABS,
    SHOP_CATALOG: SHOP_CATALOG,
    LUCKY_WHEEL_SLICES: LUCKY_WHEEL_SLICES,
    DEFAULT_INBOX_MESSAGES: DEFAULT_INBOX_MESSAGES,
    LANGUAGES_10: LANGUAGES_10,
    normalizeAvatarId: normalizeAvatarId,
    normalizeFrameId: normalizeFrameId,
    getAvatarDef: getAvatarDef,
    getFrameDef: getFrameDef,
    isFrameUnlocked: isFrameUnlocked,
    normalizeShopTab: normalizeShopTab,
    applyShopPurchase: applyShopPurchase,
    computeWheelTargetDeg: computeWheelTargetDeg,
    applyGrantToPlayer: applyGrantToPlayer,
    computeBomb3x3Cells: computeBomb3x3Cells,
    buildMissionsList: buildMissionsList,
    buildAchievementsList: buildAchievementsList,
    getInboxList: getInboxList,
    computeAlertBadges: computeAlertBadges,
    isRtlLanguage: isRtlLanguage,
    t: t,
    glyphFileForChar: glyphFileForChar,
  };
});
