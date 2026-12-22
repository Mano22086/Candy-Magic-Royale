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
    { id: "avatar_10", legacyIds: [], file: "avatar_10.png", nameEn: "Royal Jester", nameAr: "مهرج الحلوى" },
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

  // Unified Royal Shop backed by scr_shop_hd.webp + card_shop_gold/purple.png
  const SHOP_TABS = Object.freeze([
    { id: "gems", labelKey: "gems", img: "./assets/royal_pack/02_screens_transparent/scr_shop_hd.webp" },
    { id: "coins", labelKey: "coins", img: "./assets/royal_pack/02_screens_transparent/scr_shop_hd.webp" },
    { id: "hearts", labelKey: "hearts", img: "./assets/royal_pack/02_screens_transparent/scr_shop_hd.webp" },
    { id: "special", labelKey: "special", img: "./assets/royal_pack/02_screens_transparent/scr_shop_hd.webp" },
  ]);

  const SHOP_CATALOG = Object.freeze({
    gems: [
      { id: "gems_pouch_120", titleEn: "Gem Pouch", titleAr: "حقيبة جواهر", amountLabel: "+120", currency: "iap", displayPrice: "$1.99", grant: { gems: 120 }, icon: "./assets/map/ui/icon_gem.png", cardStyle: "purple" },
      { id: "gems_feast_500", titleEn: "Feast of Gems", titleAr: "كنز الجواهر", amountLabel: "+500", currency: "iap", displayPrice: "$4.99", grant: { gems: 500 }, icon: "./assets/map/ui/icon_gem.png", cardStyle: "gold" },
      { id: "gems_royal_vault", titleEn: "Royal Gem Chest", titleAr: "صندوق الجواهر", amountLabel: "+1,200", currency: "iap", displayPrice: "$9.99", grant: { gems: 1200 }, icon: "./assets/map/ui/icon_chest.png", cardStyle: "gold" },
      { id: "gems_treasure_coins", titleEn: "Exchange 1,500 Coins", titleAr: "تحويل عملات", amountLabel: "+40 Gems", currency: "coins", price: 1500, grant: { gems: 40 }, icon: "./assets/map/ui/icon_gem.png", cardStyle: "purple" },
      { id: "gems_fortune_bundle", titleEn: "Fortune Bundle", titleAr: "حزمة الحظ الملكية", amountLabel: "+300 Gems", currency: "coins", price: 5000, hasTimer: true, grant: { gems: 300, hearts: 5 }, icon: "./assets/map/ui/icon_chest.png", cardStyle: "gold" },
      { id: "gems_crown_stash", titleEn: "Crown Stash", titleAr: "كنز التاج", amountLabel: "+100 Gems", currency: "coins", price: 3200, grant: { gems: 100 }, icon: "./assets/map/ui/icon_gem.png", cardStyle: "purple" },
    ],
    coins: [
      { id: "coins_pile_1000", titleEn: "Pile of Coins", titleAr: "كومة عملات", amountLabel: "+1,000", currency: "gems", price: 25, grant: { coins: 1000 }, icon: "./assets/map/ui/icon_coin.png", cardStyle: "purple" },
      { id: "coins_pouch_3000", titleEn: "Pouch of Coins", titleAr: "كيس عملات", amountLabel: "+3,000", currency: "gems", price: 60, grant: { coins: 3000 }, icon: "./assets/map/ui/icon_coin.png", cardStyle: "purple" },
      { id: "coins_chest_7500", titleEn: "Chest of Coins", titleAr: "صندوق عملات", amountLabel: "+7,500", currency: "gems", price: 130, grant: { coins: 7500 }, icon: "./assets/map/ui/icon_chest.png", cardStyle: "gold" },
      { id: "coins_vault_20000", titleEn: "Royal Vault", titleAr: "الخزنة الملكية", amountLabel: "+20,000", currency: "gems", price: 300, grant: { coins: 20000 }, icon: "./assets/map/ui/icon_chest.png", cardStyle: "gold" },
      { id: "coins_treasure_15000", titleEn: "Starter Gold", titleAr: "ذهب البداية", amountLabel: "+15,000", currency: "iap", displayPrice: "$4.99", grant: { coins: 15000 }, icon: "./assets/map/ui/icon_coin.png", cardStyle: "purple" },
      { id: "coins_emperor_50k", titleEn: "Emperor Treasury", titleAr: "خزينة الإمبراطور", amountLabel: "+50,000", currency: "iap", displayPrice: "$9.99", grant: { coins: 50000 }, icon: "./assets/map/ui/icon_chest.png", cardStyle: "gold" },
    ],
    hearts: [
      { id: "hearts_full_refill", titleEn: "Full Refill (5/5)", titleAr: "تعبئة كاملة", amountLabel: "5/5", currency: "coins", price: 900, grant: { hearts: 5 }, icon: "./assets/v2/ui/icon_heart.png", cardStyle: "purple" },
      { id: "hearts_gem_refill", titleEn: "Instant Full Hearts", titleAr: "قلوب فورية", amountLabel: "5/5", currency: "gems", price: 20, grant: { hearts: 5 }, icon: "./assets/v2/ui/icon_heart.png", cardStyle: "purple" },
      { id: "hearts_unlim_30m", titleEn: "30 Min Unlimited", titleAr: "قلوب لا نهائية 30د", amountLabel: "30m ∞", currency: "gems", price: 45, grant: { unlimitedMinutes: 30 }, icon: "./assets/final/events/icon_unlimited_heart.webp", cardStyle: "gold" },
      { id: "hearts_unlim_1h", titleEn: "1 Hour Unlimited", titleAr: "قلوب لا نهائية 1س", amountLabel: "1h ∞", currency: "gems", price: 80, grant: { unlimitedMinutes: 60 }, icon: "./assets/final/events/icon_unlimited_heart.webp", cardStyle: "gold" },
      { id: "hearts_unlim_24h", titleEn: "24 Hour Unlimited", titleAr: "قلوب 24 ساعة", amountLabel: "24h ∞", currency: "gems", price: 220, grant: { unlimitedMinutes: 1440 }, icon: "./assets/final/events/icon_unlimited_heart.webp", cardStyle: "gold" },
      { id: "hearts_weekend_pass", titleEn: "Royal Vitality Pack", titleAr: "حزمة الحيوية", amountLabel: "2h ∞ +500", currency: "coins", price: 2500, grant: { unlimitedMinutes: 120, coins: 500 }, icon: "./assets/final/events/icon_unlimited_heart.webp", cardStyle: "purple" },
    ],
    special: [
      { id: "spec_basic_boosters", titleEn: "Hammer & Bomb Duo", titleAr: "مطرقة وقنبلة", amountLabel: "×3 + ×3", currency: "coins", price: 1500, grant: { boosters: { hammer: 3, wrapped: 3 } }, icon: "./assets/royal_pack/sliced/bst_hammer.png", cardStyle: "purple" },
      { id: "spec_power_boosters", titleEn: "Rocket & Wand Duo", titleAr: "صاروخ وعصا", amountLabel: "×3 + ×3", currency: "gems", price: 65, grant: { boosters: { rocket: 3, wand: 3 } }, icon: "./assets/royal_pack/sliced/bst_wand.png", cardStyle: "gold" },
      { id: "spec_allstar_combo", titleEn: "All-Star Arsenal", titleAr: "ترسانة النجوم", amountLabel: "×2 ALL", currency: "gems", price: 120, grant: { boosters: { hammer: 2, swap: 2, rocket: 2, wrapped: 2, wand: 2 } }, icon: "./assets/royal_pack/sliced/bst_rocket.png", cardStyle: "gold" },
      { id: "spec_swap_kit", titleEn: "Glove & Hammer Kit", titleAr: "قفاز ومطرقة", amountLabel: "×4 + ×4", currency: "coins", price: 1800, grant: { boosters: { swap: 4, hammer: 4 } }, icon: "./assets/royal_pack/sliced/bst_swap.png", cardStyle: "purple" },
      { id: "spec_royal_mega_pack", titleEn: "Royal Mega Pack", titleAr: "الباقة الملكية الكبرى", amountLabel: "+5,000 +1h∞", currency: "gems", price: 240, hasTimer: true, grant: { coins: 5000, unlimitedMinutes: 60, boosters: { wand: 3, rocket: 3 } }, icon: "./assets/map/ui/icon_chest.png", cardStyle: "gold" },
      { id: "spec_vip_champion", titleEn: "Champion Bundle", titleAr: "حزمة البطل", amountLabel: "+10k +5 Wands", currency: "iap", displayPrice: "$7.99", grant: { coins: 10000, gems: 150, boosters: { wand: 5 } }, icon: "./assets/map/ui/icon_chest.png", cardStyle: "gold" },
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

  // Exact 8 clockwise slices on sprite_lucky_wheel_8slice.webp where Slice 0 is at 0deg (12:00 straight UP)
  const LUCKY_WHEEL_SLICES = Object.freeze([
    { idx: 0, labelEn: "+200 Coins", labelAr: "+200 عملة ذهبية", icon: "./assets/map/ui/icon_coin.png", grant: { coins: 200 } },
    { idx: 1, labelEn: "+15 Gems", labelAr: "+15 جوهرة", icon: "./assets/map/ui/icon_gem.png", grant: { gems: 15 } },
    { idx: 2, labelEn: "x2 Rockets", labelAr: "صاروخ مخطط ×2", icon: "./assets/royal_pack/sliced/bst_rocket.png", grant: { boosters: { rocket: 2 } } },
    { idx: 3, labelEn: "30m Hearts", labelAr: "قلوب لا نهائية 30 د", icon: "./assets/final/events/icon_unlimited_heart.webp", grant: { unlimitedMinutes: 30 } },
    { idx: 4, labelEn: "x2 Candy Bombs", labelAr: "قنبلة حلوى ×2", icon: "./assets/aistudio/03_booster_candy_bomb_8bfca840.webp", grant: { boosters: { wrapped: 2 } } },
    { idx: 5, labelEn: "x1 Rainbow Wand", labelAr: "عصا قوس قزح ×1", icon: "./assets/royal_pack/sliced/bst_wand.png", grant: { boosters: { wand: 1 } } },
    { idx: 6, labelEn: "Mystery Gift", labelAr: "هدية ملكية", icon: "./assets/royal_pack/01_lobby_royal_cutouts/icon_daily_gift.png", grant: { boosters: { hammer: 1, wrapped: 1 } } },
    { idx: 7, labelEn: "Royal Chest", labelAr: "صندوق الكنز (+300 عملة +10 جواهر)", icon: "./assets/map/ui/icon_chest.png", grant: { coins: 300, gems: 10 } },
  ]);

  function computeWheelTargetDeg(curDeg, sliceIdx, extraTurns) {
    const idx = ((Math.floor(Number(sliceIdx) || 0) % 8) + 8) % 8;
    const turns = Math.max(3, Math.floor(Number(extraTurns) || 5));
    // Slice 0 is centered at 0deg straight UP on sprite_lucky_wheel_8slice.webp
    const sliceCenterClockwiseFromTop = idx * 45;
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
        { id: "wk_clear_10", titleEn: "Clear 10 Stages", titleAr: "أكمل 10 مراحل", cur: cleared, target: 10, rewardText: "+500 Coins", rewardTextAr: "+500 عملة", grant: { coins: 500 } },
        { id: "wk_matches_120", titleEn: "Make 120 Candy Matches", titleAr: "اصنع 120 مطابقة", cur: matches, target: 120, rewardText: "+25 Gems", rewardTextAr: "+25 جوهرة", grant: { gems: 25 } },
        { id: "wk_stage_15", titleEn: "Reach Stage 15", titleAr: "الوصول للمرحلة 15", cur: stage, target: 15, rewardText: "+2 Bombs", rewardTextAr: "+2 قنبلة", grant: { boosters: { wrapped: 2 } } },
        { id: "wk_clear_25", titleEn: "Win 25 Kingdom Stages", titleAr: "اربح 25 مرحلة", cur: cleared, target: 25, rewardText: "+40 Gems", rewardTextAr: "+40 جوهرة", grant: { gems: 40 } },
        { id: "wk_streak_5", titleEn: "5-Win Royal Streak", titleAr: "سلسلة 5 انتصارات", cur: Math.max(streak, Number(p.streakMax || 0)), target: 5, rewardText: "+800 Coins", rewardTextAr: "+800 عملة", grant: { coins: 800 } },
      ];
    }
    return [
      { id: "q_clear_1", titleEn: "Clear 1 Stage", titleAr: "أكمل مرحلة واحدة", cur: cleared, target: 1, rewardText: "+150 Coins", rewardTextAr: "+150 عملة", grant: { coins: 150 } },
      { id: "q_match_15", titleEn: "Match 15 Candies", titleAr: "اصنع 15 مطابقة", cur: matches, target: 15, rewardText: "+200 Coins", rewardTextAr: "+200 عملة", grant: { coins: 200 } },
      { id: "q_streak_2", titleEn: "2-Win Streak", titleAr: "سلسلة فوز من مرحلتين", cur: streak, target: 2, rewardText: "+10 Gems", rewardTextAr: "+10 جواهر", grant: { gems: 10 } },
      { id: "q_match_40", titleEn: "Match 40 Candies", titleAr: "اصنع 40 مطابقة", cur: matches, target: 40, rewardText: "+1 Rocket", rewardTextAr: "+1 صاروخ", grant: { boosters: { rocket: 1 } } },
      { id: "q_clear_3", titleEn: "Clear 3 Stages", titleAr: "أكمل 3 مراحل", cur: cleared, target: 3, rewardText: "+300 Coins", rewardTextAr: "+300 عملة", grant: { coins: 300 } },
    ];
  }

  function buildAchievementsList(player) {
    const p = player || {};
    const stage = Math.max(1, Number(p.highestStage || 1));
    const cleared = Number(p.totalCleared || 0);
    const matches = Number(p.totalMatches || 0);
    const maxStreak = Math.max(Number(p.streakMax || 0), Number(p.winStreak || 0));
    return [
      { id: "ach_stage_5", titleEn: "Royal Explorer (Stage 5)", titleAr: "مستكشف البيوت (المرحلة 5)", cur: stage, target: 5, rewardText: "+150 Coins", rewardTextAr: "+150 عملة", grant: { coins: 150 } },
      { id: "ach_matches_50", titleEn: "Master Matcher (50 Matches)", titleAr: "خبير المطابقة (50 مطابقة)", cur: matches, target: 50, rewardText: "+15 Gems", rewardTextAr: "+15 جوهرة", grant: { gems: 15 } },
      { id: "ach_streak_3", titleEn: "Unstoppable (3 Streak)", titleAr: "فوز متتالي (3 انتصارات)", cur: maxStreak, target: 3, rewardText: "+300 Coins", rewardTextAr: "+300 عملة", grant: { coins: 300 } },
      { id: "ach_clear_15", titleEn: "Candy Conqueror (15 Wins)", titleAr: "بطل الحلويات (15 فوز)", cur: cleared, target: 15, rewardText: "+25 Gems", rewardTextAr: "+25 جوهرة", grant: { gems: 25 } },
      { id: "ach_stage_25", titleEn: "Castle Guardian (Stage 25)", titleAr: "حارس القلعة (المرحلة 25)", cur: stage, target: 25, rewardText: "+2 Wands", rewardTextAr: "+2 عصا سحرية", grant: { boosters: { wand: 2 } } },
    ];
  }

  const DEFAULT_INBOX_MESSAGES = Object.freeze([
    { id: "mail_welcome_gift", titleEn: "Royal Welcome Gift!", titleAr: "هدية الترحيب الملكية!", bodyEn: "Welcome to Candy Magic Royale! Enjoy bonus gems & coins.", bodyAr: "أهلاً بك في كاندي ماجيك رويال! إليك هديتك الترحيبية.", rewardText: "+300 Coins & +20 Gems", rewardTextAr: "+300 عملة و +20 جوهرة", grant: { coins: 300, gems: 20 } },
    { id: "mail_booster_pack", titleEn: "Candy Forest Arsenal", titleAr: "مساعدات غابة الحلوى", bodyEn: "Fresh Hammer & Candy Bomb delivered to your bag!", bodyAr: "تم إرسال مطرقة وقنبلة حلوى لحقيبتك!", rewardText: "x1 Hammer + x1 Bomb", rewardTextAr: "×1 مطرقة + ×1 قنبلة", grant: { boosters: { hammer: 1, wrapped: 1 } } },
    { id: "mail_heart_care", titleEn: "Queen Luma's Blessing", titleAr: "بركة الملكة لوما", bodyEn: "Extra Hearts blessing for your journey!", bodyAr: "قلوب لا نهائية لمدة 15 دقيقة لمواصلة مغامرتك!", rewardText: "15m Hearts", rewardTextAr: "قلوب لا نهائية 15 د", grant: { unlimitedMinutes: 15 } },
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
    const dailyGiftHasAlert = p.lastDailyClaim !== today;
    const shopHasAlert = p.dailyAdDate !== today || Number(p.dailyAdCount || 0) < 3;

    return {
      missions: missionsHasAlert,
      achievements: achievementsHasAlert,
      inbox: inboxHasAlert,
      luckySpin: wheelHasAlert,
      dailyGift: dailyGiftHasAlert,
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
      missions: "MISSIONS",
      achievements: "ACHIEVEMENTS",
      shop: "SHOP",
      ranks: "RANKS",
      leaderboard: "LEADERBOARD",
      spin: "SPIN",
      play: "PLAY",
      level: "LEVEL",
      moves: "MOVES",
      locate: "Current",
      goals: "GOALS",
      boosters: "BOOSTERS",
      claim: "CLAIM",
      claimed: "CLAIMED",
      claimAll: "CLAIM ALL",
      music: "MUSIC",
      soundFx: "SOUND FX",
      notifications: "NOTIFICATIONS",
      noMovesLeft: "OUT OF MOVES!",
      score: "SCORE",
      x2Ad: "x2 AD",
      guestStatus: "Guest Account — Link to sync cloud saves",
      connectedGoogle: "Connected via Google",
      connectedFacebook: "Connected via Facebook",
      noInbox: "Your royal inbox is clear — all gifts claimed!",
      daily: "DAILY",
      weekly: "WEEKLY",
      gems: "GEMS",
      coins: "COINS",
      hearts: "HEARTS",
      special: "SPECIAL",
      language: "LANGUAGE",
      profile: "PROFILE",
      settings: "SETTINGS",
      account: "ACCOUNT",
      dailyGift: "DAILY GIFT",
      team: "ROYAL TEAM",
      nextLevel: "NEXT LEVEL",
      retry: "RETRY",
      map: "MAP",
      resume: "RESUME",
      exit: "EXIT",
      collect: "COLLECT",
      freeSpinReady: "FREE DAILY SPIN READY!",
      extraSpinAd: "EXTRA SPIN VIA AD",
      spinsDone: "COME BACK TOMORROW!",
      plus5Moves: "+5 MOVES",
      linkGoogle: "LINK GOOGLE",
      linkFacebook: "LINK FACEBOOK",
      logOut: "LOG OUT",
      mail: "ROYAL MAIL",
      royalVictory: "ROYAL VICTORY!",
    },
    ar: {
      missions: "المهام",
      achievements: "الإنجازات",
      shop: "المتجر",
      ranks: "المتصدرون",
      leaderboard: "لوحة الشرف",
      spin: "الحظ",
      play: "العب",
      level: "المرحلة",
      moves: "حركات",
      locate: "مرحلتي",
      goals: "الأهداف",
      boosters: "المساعدات",
      claim: "استلام",
      claimed: "تم",
      claimAll: "استلام الكل",
      music: "الموسيقى",
      soundFx: "المؤثرات",
      notifications: "الإشعارات",
      noMovesLeft: "نفدت الحركات!",
      score: "النتيجة",
      x2Ad: "×2 إعلان",
      guestStatus: "حساب ضيف — اربط حسابك لحفظ تقدمك",
      connectedGoogle: "متصل بحساب جوجل ✓",
      connectedFacebook: "متصل بحساب فيسبوك ✓",
      noInbox: "تم استلام جميع رسائل وهدايا البريد!",
      daily: "يومي",
      weekly: "أسبوعي",
      gems: "جواهر",
      coins: "عملات",
      hearts: "قلوب",
      special: "عروض",
      language: "اللغة",
      profile: "الملف",
      settings: "الإعدادات",
      account: "الحساب",
      dailyGift: "الهدية اليومية",
      team: "الفريق الملكي",
      nextLevel: "المرحلة التالية",
      retry: "إعادة",
      map: "الخريطة",
      resume: "استكمال",
      exit: "خروج",
      collect: "استلام",
      freeSpinReady: "دوّرتك المجانية اليوم جاهزة!",
      extraSpinAd: "دوّرة إضافية بالإعلان",
      spinsDone: "عد غداً لدوّرة جديدة!",
      plus5Moves: "+5 حركات",
      linkGoogle: "ربط جوجل",
      linkFacebook: "ربط فيسبوك",
      logOut: "تسجيل الخروج",
      mail: "البريد الملكي",
      royalVictory: "نصر ملكي!",
    },
    fr: { missions: "MISSIONS", achievements: "SUCCÈS", shop: "BOUTIQUE", ranks: "RANGS", leaderboard: "CLASSEMENT", spin: "ROUE", play: "JOUER", level: "NIVEAU", moves: "COUPS", locate: "Actuel", goals: "OBJECTIFS", boosters: "BONUS", claim: "PRENDRE", claimed: "REÇU", claimAll: "TOUT PRENDRE", music: "MUSIQUE", soundFx: "SONS", notifications: "ALERTES", noMovesLeft: "PLUS DE COUPS !", plus5Moves: "+5 COUPS", score: "SCORE", x2Ad: "x2 PUB", daily: "JOUR", weekly: "SEMAINE", gems: "GEMMES", coins: "PIÈCES", hearts: "CŒURS", special: "SPÉCIAL", language: "LANGUE", profile: "PROFIL", settings: "PARAMÈTRES", account: "COMPTE", mail: "COURRIER", royalVictory: "VICTOIRE ROYALE !", dailyGift: "CADEAU", team: "ÉQUIPE", collect: "PRENDRE", nextLevel: "SUIVANT", retry: "REJOUER", map: "CARTE", resume: "REPRENDRE", exit: "QUITTER" },
    es: { missions: "MISIONES", achievements: "LOGROS", shop: "TIENDA", ranks: "RANGOS", leaderboard: "RANKING", spin: "RULETA", play: "JUGAR", level: "NIVEL", moves: "MOVS", locate: "Actual", goals: "METAS", boosters: "EXTRAS", claim: "RECLAMAR", claimed: "LISTO", claimAll: "TODO", music: "MÚSICA", soundFx: "SONIDO", notifications: "AVISOS", noMovesLeft: "¡SIN MOVS!", plus5Moves: "+5 MOVS", score: "PUNTOS", x2Ad: "x2 PUB", daily: "DIARIO", weekly: "SEMANAL", gems: "GEMAS", coins: "MONEDAS", hearts: "VIDAS", special: "ESPECIAL", language: "IDIOMA", profile: "PERFIL", settings: "AJUSTES", account: "CUENTA", mail: "CORREO", royalVictory: "¡VICTORIA REAL!", dailyGift: "REGALO", team: "EQUIPO", collect: "RECOGER", nextLevel: "SIGUIENTE", retry: "REINTENTAR", map: "MAPA", resume: "SEGUIR", exit: "SALIR" },
    de: { missions: "MISSIONEN", achievements: "ERFOLGE", shop: "SHOP", ranks: "RÄNGE", leaderboard: "RANGLISTE", spin: "DREHEN", play: "SPIELEN", level: "LEVEL", moves: "ZÜGE", locate: "Aktuell", goals: "ZIELE", boosters: "BOOSTER", claim: "HOLEN", claimed: "FERTIG", claimAll: "ALLES HOLEN", music: "MUSIK", soundFx: "TON", notifications: "HINWEISE", noMovesLeft: "KEINE ZÜGE!", plus5Moves: "+5 ZÜGE", score: "PUNKTE", x2Ad: "x2 WERB", daily: "TÄGLICH", weekly: "WOCHE", gems: "JUWELEN", coins: "MÜNZEN", hearts: "HERZEN", special: "SPEZIAL", language: "SPRACHE", profile: "PROFIL", settings: "EINSTELLUNG", account: "KONTO", mail: "POST", royalVictory: "KÖNIGLICHER SIEG!", dailyGift: "GESCHENK", team: "TEAM", collect: "HOLEN", nextLevel: "WEITER", retry: "NEUSTART", map: "KARTE", resume: "WEITER", exit: "BEENDEN" },
    tr: { missions: "GÖREVLER", achievements: "BAŞARILAR", shop: "MAĞAZA", ranks: "SIRALAMA", leaderboard: "LİDERLER", spin: "ÇARK", play: "OYNA", level: "SEVİYE", moves: "HAMLE", locate: "Şimdi", goals: "HEDEFLER", boosters: "GÜÇLER", claim: "AL", claimed: "ALINDI", claimAll: "HEPSİNİ AL", music: "MÜZİK", soundFx: "SES", notifications: "BİLDİRİM", noMovesLeft: "HAMLE BİTTİ!", plus5Moves: "+5 HAMLE", score: "PUAN", x2Ad: "x2 REK", daily: "GÜNLÜK", weekly: "HAFTALIK", gems: "ELMAS", coins: "ALTIN", hearts: "KALP", special: "ÖZEL", language: "DİL", profile: "PROFİL", settings: "AYARLAR", account: "HESAP", mail: "POSTA", royalVictory: "KRALİYET ZAFERİ!", dailyGift: "HEDİYE", team: "TAKIM", collect: "TOPLA", nextLevel: "SONRAKİ", retry: "TEKRAR", map: "HARİTA", resume: "DEVAM", exit: "ÇIKIŞ" },
    pt: { missions: "MISSÕES", achievements: "CONQUISTAS", shop: "LOJA", ranks: "RANKING", leaderboard: "PLACAR", spin: "GIRAR", play: "JOGAR", level: "NÍVEL", moves: "JOGADAS", locate: "Atual", goals: "METAS", boosters: "PODERES", claim: "PEGAR", claimed: "FEITO", claimAll: "PEGAR TUDO", music: "MÚSICA", soundFx: "SONS", notifications: "AVISOS", noMovesLeft: "SEM JOGADAS!", plus5Moves: "+5 JOGADAS", score: "PONTOS", x2Ad: "x2 AD", daily: "DIÁRIO", weekly: "SEMANAL", gems: "GEMAS", coins: "MOEDAS", hearts: "VIDAS", special: "ESPECIAL", language: "IDIOMA", profile: "PERFIL", settings: "AJUSTES", account: "CONTA", mail: "CORREIO", royalVictory: "VITÓRIA REAL!", dailyGift: "PRESENTE", team: "EQUIPE", collect: "COLETAR", nextLevel: "PRÓXIMO", retry: "REPETIR", map: "MAPA", resume: "RETOMAR", exit: "SAIR" },
    it: { missions: "MISSIONI", achievements: "OBIETTIVI", shop: "NEGOZIO", ranks: "CLASSIFICA", leaderboard: "CLASSIFICA", spin: "RUOTA", play: "GIOCA", level: "LIVELLO", moves: "MOSSE", locate: "Attuale", goals: "OBIETTIVI", boosters: "AIUTI", claim: "PRENDI", claimed: "PRESO", claimAll: "PRENDI TUTTO", music: "MUSICA", soundFx: "AUDIO", notifications: "AVVISI", noMovesLeft: "MOSSE FINITE!", plus5Moves: "+5 MOSSE", score: "PUNTI", x2Ad: "x2 AD", daily: "GIORNO", weekly: "SETTIMANA", gems: "GEMME", coins: "MONETE", hearts: "CUORI", special: "SPECIALE", language: "LINGUA", profile: "PROFILO", settings: "OPZIONI", account: "ACCOUNT", mail: "POSTA", royalVictory: "VITTORIA REALE!", dailyGift: "REGALO", team: "SQUADRA", collect: "RACCOGLI", nextLevel: "AVANTI", retry: "RIPROVA", map: "MAPPA", resume: "RIPRENDI", exit: "ESCI" },
    ru: { missions: "МИССИИ", achievements: "УСПЕХИ", shop: "МАГАЗИН", ranks: "ТОП", leaderboard: "ЛИДЕРЫ", spin: "КОЛЕСО", play: "ИГРАТЬ", level: "УРОВЕНЬ", moves: "ХОДЫ", locate: "Текущий", goals: "ЦЕЛИ", boosters: "БУСТЕРЫ", claim: "ВЗЯТЬ", claimed: "ВЗЯТО", claimAll: "ВЗЯТЬ ВСЁ", music: "МУЗЫКА", soundFx: "ЗВУКИ", notifications: "УВЕДОМЛ.", noMovesLeft: "ХОДОВ НЕТ!", plus5Moves: "+5 ХОДОВ", score: "СЧЁТ", x2Ad: "x2 РЕК", daily: "ДЕНЬ", weekly: "НЕДЕЛЯ", gems: "САПФИРЫ", coins: "МОНЕТЫ", hearts: "СЕРДЦА", special: "ОСОБОЕ", language: "ЯЗЫК", profile: "ПРОФИЛЬ", settings: "НАСТРОЙКИ", account: "АККАУНТ", mail: "ПОЧТА", royalVictory: "ПОБЕДА!", dailyGift: "ПОДАРОК", team: "КЛАН", collect: "ЗАБРАТЬ", nextLevel: "ДАЛЬШЕ", retry: "ЗАНОВО", map: "КАРТА", resume: "ИГРАТЬ", exit: "ВЫХОД" },
    ja: { missions: "ミッション", achievements: "実績", shop: "ショップ", ranks: "順位", leaderboard: "ランキング", spin: "スピン", play: "プレイ", level: "レベル", moves: "手数", locate: "現在地", goals: "目標", boosters: "アイテム", claim: "受取", claimed: "済", claimAll: "すべて受取", music: "音楽", soundFx: "効果音", notifications: "通知", noMovesLeft: "手数切れ！", plus5Moves: "+5手追加", score: "スコア", x2Ad: "x2 広告", daily: "デイリー", weekly: "週間", gems: "ジェム", coins: "コイン", hearts: "ハート", special: "特別", language: "言語", profile: "プロフィール", settings: "設定", account: "アカウント", mail: "メール", royalVictory: "ロイヤル勝利！", dailyGift: "ギフト", team: "チーム", collect: "受け取る", nextLevel: "次へ", retry: "やり直し", map: "マップ", resume: "再開", exit: "終了" },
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
