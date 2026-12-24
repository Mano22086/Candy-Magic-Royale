/* ============================================================================
 * Candy Magic Royale — Master Core Pure Logic (Audio, Rubber-Band, Real Sync)
 * Pure UMD module usable in both browser (window.CMRMasterCore) & Node tests.
 * ========================================================================== */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.CMRMasterCore = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  // Section 15: Ascending Pentatonic Cascade Pitch Multipliers
  const PENTATONIC_SCALE = Object.freeze([1.0, 1.122, 1.26, 1.498, 1.682, 2.0]);

  // Section 15: Per-sound playback cooldown (40-60ms) to stop clipping in cascades
  const DEFAULT_SFX_COOLDOWN_MS = 50;

  // Section 22: Road Chest milestone interval (15, 30, 45, 60...)
  const ROAD_CHEST_INTERVAL = 15;

  // Section 7: Kinematic gravity constants
  const PHYSICS = Object.freeze({
    GRAVITY: 3800,
    MAX_FALL_VEL: 1400,
    LAND_SQUASH_DIV: 5000,
    LAND_SQUASH_CAP: 0.22,
    SPRING_AMP_DEG: 12,
    SPRING_ZETA: 7,
    SPRING_OMEGA: 28,
  });

  function getCascadePitchMultiplier(combo = 1) {
    const idx = Math.max(0, Math.min(PENTATONIC_SCALE.length - 1, Math.floor(Number(combo) || 1) - 1));
    return PENTATONIC_SCALE[idx];
  }

  function createSoundCooldownGate(cooldownMs = DEFAULT_SFX_COOLDOWN_MS) {
    const lastPlayed = new Map();
    const minGap = Math.max(30, Number(cooldownMs) || DEFAULT_SFX_COOLDOWN_MS);
    return {
      canPlay(key, nowMs = Date.now()) {
        const k = String(key || "sfx");
        const prev = lastPlayed.get(k);
        if (prev !== undefined && nowMs - prev < minGap) {
          return false;
        }
        lastPlayed.set(k, nowMs);
        return true;
      },
      reset() {
        lastPlayed.clear();
      },
    };
  }

  // Section 7: Landing squash factor sy = 1 - min(0.22, v/5000)
  function computeLandingSquash(velocityPxPerSec) {
    const v = Math.max(0, Math.abs(Number(velocityPxPerSec) || 0));
    const amt = Math.min(PHYSICS.LAND_SQUASH_CAP, v / PHYSICS.LAND_SQUASH_DIV);
    return {
      sy: Number((1 - amt).toFixed(4)),
      sx: Number((1 + amt * 0.68).toFixed(4)),
    };
  }

  // Section 11: Hidden loss-streak rubber-banding (5-8+ consecutive fails gently tilt RNG)
  function computeRubberBandAssist(failCount = 0) {
    const n = Math.max(0, Math.floor(Number(failCount) || 0));
    if (n < 5) {
      return { active: false, goalColorBoost: 0, extraSpecialChance: 0, failCount: n };
    }
    const tier = Math.min(4, n - 4); // 5->1, 6->2, 7->3, 8+->4
    return {
      active: true,
      goalColorBoost: Number((tier * 0.045).toFixed(3)),
      extraSpecialChance: Number((tier * 0.025).toFixed(3)),
      failCount: n,
    };
  }

  // Section 16: Safe quit rule — no heart deducted before player makes Move 1
  function shouldDeductHeartOnQuit(movesUsed = 0, stageCleared = false) {
    if (stageCleared) return false;
    return Math.max(0, Math.floor(Number(movesUsed) || 0)) > 0;
  }

  // Section 22: Road Chests at stages 15, 30, 45, 60...
  function isRoadChestMilestone(stageNum) {
    const s = Math.floor(Number(stageNum) || 0);
    return s >= ROAD_CHEST_INTERVAL && s % ROAD_CHEST_INTERVAL === 0;
  }

  function getRoadChestReward(stageNum) {
    const s = Math.max(ROAD_CHEST_INTERVAL, Math.floor(Number(stageNum) || ROAD_CHEST_INTERVAL));
    const tier = Math.max(1, Math.floor(s / ROAD_CHEST_INTERVAL));
    return {
      stage: s,
      coins: 150 + tier * 50,
      gems: 5 + Math.min(15, tier * 2),
      hammer: tier % 2 === 1 ? 1 : 0,
      rocket: 1,
      wrapped: tier % 2 === 0 ? 1 : 0,
      unlimitedHeartMinutes: tier % 3 === 0 ? 15 : 0,
    };
  }

  function computeTotalStars(starsByStage = {}) {
    if (!starsByStage || typeof starsByStage !== "object") return 0;
    let total = 0;
    for (const v of Object.values(starsByStage)) {
      const n = Math.floor(Number(v) || 0);
      if (n > 0) total += Math.min(3, n);
    }
    return total;
  }

  // Section 22: Strictly REAL player leaderboard sorting (NO bots ever!)
  function sortRealLeaderboard(entries = [], myUid = null, limitCount = 50) {
    const seen = new Set();
    const clean = [];
    for (const raw of Array.isArray(entries) ? entries : []) {
      if (!raw || typeof raw !== "object") continue;
      if (raw.isBot || raw.isFake) continue;
      const uid = String(raw.uid || (raw.isMe ? "__me__" : "")).trim();
      if (!uid || seen.has(uid)) continue;
      seen.add(uid);
      clean.push({
        uid,
        name: String(raw.name || "Royal Hero").trim().slice(0, 28) || "Royal Hero",
        avatarId: String(raw.avatarId || "avatar_01"),
        highestLevel: Math.max(1, Math.floor(Number(raw.highestLevel ?? raw.highestStage ?? 1) || 1)),
        totalStars: Math.max(0, Math.floor(Number(raw.totalStars ?? 0) || 0)),
        totalScore: Math.max(0, Math.floor(Number(raw.totalScore ?? raw.weeklyLeagueScore ?? 0) || 0)),
        isMe: Boolean(raw.isMe || (myUid && uid === String(myUid))),
      });
    }
    clean.sort((a, b) => {
      if (b.highestLevel !== a.highestLevel) return b.highestLevel - a.highestLevel;
      if (b.totalStars !== a.totalStars) return b.totalStars - a.totalStars;
      return b.totalScore - a.totalScore;
    });
    return clean.slice(0, Math.max(1, Math.floor(Number(limitCount) || 50)));
  }

  // Section 22: Group overlapping real player map pins by stage into a single "+N" cluster
  function groupMapPinsByStage(entries = [], maxLevelVisible = Infinity) {
    const groups = new Map();
    for (const raw of Array.isArray(entries) ? entries : []) {
      if (!raw || raw.isBot || raw.isFake || raw.isMe) continue;
      const lvl = Math.max(1, Math.floor(Number(raw.highestLevel ?? raw.highestStage ?? 1) || 1));
      if (lvl > maxLevelVisible) continue;
      if (!groups.has(lvl)) groups.set(lvl, []);
      groups.get(lvl).push(raw);
    }
    const result = [];
    for (const [level, members] of groups.entries()) {
      result.push({
        level,
        lead: members[0],
        count: members.length,
        extraCount: Math.max(0, members.length - 1),
      });
    }
    return result;
  }

  // Section 22: Cloud/local merge where highest progress wins & roadChestsClaimed is unioned
  function mergeHighestProgressArrays(localArr = [], cloudArr = []) {
    const set = new Set();
    for (const x of Array.isArray(localArr) ? localArr : []) {
      const n = Math.floor(Number(x) || 0);
      if (n > 0) set.add(n);
    }
    for (const x of Array.isArray(cloudArr) ? cloudArr : []) {
      const n = Math.floor(Number(x) || 0);
      if (n > 0) set.add(n);
    }
    return Array.from(set).sort((a, b) => a - b);
  }

  // Section 11: Sugar Crush & Score formula helpers
  function computeStarThresholdsFromBase(baseTarget = 1000) {
    const b = Math.max(100, Number(baseTarget) || 1000);
    return [
      Math.round(b * 0.4),
      Math.round(b * 0.75),
      Math.round(b * 1.1),
    ];
  }

  // Section 13: Combo praise banner selector
  function getRoyalComboBanner(combo = 1) {
    const c = Math.max(1, Math.floor(Number(combo) || 1));
    if (c >= 6) return "DIVINE!";
    if (c === 5) return "DELICIOUS!";
    if (c === 4) return "TASTY!";
    if (c === 3) return "SWEET!";
    return "";
  }

  return {
    PENTATONIC_SCALE,
    DEFAULT_SFX_COOLDOWN_MS,
    ROAD_CHEST_INTERVAL,
    PHYSICS,
    getCascadePitchMultiplier,
    createSoundCooldownGate,
    computeLandingSquash,
    computeRubberBandAssist,
    shouldDeductHeartOnQuit,
    isRoadChestMilestone,
    getRoadChestReward,
    computeTotalStars,
    sortRealLeaderboard,
    groupMapPinsByStage,
    mergeHighestProgressArrays,
    computeStarThresholdsFromBase,
    getRoyalComboBanner,
  };
});
