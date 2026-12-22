const test = require("node:test");
const assert = require("node:assert/strict");
const UI = require("./js/candy/royal-ui-logic.js");

test("10 Avatars & 10 Frames normalize legacy IDs and evaluate unlocks", () => {
  assert.equal(UI.AVATARS_10.length, 10);
  assert.equal(UI.FRAMES_10.length, 10);

  assert.equal(UI.normalizeAvatarId("avatar_1_prince"), "avatar_01");
  assert.equal(UI.normalizeAvatarId("avatar_6_knight"), "avatar_07");
  assert.equal(UI.normalizeAvatarId("avatar_10"), "avatar_10");
  assert.equal(UI.normalizeAvatarId("unknown"), "avatar_01");

  assert.equal(UI.normalizeFrameId("frame_1_joy"), "frame_01");
  assert.equal(UI.normalizeFrameId("frame_weekly_champion"), "frame_10");
  assert.equal(UI.normalizeFrameId("frame_08"), "frame_08");

  const playerLow = { highestStage: 1, weeklyChampionUnlocked: false };
  assert.equal(UI.isFrameUnlocked(UI.getFrameDef("frame_01"), playerLow), true);
  assert.equal(UI.isFrameUnlocked(UI.getFrameDef("frame_02"), playerLow), false);
  assert.equal(UI.isFrameUnlocked(UI.getFrameDef("frame_10"), playerLow), false);

  const playerHigh = { highestStage: 260, weeklyChampionUnlocked: true };
  assert.equal(UI.isFrameUnlocked(UI.getFrameDef("frame_09"), playerHigh), true);
  assert.equal(UI.isFrameUnlocked(UI.getFrameDef("frame_10"), playerHigh), true);
});

test("4-Screen Shop catalog & applyShopPurchase grants currencies, hearts, and new boosters", () => {
  assert.equal(UI.SHOP_TABS.length, 4);
  for (const tab of ["gems", "coins", "hearts", "special"]) {
    assert.equal(UI.SHOP_CATALOG[tab].length, 6);
    assert.equal(UI.SHOP_TABS.find((t) => t.id === tab).img, "./assets/royal_pack/02_screens_transparent/scr_shop_hd.webp");
  }
  assert.equal(UI.normalizeShopTab("boosters"), "special");
  assert.equal(UI.normalizeShopTab("unknown"), "gems");

  const now = 1_700_000_000_000;
  const p = {
    coins: 500,
    gems: 500,
    hearts: 2,
    unlimitedHeartUntil: 0,
    boosters: { hammer: 0, rocket: 0, wrapped: 0, wand: 0 },
  };

  // Insufficient coins check (900 coins > 500)
  const failHearts = UI.applyShopPurchase(p, "hearts_full_refill", now);
  assert.equal(failHearts.ok, false);
  assert.equal(failHearts.reason, "insufficient_coins");

  p.coins = 2000;
  // Basic Boosters (1500 coins -> +3 hammer, +3 wrapped bomb)
  const buyBasic = UI.applyShopPurchase(p, "spec_basic_boosters", now);
  assert.equal(buyBasic.ok, true);
  assert.equal(p.coins, 500);
  assert.equal(p.boosters.hammer, 3);
  assert.equal(p.boosters.wrapped, 3);

  // Feast of Gems IAP (+500 gems)
  const buyGems = UI.applyShopPurchase(p, "gems_feast_500", now);
  assert.equal(buyGems.ok, true);
  assert.equal(p.gems, 1000);

  // Royal Mega Pack (240 gems -> +5000 coins, 1h unlimited hearts, +3 wand)
  const buyMega = UI.applyShopPurchase(p, "spec_royal_mega_pack", now);
  assert.equal(buyMega.ok, true);
  assert.equal(p.gems, 760);
  assert.equal(p.coins, 5500);
  assert.equal(p.hearts, 5);
  assert.equal(p.boosters.wand, 3);
  assert.equal(p.unlimitedHeartUntil, now + 60 * 60 * 1000);
});

test("Lucky Spin wheel computes exact clockwise angle alignment for all 8 slices", () => {
  assert.equal(UI.LUCKY_WHEEL_SLICES.length, 8);
  let cur = 0;
  for (let idx = 0; idx < 8; idx++) {
    const next = UI.computeWheelTargetDeg(cur, idx, 5);
    assert.ok(next > cur + 5 * 360 - 1e-6);
    const mod = ((next % 360) + 360) % 360;
    const expectedCenterAtTop = (mod + idx * 45) % 360;
    assert.ok(Math.abs(expectedCenterAtTop) < 1e-6 || Math.abs(expectedCenterAtTop - 360) < 1e-6);
    cur = next;
  }
});

test("computeBomb3x3Cells detonates 3x3 region within board bounds and respects mask", () => {
  const full = UI.computeBomb3x3Cells(4, 4, 10, 8);
  assert.equal(full.length, 9);

  const corner = UI.computeBomb3x3Cells(0, 0, 10, 8);
  assert.equal(corner.length, 4);

  const mask = Array.from({ length: 10 }, () => Array(8).fill(true));
  mask[3][3] = false;
  mask[5][5] = false;
  const masked = UI.computeBomb3x3Cells(4, 4, 10, 8, mask);
  assert.equal(masked.length, 7);
});

test("Alert badges, Missions, Achievements, Inbox & 10-Language localization work end-to-end", () => {
  const now = Date.UTC(2026, 11, 11, 12, 0, 0);
  const today = "2026-12-11";
  const p = {
    highestStage: 1,
    totalCleared: 1,
    totalMatches: 20,
    winStreak: 2,
    claimedQuests: {},
    claimedAchievements: {},
    claimedInbox: {},
    lastSpinDate: "",
    dailyAdDate: "",
    dailyAdCount: 0,
  };

  const badges = UI.computeAlertBadges(p, now);
  assert.equal(badges.missions, true);
  assert.equal(badges.achievements, false);
  assert.equal(badges.inbox, true);
  assert.equal(badges.luckySpin, true);
  assert.equal(badges.shop, true);

  // Claim all missions & inbox & spin & ads -> alerts clear
  p.claimedQuests = { q_clear_1: true, q_match_15: true, q_streak_2: true };
  p.claimedInbox = { mail_welcome_gift: true, mail_booster_pack: true, mail_heart_care: true };
  p.lastSpinDate = today;
  p.dailyAdDate = today;
  p.dailyAdCount = 3;

  const clearedBadges = UI.computeAlertBadges(p, now);
  assert.equal(clearedBadges.missions, false);
  assert.equal(clearedBadges.inbox, false);
  assert.equal(clearedBadges.luckySpin, false);
  assert.equal(clearedBadges.dailyGift, true);
  p.lastDailyClaim = today;
  assert.equal(UI.computeAlertBadges(p, now).dailyGift, false);
  assert.equal(clearedBadges.shop, false);

  assert.equal(UI.LANGUAGES_10.length, 10);
  assert.equal(UI.isRtlLanguage("ar"), true);
  assert.equal(UI.isRtlLanguage("en"), false);
  assert.equal(UI.t("ar", "play"), "العب");
  assert.equal(UI.t("ar", "mail"), "البريد الملكي");
  assert.equal(UI.t("en", "play"), "PLAY");
  assert.equal(UI.glyphFileForChar("A"), "font_A.png");
  assert.equal(UI.glyphFileForChar("+"), "font_plus.png");
  assert.equal(UI.glyphFileForChar(" "), null);
});
