/* ============================================================================
 * Candy Magic Royale — Rewarded Video Ad Service Adapter (Opt-In Only)
 * Covers Section 28: graceful web mock fallback, Capacitor AdMob ready.
 * Never shows forced interstitial ads mid-level.
 * ========================================================================== */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.CMRAdService = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const PLACEMENTS = Object.freeze({
    RESCUE_MOVES: "rescue_extra_5_moves",
    FREE_HEART_REFILL: "free_heart_refill",
    DOUBLE_DAILY_GIFT: "double_daily_gift",
    EXTRA_LUCKY_SPIN: "extra_lucky_spin",
  });

  let activeRequest = false;
  const attemptRescueUsed = new Set();

  function hasNativeAdMob() {
    return typeof window !== "undefined" && Boolean(window.Capacitor?.Plugins?.AdMob?.showRewardVideoAd);
  }

  function buildClaimId(placement, contextKey = "") {
    return `ad_${placement}_${contextKey || Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function canUseRescueAd(attemptKey) {
    return !attemptRescueUsed.has(String(attemptKey || "default"));
  }

  async function showRewardedAd(placement, options = {}) {
    if (activeRequest) {
      return { rewarded: false, reason: "ad_busy", placement };
    }
    const valid = Object.values(PLACEMENTS).includes(placement);
    if (!valid) {
      return { rewarded: false, reason: "invalid_placement", placement };
    }
    if (placement === PLACEMENTS.RESCUE_MOVES && options.attemptKey) {
      if (!canUseRescueAd(options.attemptKey)) {
        return { rewarded: false, reason: "rescue_already_used", placement };
      }
    }

    activeRequest = true;
    try {
      let rewarded = false;
      let provider = "web_preview_fallback";

      if (hasNativeAdMob()) {
        provider = "capacitor_admob";
        const res = await window.Capacitor.Plugins.AdMob.showRewardVideoAd();
        rewarded = Boolean(res && (res.amount > 0 || res.rewarded !== false));
      } else if (typeof options.onPreviewPrompt === "function") {
        rewarded = await options.onPreviewPrompt(placement);
      } else {
        // Short graceful web preview delay so players feel an opt-in reward beat
        await new Promise((r) => setTimeout(r, Math.max(0, Number(options.previewDelayMs ?? 350))));
        rewarded = true;
      }

      if (rewarded && placement === PLACEMENTS.RESCUE_MOVES && options.attemptKey) {
        attemptRescueUsed.add(String(options.attemptKey));
      }

      return {
        rewarded,
        provider,
        placement,
        claimId: rewarded ? buildClaimId(placement, options.contextKey) : null,
      };
    } catch (err) {
      return { rewarded: false, reason: String(err?.message || "ad_error"), placement };
    } finally {
      activeRequest = false;
    }
  }

  function resetAttemptRescue(attemptKey) {
    if (attemptKey) attemptRescueUsed.delete(String(attemptKey));
    else attemptRescueUsed.clear();
  }

  return {
    PLACEMENTS,
    hasNativeAdMob,
    canUseRescueAd,
    showRewardedAd,
    resetAttemptRescue,
  };
});
