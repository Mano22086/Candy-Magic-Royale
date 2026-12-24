/* ============================================================================
 * Candy Magic Royale — Economy, Live-Ops, Achievements & Integrity Guards
 * Covers Sections 27, 30, 32, 34, 38, 43, 44, 52, 55, 60, 70.
 * Pure UMD module usable in browser (window.CMREconomy) & Node tests.
 * ========================================================================== */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.CMREconomy = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const LEVEL_WIN_COINS_MIN = 20;
  const LEVEL_WIN_COINS_MAX = 50;
  const STAR_BONUS_COINS = 10;
  const DAILY_GIFT_PROGRESSION = Object.freeze([50, 75, 100, 150, 200, 250]);
  const RESCUE_BASE_PRICE = 900;
  const RESCUE_STEP_PRICE = 500;
  const STARTER_BUNDLE_PRICE = 1200;
  const ROYAL_VAULT_BANK_RATE = 0.15;
  const ROYAL_VAULT_CAP = 2500;
  const SUPER_COLOR_BOMB_STREAK = 5;
  const COMEBACK_ABSENCE_MS = 48 * 60 * 60 * 1000;
  const COMEBACK_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;
  const MAX_CLAIMED_IDS_HISTORY = 250;

  // Section 32: 7-Day Daily Streak Calendar
  const STREAK_CALENDAR_7 = Object.freeze([
    { day: 1, coins: 50, gems: 0, booster: null, unlimitedHeartMinutes: 0, labelEn: "50 Coins", labelAr: "50 عملة" },
    { day: 2, coins: 75, gems: 2, booster: null, unlimitedHeartMinutes: 0, labelEn: "75 Coins + 2 Gems", labelAr: "75 عملة + 2 جوهرة" },
    { day: 3, coins: 100, gems: 0, booster: "hammer", unlimitedHeartMinutes: 0, labelEn: "100 Coins + Hammer", labelAr: "100 عملة + مطرقة" },
    { day: 4, coins: 150, gems: 3, booster: null, unlimitedHeartMinutes: 0, labelEn: "150 Coins + 3 Gems", labelAr: "150 عملة + 3 جواهر" },
    { day: 5, coins: 200, gems: 0, booster: "rocket", unlimitedHeartMinutes: 0, labelEn: "200 Coins + Rocket", labelAr: "200 عملة + صاروخ" },
    { day: 6, coins: 250, gems: 5, booster: null, unlimitedHeartMinutes: 0, labelEn: "250 Coins + 5 Gems", labelAr: "250 عملة + 5 جواهر" },
    { day: 7, coins: 350, gems: 10, booster: "wand", unlimitedHeartMinutes: 30, labelEn: "Wand + 30m Hearts", labelAr: "عصا + 30د قلوب" },
  ]);

  // Section 44: Progressive Milestone Achievements
  const ACHIEVEMENTS = Object.freeze([
    { id: "ice_100", metric: "iceCleared", target: 100, gemReward: 10, titleEn: "Frost Breaker", titleAr: "محطم الجليد", descEn: "Clear 100 Ice tiles", descAr: "أزل 100 بلاطة جليد" },
    { id: "color_bomb_10", metric: "colorBombsCreated", target: 10, gemReward: 15, titleEn: "Prism Master", titleAr: "سيد الألوان", descEn: "Create 10 Color Bombs", descAr: "اصنع 10 كرات ألوان" },
    { id: "streak_5", metric: "bestStreak", target: 5, gemReward: 12, titleEn: "Royal Streak", titleAr: "سلسلة ملكية", descEn: "Win 5 levels in a row", descAr: "اربح 5 مراحل متتالية" },
    { id: "lvl_50", metric: "highestStage", target: 50, gemReward: 20, titleEn: "Level 50", titleAr: "المرحلة 50", descEn: "Reach Level 50", descAr: "ابلغ المرحلة 50" },
    { id: "lvl_100", metric: "highestStage", target: 100, gemReward: 30, titleEn: "Level 100", titleAr: "المرحلة 100", descEn: "Reach Level 100", descAr: "ابلغ المرحلة 100" },
    { id: "lvl_250", metric: "highestStage", target: 250, gemReward: 50, titleEn: "Level 250", titleAr: "المرحلة 250", descEn: "Reach Level 250", descAr: "ابلغ المرحلة 250" },
    { id: "lvl_500", metric: "highestStage", target: 500, gemReward: 80, titleEn: "Level 500", titleAr: "المرحلة 500", descEn: "Reach Level 500", descAr: "ابلغ المرحلة 500" },
  ]);

  function computeLevelWinReward(stageNum = 1, stars = 1) {
    const s = Math.max(1, Math.floor(Number(stageNum) || 1));
    const st = Math.max(1, Math.min(3, Math.floor(Number(stars) || 1)));
    const baseCoins = Math.min(LEVEL_WIN_COINS_MAX, LEVEL_WIN_COINS_MIN + Math.floor((s - 1) / 4));
    const starBonus = st * STAR_BONUS_COINS;
    const totalCoins = baseCoins + starBonus;
    const vaultBanked = Math.max(5, Math.round(totalCoins * ROYAL_VAULT_BANK_RATE));
    return { baseCoins, starBonus, totalCoins, vaultBanked };
  }

  function getDailyGiftCoins(streakDay = 1) {
    const idx = Math.max(0, Math.min(DAILY_GIFT_PROGRESSION.length - 1, Math.floor(Number(streakDay) || 1) - 1));
    return DAILY_GIFT_PROGRESSION[idx];
  }

  function getStreakCalendarReward(streakDay = 1) {
    const idx = ((Math.max(1, Math.floor(Number(streakDay) || 1)) - 1) % STREAK_CALENDAR_7.length);
    return STREAK_CALENDAR_7[idx];
  }

  function getRescueMovePrice(rescueCountThisAttempt = 0) {
    const n = Math.max(0, Math.floor(Number(rescueCountThisAttempt) || 0));
    return RESCUE_BASE_PRICE + n * RESCUE_STEP_PRICE;
  }

  // Section 32: Deterministic ISO week number & rotating challenge
  function getIsoWeekKey(date = new Date()) {
    const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
  }

  const WEEKLY_POOL = Object.freeze([
    { id: "wk_red", metric: "redCleared", target: 150, coins: 300, gems: 8, titleEn: "Clear 150 Red Gems", titleAr: "امسح 150 جوهرة حمراء" },
    { id: "wk_blockers", metric: "blockersBroken", target: 25, coins: 350, gems: 10, titleEn: "Break 25 Blockers", titleAr: "حطم 25 عائقاً" },
    { id: "wk_ice", metric: "iceCleared", target: 40, coins: 320, gems: 9, titleEn: "Clear 40 Ice Tiles", titleAr: "أزل 40 بلاطة جليد" },
    { id: "wk_specials", metric: "specialsCreated", target: 18, coins: 400, gems: 12, titleEn: "Forge 18 Specials", titleAr: "اصنع 18 قطعة خاصة" },
  ]);

  function getWeeklyChallenge(date = new Date()) {
    const key = getIsoWeekKey(date);
    const num = Number(key.replace(/[^\d]/g, "")) || 1;
    const base = WEEKLY_POOL[num % WEEKLY_POOL.length];
    return Object.assign({ weekKey: key }, base);
  }

  // Section 60: Generate 3 daily missions STRICTLY from unlocked blockers (highestLevel)
  function generateUnlockedDailyMissions(highestLevel = 1, dateKey = null, blockersList = []) {
    const lvl = Math.max(1, Math.floor(Number(highestLevel) || 1));
    const key = dateKey || new Date().toISOString().slice(0, 10);
    const unlocked = Array.isArray(blockersList) && blockersList.length
      ? blockersList.filter((b) => lvl >= (b.unlockStage || 1))
      : [{ id: "sugar_frost_glass", nameEn: "Sugar Frost Ice", nameAr: "جليد السكر", unlockStage: 1 }];
    const pick = (offset) => unlocked[(lvl + offset + key.charCodeAt(key.length - 1)) % unlocked.length];

    const b1 = unlocked.find((b) => b.id === "sugar_frost_glass") || unlocked[0];
    const b2 = pick(1) || b1;
    return [
      {
        id: `${key}_easy_ice`,
        difficulty: "Easy",
        blockerId: b1.id,
        kind: "clear_blocker",
        target: lvl <= 10 ? 8 : 16,
        progress: 0,
        rewardCoins: 80,
        rewardGems: 2,
        claimed: false,
        titleEn: `Clear ${lvl <= 10 ? 8 : 16} ${b1.nameEn}`,
        titleAr: `أزل ${lvl <= 10 ? 8 : 16} ${b1.nameAr}`,
      },
      {
        id: `${key}_med_win`,
        difficulty: "Medium",
        kind: "win_levels",
        target: 2,
        progress: 0,
        rewardCoins: 140,
        rewardGems: 4,
        claimed: false,
        titleEn: "Win 2 Levels",
        titleAr: "اربح مرحلتين",
      },
      {
        id: `${key}_hard_blocker`,
        difficulty: "Hard",
        blockerId: b2.id,
        kind: "clear_blocker",
        target: lvl <= 10 ? 18 : 28,
        progress: 0,
        rewardCoins: 220,
        rewardGems: 6,
        claimed: false,
        titleEn: `Break ${lvl <= 10 ? 18 : 28} ${b2.nameEn}`,
        titleAr: `حطم ${lvl <= 10 ? 18 : 28} ${b2.nameAr}`,
      },
    ];
  }

  // Section 55: Comeback welcome bonus after >48h absence (once per 7 days)
  function checkComebackBonusEligible(lastSeenMs, lastComebackMs, nowMs = Date.now()) {
    const seen = Number(lastSeenMs || 0);
    if (!seen || seen <= 0) return false;
    const absence = nowMs - seen;
    if (absence < COMEBACK_ABSENCE_MS) return false;
    const prevClaim = Number(lastComebackMs || 0);
    if (prevClaim > 0 && nowMs - prevClaim < COMEBACK_COOLDOWN_MS) return false;
    return true;
  }

  // Section 52: Idempotent reward claim guard (prevents double-grant on rapid taps / retries)
  function tryClaimReward(claimedIdsList, claimId) {
    const id = String(claimId || "").trim();
    const list = Array.isArray(claimedIdsList) ? claimedIdsList.slice() : [];
    if (!id) return { ok: false, reason: "missing_claim_id", claimedIds: list };
    if (list.includes(id)) return { ok: false, reason: "already_claimed", claimedIds: list };
    list.push(id);
    if (list.length > MAX_CLAIMED_IDS_HISTORY) {
      list.splice(0, list.length - MAX_CLAIMED_IDS_HISTORY);
    }
    return { ok: true, claimId: id, claimedIds: list };
  }

  // Section 34: Clock-tamper guard & lightweight save checksum
  function evaluateClockIntegrity(maxSeenTimestamp = 0, nowMs = Date.now()) {
    const maxSeen = Math.max(0, Number(maxSeenTimestamp) || 0);
    const now = Math.max(0, Number(nowMs) || Date.now());
    const tampered = maxSeen > 0 && now + 60_000 < maxSeen;
    return {
      tampered,
      safeNowMs: Math.max(maxSeen, now),
      nextMaxSeen: Math.max(maxSeen, now),
    };
  }

  function computeSaveChecksum(data) {
    const payload = JSON.stringify({
      saveVersion: data?.saveVersion || 4,
      coins: Math.floor(Number(data?.coins || 0)),
      gems: Math.floor(Number(data?.gems || 0)),
      highestStage: Math.floor(Number(data?.highestStage || 1)),
      winStreak: Math.floor(Number(data?.winStreak || 0)),
      claimedCount: Array.isArray(data?.claimedIds) ? data.claimedIds.length : 0,
    });
    let h = 2166136261 >>> 0;
    for (let i = 0; i < payload.length; i++) {
      h ^= payload.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h.toString(16).padStart(8, "0");
  }

  function verifySaveChecksum(data, storedChecksum) {
    if (!storedChecksum) return true; // legacy saves without checksum pass once
    return computeSaveChecksum(data) === String(storedChecksum);
  }

  // Section 44: Evaluate newly earned achievements
  function getNewlyUnlockedAchievements(stats = {}, highestStage = 1, winStreak = 0, alreadyUnlocked = []) {
    const done = new Set(Array.isArray(alreadyUnlocked) ? alreadyUnlocked : []);
    const merged = {
      iceCleared: Number(stats.iceCleared || 0),
      colorBombsCreated: Number(stats.colorBombsCreated || 0),
      bestStreak: Math.max(Number(stats.bestStreak || 0), Number(winStreak || 0)),
      highestStage: Math.max(1, Number(highestStage || 1)),
    };
    const newly = [];
    for (const ach of ACHIEVEMENTS) {
      if (done.has(ach.id)) continue;
      if ((merged[ach.metric] || 0) >= ach.target) {
        newly.push(ach);
      }
    }
    return newly;
  }

  return {
    LEVEL_WIN_COINS_MIN,
    LEVEL_WIN_COINS_MAX,
    STAR_BONUS_COINS,
    DAILY_GIFT_PROGRESSION,
    RESCUE_BASE_PRICE,
    RESCUE_STEP_PRICE,
    STARTER_BUNDLE_PRICE,
    ROYAL_VAULT_BANK_RATE,
    ROYAL_VAULT_CAP,
    SUPER_COLOR_BOMB_STREAK,
    COMEBACK_ABSENCE_MS,
    COMEBACK_COOLDOWN_MS,
    STREAK_CALENDAR_7,
    ACHIEVEMENTS,
    computeLevelWinReward,
    getDailyGiftCoins,
    getStreakCalendarReward,
    getRescueMovePrice,
    getIsoWeekKey,
    getWeeklyChallenge,
    generateUnlockedDailyMissions,
    checkComebackBonusEligible,
    tryClaimReward,
    evaluateClockIntegrity,
    computeSaveChecksum,
    verifySaveChecksum,
    getNewlyUnlockedAchievements,
  };
});
