/* Candy Magic Royale — Royal Candy Kingdom Application Controller
 * Full mobile-first Match-3 experience using ONLY assets in public/:
 * - Splash Screen, Seamless Infinite Scroll Map (1..1200), 8x8 Gameplay Board
 * - Stage 1 Hand-Swipe Tutorial, Pre-Level Boosters, Royal Victory & Out of Moves
 * - Editable Profile (6 Avatars + live Map Pin), 5-Tab Royal Shop, Royal Events & Lucky Wheel
 * - 05:00 Heart Regen + Infinite Hearts, EN/AR i18n (RTL), 45 Audio Tracks, Non-Intrusive Ads
 */
(() => {
  "use strict";

  const Core = window.CandyKingdomCore;
  const AudioMgr = window.CandyKingdomAudio;
  if (!Core || !AudioMgr) return;

  const SAVE_KEY = "ck_royal_candy_save_v1";
  const LEVELS_PER_CHAPTER = 20;

  // Complete EN / AR dictionary (merged at runtime with /08_config/en.json & /08_config/ar.json)
  const I18N = {
    en: {
      title: "Candy Magic Royale",
      play: "PLAY",
      shop: "ROYAL SHOP",
      events: "ROYAL EVENTS",
      profile: "EDIT PROFILE",
      lives_full: "LIVES",
      out_of_moves: "OUT OF MOVES!",
      victory: "ROYAL VICTORY!",
      watch_ad: "Watch Ad",
      watch_ad_short: "Watch Ad",
      guest: "Guest",
      nav_play: "Play",
      nav_shop: "Shop",
      nav_events: "Events",
      nav_profile: "Profile",
      nav_settings: "Settings",
      score_label: "Score",
      moves_label: "Moves",
      target_label: "Target",
      booster_hammer: "Hammer",
      booster_wand: "Wand",
      booster_glove: "Swap",
      target_goals: "Target Goals",
      select_boosters: "Select Boosters",
      next_level: "NEXT LEVEL",
      back_to_map: "BACK TO MAP",
      plus_5_moves: "+5 MOVES",
      try_again: "TRY AGAIN",
      player_name: "NAME",
      select_avatar: "SELECT AVATAR",
      map_pin_label: "Map Pin",
      level_short: "Level",
      coins_short: "Coins",
      stars_short: "Stars",
      save_profile: "SAVE PROFILE",
      event_spin_title: "DAILY LUCKY SPIN",
      event_cup_title: "STAR CUP CHAMPION",
      event_treasure_title: "TREASURE HUNT",
      spin_now: "SPIN NOW",
      unlimited_hearts: "Unlimited Hearts Packs",
      audio_sound: "Sound Effects (45 Tracks)",
      language_label: "Language",
      account_label: "Account",
      restart_level: "Restart Current Level",
      back_to_splash: "Return to Title Screen",
      level_prefix: "LEVEL",
      tutorial_swipe: "Swipe to match 3 Strawberries!",
      skip: "Skip",
      cancel: "Cancel",
      tab_bundles: "Bundles",
      tab_hearts: "Hearts",
      tab_coins_gems: "Coins & Gems",
      tab_coins_boosters: "Coins Boosters",
      tab_gem_vault: "Rare Gem Vault",
      owned: "Owned",
      free_ad_coins: "Free +100 Coins",
      free_ad_heart: "Free +1 Heart",
      free_ad_booster: "Free Random Booster",
      refill_full_hearts: "Refill Full Hearts",
      full: "FULL",
      infinite: "UNLIMITED",
      hearts_regen_hint: "Next heart regenerates in",
      hearts_full_hint: "All 5 Royal Hearts are full!",
      oom_sub: "So close! Keep playing with +5 Moves!",
      watch_ad_double: "Watch Ad · ×2 Coins",
      watch_ad_5_moves: "WATCH AD (+5 MOVES)",
      ad_optional_copy: "Optional short preview — zero forced popups!",
      ad_watch_claim: "Watch & Claim Reward",
      ad_watching: "Watching Preview...",
      not_enough_coins: "Not enough Coins!",
      not_enough_gems: "Not enough Rare Gems!",
      no_hearts: "No Hearts left! Refill or Watch Ad.",
      purchased: "Purchased!",
      profile_saved: "Profile & Map Pin updated!",
      shuffling: "No moves left — Shuffling Candies!",
      armed_hammer: "Tap any candy or obstacle to smash with Hammer!",
      armed_wand: "Tap any tile to blast full Row & Column with Magic Wand!",
      armed_glove: "Tap two adjacent candies to swap freely!",
      combo_words: ["SWEET!", "TASTY!", "DELICIOUS!", "DIVINE!", "ROYAL!"],
      vip_crown_active: "👑 VIP Crown",
    },
    ar: {
      title: "كاندي ماجيك رويال",
      play: "العب",
      shop: "المتجر الملكي",
      events: "الفاعليات",
      profile: "تعديل البروفايل",
      lives_full: "القلوب",
      out_of_moves: "انتهت الحركات!",
      victory: "فوز ملكي!",
      watch_ad: "شاهد إعلان",
      watch_ad_short: "إعلان",
      guest: "ضيف",
      nav_play: "العب",
      nav_shop: "المتجر",
      nav_events: "الفاعليات",
      nav_profile: "البروفايل",
      nav_settings: "الإعدادات",
      score_label: "النقاط",
      moves_label: "الحركات",
      target_label: "الهدف",
      booster_hammer: "مطرقة",
      booster_wand: "عصا",
      booster_glove: "تبديل",
      target_goals: "أهداف المرحلة",
      select_boosters: "اختر المعززات",
      next_level: "المرحلة التالية",
      back_to_map: "العودة للخريطة",
      plus_5_moves: "+5 حركات",
      try_again: "حاول مجدداً",
      player_name: "الاسم",
      select_avatar: "اختر الصورة الرمزية",
      map_pin_label: "أيقونة الخريطة",
      level_short: "المرحلة",
      coins_short: "عملات",
      stars_short: "نجوم",
      save_profile: "حفظ البروفايل",
      event_spin_title: "عجلة الحظ اليومية",
      event_cup_title: "كأس النجوم الملكي",
      event_treasure_title: "رحلة الكنز",
      spin_now: "دور الآن",
      unlimited_hearts: "باقات القلوب اللانهائية",
      audio_sound: "المؤثرات الصوتية (45 صوتاً)",
      language_label: "اللغة",
      account_label: "الحساب",
      restart_level: "إعادة المرحلة الحالية",
      back_to_splash: "العودة لشاشة البداية",
      level_prefix: "مرحلة",
      tutorial_swipe: "اسحب لمطابقة 3 حبات فراولة!",
      skip: "تخطي",
      cancel: "إلغاء",
      tab_bundles: "الباقات",
      tab_hearts: "القلوب",
      tab_coins_gems: "العملات والجواهر",
      tab_coins_boosters: "معززات العملات",
      tab_gem_vault: "خزنة الجواهر",
      owned: "مملوك",
      free_ad_coins: "+100 عملة مجاناً",
      free_ad_heart: "+1 قلب مجاناً",
      free_ad_booster: "معزز مجاني عشوائي",
      refill_full_hearts: "تعبئة كل القلوب",
      full: "ممتلئ",
      infinite: "لا نهائي",
      hearts_regen_hint: "القلب القادم خلال",
      hearts_full_hint: "جميع القلوب الملكية ممتلئة!",
      oom_sub: "أنت قريب جداً! أكمل بـ +5 حركات!",
      watch_ad_double: "شاهد إعلان · ×2 عملات",
      watch_ad_5_moves: "شاهد إعلان (+5 حركات)",
      ad_optional_copy: "معاينة اختيارية قصيرة — بدون إعلانات إجبارية!",
      ad_watch_claim: "شاهد واستلم المكافأة",
      ad_watching: "جاري العرض...",
      not_enough_coins: "العملات غير كافية!",
      not_enough_gems: "الجواهر النادرة غير كافية!",
      no_hearts: "لا توجد قلوب! قم بالتعبئة أو شاهد إعلاناً.",
      purchased: "تم الشراء بنجاح!",
      profile_saved: "تم تحديث البروفايل وأيقونة الخريطة!",
      shuffling: "لا توجد حركات — جاري خلط الحلوى!",
      armed_hammer: "اضغط على أي قطعة لتحطيمها بالمطرقة!",
      armed_wand: "اضغط على أي مربع لتفجير صف وعمود بالكامل!",
      armed_glove: "اضغط على قطعتين متجاورتين لتبديلهما مجاناً!",
      combo_words: ["رائع!", "لذيذ!", "مذهل!", "ساحر!", "ملكي!"],
      vip_crown_active: "👑 تاج VIP",
    },
  };

  // ---- Application State ----
  let player = loadPlayerState();
  let shopConfig = cloneShopConfig(Core.DEFAULT_SHOP_CONFIG);
  let activeScreen = "title"; // "title" | "map" | "playing"
  let currentChapter = Math.floor((player.currentLevel - 1) / LEVELS_PER_CHAPTER);
  let activeShopTab = "coins_boosters";
  let pendingLevelNumber = player.currentLevel;
  let pendingLevelData = null;
  let preLevelSelection = new Set(); // "rocket" | "bomb" | "rainbow_lollipop"
  let profileDraftAvatarId = player.avatarId;
  let wheelRotationDeg = 0;
  let wheelSpinning = false;
  let pendingAdContext = null;
  let adWatching = false;
  let toastTimer = null;

  // Gameplay state
  let levelData = null;
  let grid = null;
  let score = 0;
  let movesLeft = 24;
  let targets = [];
  let isBusy = false;
  let selectedCell = null;
  let armedBooster = null; // null | "hammer" | "magic_wand" | "swap_glove"
  let pointerDragStart = null;
  let idleHintTimer = null;
  let lastVictoryRewardCoins = 0;
  let victoryAdDoubled = false;
  let gameEnded = false;

  // Cached DOM references
  const $ = (id) => document.getElementById(id);
  const el = {
    body: document.body,
    splashScreen: $("splashScreen"),
    mapScreen: $("mapScreen"),
    gameScreen: $("gameScreen"),
    splashLangBtn: $("splashLangBtn"),
    splashMuteBtn: $("splashMuteBtn"),
    splashPlayBtn: $("splashPlayBtn"),
    splashPlayLabel: $("splashPlayLabel"),
    loginGoogleBtn: $("loginGoogleBtn"),
    loginFacebookBtn: $("loginFacebookBtn"),
    loginGuestBtn: $("loginGuestBtn"),
    loginGuestLabel: $("loginGuestLabel"),

    hudHeartsBtn: $("hudHeartsBtn"),
    hudCoinsBtn: $("hudCoinsBtn"),
    hudGemsBtn: $("hudGemsBtn"),
    mapHeartsVal: $("mapHeartsVal"),
    mapHeartsTimer: $("mapHeartsTimer"),
    mapCoinsVal: $("mapCoinsVal"),
    mapGemsVal: $("mapGemsVal"),
    mapLangBtn: $("mapLangBtn"),
    mapBrandTitle: $("mapBrandTitle"),
    mapRealmSubtitle: $("mapRealmSubtitle"),
    mapViewport: $("mapViewport"),
    mapCanvas: $("mapCanvas"),
    mapPathSvg: $("mapPathSvg"),
    mapNodesLayer: $("mapNodesLayer"),
    mapPrevChapterBtn: $("mapPrevChapterBtn"),
    mapChapterBadge: $("mapChapterBadge"),
    mapNextChapterBtn: $("mapNextChapterBtn"),
    mapJumpCurrentBtn: $("mapJumpCurrentBtn"),
    mapJumpLabel: $("mapJumpLabel"),
    navPlayBtn: $("navPlayBtn"),
    navShopBtn: $("navShopBtn"),
    navEventsBtn: $("navEventsBtn"),
    navProfileBtn: $("navProfileBtn"),
    navSettingsBtn: $("navSettingsBtn"),
    navAvatarImg: $("navAvatarImg"),

    gameBackMapBtn: $("gameBackMapBtn"),
    gameStageTitle: $("gameStageTitle"),
    gameMuteBtn: $("gameMuteBtn"),
    gameSettingsBtn: $("gameSettingsBtn"),
    gameScoreVal: $("gameScoreVal"),
    gameStarBarFill: $("gameStarBarFill"),
    gameMovesVal: $("gameMovesVal"),
    gameTargetsList: $("gameTargetsList"),
    activeBoosterBanner: $("activeBoosterBanner"),
    activeBoosterText: $("activeBoosterText"),
    cancelBoosterBtn: $("cancelBoosterBtn"),
    boardGrid: $("boardGrid"),
    boardFxLayer: $("boardFxLayer"),
    comboBanner: $("comboBanner"),
    tutorialLayer: $("tutorialLayer"),
    tutorialText: $("tutorialText"),
    tutorialSkipBtn: $("tutorialSkipBtn"),
    tutorialRing: $("tutorialRing"),
    tutorialHand: $("tutorialHand"),
    boosterHammerBtn: $("boosterHammerBtn"),
    boosterWandBtn: $("boosterWandBtn"),
    boosterGloveBtn: $("boosterGloveBtn"),
    gameWatchAdBtn: $("gameWatchAdBtn"),
    countHammer: $("countHammer"),
    countWand: $("countWand"),
    countGlove: $("countGlove"),

    preLevelModal: $("preLevelModal"),
    preLevelTitle: $("preLevelTitle"),
    preLevelGoals: $("preLevelGoals"),
    preLevelBoosters: $("preLevelBoosters"),
    preLevelPlayBtn: $("preLevelPlayBtn"),

    victoryModal: $("victoryModal"),
    vStar1: $("vStar1"),
    vStar2: $("vStar2"),
    vStar3: $("vStar3"),
    victoryScoreLine: $("victoryScoreLine"),
    victoryCoinsVal: $("victoryCoinsVal"),
    victoryGemsVal: $("victoryGemsVal"),
    victoryDoubleAdBtn: $("victoryDoubleAdBtn"),
    victoryDoubleLabel: $("victoryDoubleLabel"),
    victoryNextBtn: $("victoryNextBtn"),
    victoryMapBtn: $("victoryMapBtn"),

    outOfMovesModal: $("outOfMovesModal"),
    oomSubtitle: $("oomSubtitle"),
    oomGemReviveBtn: $("oomGemReviveBtn"),
    oomWatchAdBtn: $("oomWatchAdBtn"),
    oomWatchAdLabel: $("oomWatchAdLabel"),
    oomTryAgainBtn: $("oomTryAgainBtn"),

    profileModal: $("profileModal"),
    profileNameInput: $("profileNameInput"),
    profileAvatarGrid: $("profileAvatarGrid"),
    profilePinPreviewImg: $("profilePinPreviewImg"),
    profileVipTag: $("profileVipTag"),
    profileStatLevel: $("profileStatLevel"),
    profileStatCoins: $("profileStatCoins"),
    profileStatStars: $("profileStatStars"),
    saveProfileBtn: $("saveProfileBtn"),

    shopModal: $("shopModal"),
    shopCoinsVal: $("shopCoinsVal"),
    shopHeartsVal: $("shopHeartsVal"),
    shopGemsVal: $("shopGemsVal"),
    shopTabsBar: $("shopTabsBar"),
    shopContentArea: $("shopContentArea"),

    eventsModal: $("eventsModal"),
    eventSpinSub: $("eventSpinSub"),
    openLuckyWheelBtn: $("openLuckyWheelBtn"),
    eventCupSub: $("eventCupSub"),
    claimStarCupBtn: $("claimStarCupBtn"),
    eventCupBtnLabel: $("eventCupBtnLabel"),
    eventTreasureSub: $("eventTreasureSub"),
    treasureKeysFill: $("treasureKeysFill"),
    claimTreasureBtn: $("claimTreasureBtn"),
    treasureBtnLabel: $("treasureBtnLabel"),

    luckyWheelModal: $("luckyWheelModal"),
    luckyWheelDisc: $("luckyWheelDisc"),
    wheelStatusText: $("wheelStatusText"),
    spinWheelBtn: $("spinWheelBtn"),
    buyExtraSpinBtn: $("buyExtraSpinBtn"),
    extraSpinLabel: $("extraSpinLabel"),

    livesModal: $("livesModal"),
    livesHeartsRow: $("livesHeartsRow"),
    livesCountText: $("livesCountText"),
    livesTimerText: $("livesTimerText"),
    refillCoinsBtn: $("refillCoinsBtn"),
    refillCoinsLabel: $("refillCoinsLabel"),
    refillAdBtn: $("refillAdBtn"),
    refillAdLabel: $("refillAdLabel"),
    openInfiniteHeartsShopBtn: $("openInfiniteHeartsShopBtn"),

    settingsModal: $("settingsModal"),
    settingsMuteToggleBtn: $("settingsMuteToggleBtn"),
    settingsLangToggleBtn: $("settingsLangToggleBtn"),
    settingsAccountVal: $("settingsAccountVal"),
    settingsRestartLevelBtn: $("settingsRestartLevelBtn"),
    settingsBackToSplashBtn: $("settingsBackToSplashBtn"),

    rewardedAdModal: $("rewardedAdModal"),
    adRewardSummary: $("adRewardSummary"),
    adStatusCopy: $("adStatusCopy"),
    adProgressFill: $("adProgressFill"),
    adStartWatchBtn: $("adStartWatchBtn"),
    adStartWatchLabel: $("adStartWatchLabel"),

    toast: $("toast"),
  };

  // ---- Utilities ----
  function cloneShopConfig(cfg) {
    return JSON.parse(JSON.stringify(cfg));
  }

  function t(key) {
    const lang = player.lang === "ar" ? "ar" : "en";
    return I18N[lang][key] ?? I18N.en[key] ?? key;
  }

  function isAr() {
    return player.lang === "ar";
  }

  function loadPlayerState() {
    const fallback = Core.createDefaultPlayerState();
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        ...fallback,
        ...parsed,
        boosters: { ...fallback.boosters, ...(parsed.boosters || {}) },
        starsByLevel: { ...(parsed.starsByLevel || {}) },
      };
    } catch (_) {
      return fallback;
    }
  }

  function savePlayerState() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(player));
    } catch (_) {}
  }

  function getAvatarById(id) {
    return Core.AVATARS.find((a) => a.id === id) || Core.AVATARS[0];
  }

  function showToast(msg) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.classList.remove("is-show");
    }, 2400);
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // ---- Config Loading (/08_config/en.json, ar.json, shop_catalog.json) ----
  async function loadExternalConfigs() {
    try {
      const [enRes, arRes, shopRes] = await Promise.all([
        fetch("/08_config/en.json").catch(() => null),
        fetch("/08_config/ar.json").catch(() => null),
        fetch("/08_config/shop_catalog.json").catch(() => null),
      ]);
      if (enRes && enRes.ok) {
        const enJson = await enRes.json();
        Object.assign(I18N.en, enJson);
      }
      if (arRes && arRes.ok) {
        const arJson = await arRes.json();
        Object.assign(I18N.ar, arJson);
      }
      if (shopRes && shopRes.ok) {
        const rawShop = await shopRes.json();
        // Sync infiniteHearts pricing from shop_catalog.json while preserving exact Coins Boosters & Rare Gem Vault rules
        if (Array.isArray(rawShop.infiniteHearts) && rawShop.infiniteHearts.length >= 3) {
          shopConfig.infiniteHearts = shopConfig.infiniteHearts.map((item) => {
            const match = rawShop.infiniteHearts.find((x) => x.id === item.id);
            return match ? { ...item, durationHours: match.durationHours, priceUsd: match.priceUsd } : item;
          });
        }
      }
    } catch (_) {}
    applyLanguageToUI();
  }

  // ---- Language & Audio UI Sync ----
  function applyLanguageToUI() {
    const lang = isAr() ? "ar" : "en";
    document.documentElement.lang = lang;
    document.documentElement.dir = isAr() ? "rtl" : "ltr";

    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      if (key) node.textContent = t(key);
    });

    el.splashPlayLabel.textContent = t("play");
    el.loginGuestLabel.textContent = t("guest");
    el.splashLangBtn.textContent = isAr() ? "EN" : "AR";
    el.mapLangBtn.textContent = isAr() ? "EN" : "AR";
    el.mapBrandTitle.textContent = t("title");
    el.tutorialText.textContent = t("tutorial_swipe");
    el.tutorialSkipBtn.textContent = t("skip");
    el.cancelBoosterBtn.textContent = t("cancel");
    el.oomSubtitle.textContent = t("oom_sub");
    el.victoryDoubleLabel.textContent = t("watch_ad_double");
    el.oomWatchAdLabel.textContent = t("watch_ad_5_moves");
    el.adStatusCopy.textContent = t("ad_optional_copy");
    el.adStartWatchLabel.textContent = t("ad_watch_claim");
    el.refillCoinsLabel.textContent = `${t("refill_full_hearts")} · 🪙 150`;
    el.refillAdLabel.textContent = `${t("watch_ad")} (${isAr() ? "+1 قلب" : "+1 Heart"})`;
    el.extraSpinLabel.textContent = isAr() ? "دورة إضافية · 💎 10" : "Extra Spin · 💎 10";

    if (levelData) {
      el.gameStageTitle.textContent = `${t("level_prefix")} ${levelData.level}`;
    }

    syncMuteButtons();
    syncAccountButtons();
    updateMapHudAndHeader();
    renderMapChapter();
    if (!el.shopModal.classList.contains("hidden")) {
      renderShopModal();
    }
    if (!el.eventsModal.classList.contains("hidden")) {
      renderEventsModal();
    }
    if (!el.livesModal.classList.contains("hidden")) {
      renderLivesModal();
    }
  }

  function toggleLanguage() {
    player.lang = isAr() ? "en" : "ar";
    AudioMgr.play("ui_click");
    savePlayerState();
    applyLanguageToUI();
  }

  function syncMuteButtons() {
    AudioMgr.setMuted(Boolean(player.muted));
    const icon = player.muted ? "🔇" : "🔊";
    el.splashMuteBtn.textContent = icon;
    el.gameMuteBtn.textContent = icon;
    el.settingsMuteToggleBtn.textContent = player.muted ? (isAr() ? "مغلق 🔇" : "OFF 🔇") : (isAr() ? "مفعل 🔊" : "ON 🔊");
  }

  function toggleMute() {
    player.muted = !player.muted;
    savePlayerState();
    syncMuteButtons();
    if (!player.muted) AudioMgr.play("ui_click");
  }

  function syncAccountButtons() {
    [el.loginGoogleBtn, el.loginFacebookBtn, el.loginGuestBtn].forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.account === player.accountType);
    });
    const labels = {
      google: "Google",
      facebook: "Facebook",
      guest: t("guest"),
    };
    el.settingsAccountVal.textContent = labels[player.accountType] || t("guest");
  }

  // ---- Screen Navigation ----
  function showScreen(screen) {
    activeScreen = screen;
    el.body.dataset.state = screen;
    el.splashScreen.classList.toggle("hidden", screen !== "title");
    el.mapScreen.classList.toggle("hidden", screen !== "map");
    el.gameScreen.classList.toggle("hidden", screen !== "playing");
    el.settingsRestartLevelBtn.classList.toggle("hidden", screen !== "playing");

    if (screen === "map") {
      currentChapter = Math.floor((player.currentLevel - 1) / LEVELS_PER_CHAPTER);
      updateMapHudAndHeader();
      renderMapChapter(true);
    }
  }

  function openModal(modalEl) {
    if (!modalEl) return;
    modalEl.classList.remove("hidden");
    AudioMgr.play("modal_open");
  }

  function closeModal(modalEl) {
    if (!modalEl) return;
    modalEl.classList.add("hidden");
    AudioMgr.play("modal_close");
  }

  function closeAllModals() {
    [
      el.preLevelModal,
      el.victoryModal,
      el.outOfMovesModal,
      el.profileModal,
      el.shopModal,
      el.eventsModal,
      el.luckyWheelModal,
      el.livesModal,
      el.settingsModal,
      el.rewardedAdModal,
    ].forEach((m) => m && m.classList.add("hidden"));
  }

  // ---- 1-Second Heart Regen & HUD Sync ----
  function syncResourcesTick() {
    const res = Core.syncHeartRegen(player, Date.now());
    player = res.player;
    updateMapHudAndHeader(res);
    if (!el.livesModal.classList.contains("hidden")) {
      renderLivesModal(res);
    }
  }

  function updateMapHudAndHeader(regenInfo) {
    const info = regenInfo || Core.syncHeartRegen(player, Date.now());
    player = info.player;

    el.mapHeartsVal.textContent = info.isInfinite ? "∞" : String(player.hearts);
    if (info.isInfinite) {
      el.mapHeartsTimer.textContent = Core.formatTimerMMSS(info.infiniteRemainingSec);
    } else if (player.hearts >= Core.MAX_HEARTS) {
      el.mapHeartsTimer.textContent = "05:00";
    } else {
      el.mapHeartsTimer.textContent = Core.formatTimerMMSS(info.nextHeartInSec);
    }

    el.mapCoinsVal.textContent = String(player.coins);
    el.mapGemsVal.textContent = String(player.gems);
    el.shopCoinsVal.textContent = String(player.coins);
    el.shopHeartsVal.textContent = info.isInfinite ? "∞" : String(player.hearts);
    el.shopGemsVal.textContent = String(player.gems);

    const avatar = getAvatarById(player.avatarId);
    el.navAvatarImg.src = avatar.img;
    el.navAvatarImg.alt = isAr() ? avatar.nameAr : avatar.nameEn;

    const realmInfo = Core.getRealmInfo(currentChapter * LEVELS_PER_CHAPTER + 1);
    const realmName = isAr() ? realmInfo.nameAr : realmInfo.nameEn;
    el.mapRealmSubtitle.textContent = `${realmName} · 1–${Core.MAX_LEVELS}`;
    el.mapJumpLabel.textContent = `${isAr() ? "مرحلة" : "LV"} ${player.currentLevel}`;
  }

  // ---- Infinite Scroll Map Rendering (1..1200 in seamless 20-stage vertical chapters) ----
  function renderMapChapter(scrollToCurrent = false) {
    const maxChapter = Math.floor((Core.MAX_LEVELS - 1) / LEVELS_PER_CHAPTER);
    currentChapter = Math.max(0, Math.min(maxChapter, currentChapter));

    const startLv = currentChapter * LEVELS_PER_CHAPTER + 1;
    const endLv = Math.min(Core.MAX_LEVELS, startLv + LEVELS_PER_CHAPTER - 1);
    const count = endLv - startLv + 1;

    el.mapChapterBadge.textContent = `${startLv}–${endLv}`;
    el.mapPrevChapterBtn.disabled = currentChapter <= 0;
    el.mapNextChapterBtn.disabled = currentChapter >= maxChapter;

    const realmInfo = Core.getRealmInfo(startLv);
    const realmName = isAr() ? realmInfo.nameAr : realmInfo.nameEn;
    el.mapRealmSubtitle.textContent = `${realmName} · ${startLv}–${endLv}`;

    // Vertical spacing for winding S-curve road
    const rowSpacing = 112;
    const topPad = 148;
    const bottomPad = 128;
    const totalHeight = topPad + (count - 1) * rowSpacing + bottomPad;

    el.mapCanvas.style.height = `${totalHeight}px`;
    el.mapNodesLayer.innerHTML = "";

    // Compute S-curve coordinates (Level 1 at bottom, advancing upward like ref_map.jpg)
    const xPatternPct = [50, 27, 22, 42, 72, 78, 58, 28, 23, 46, 75, 76, 52, 26, 25, 49, 76, 72, 44, 50];
    const points = [];
    for (let i = 0; i < count; i++) {
      const lv = startLv + i;
      const xPct = xPatternPct[i % xPatternPct.length];
      const yPx = totalHeight - bottomPad - i * rowSpacing;
      points.push({ lv, xPct, yPx });
    }

    // Build smooth cubic wafer-candy road SVG path
    const svgW = 400;
    el.mapPathSvg.setAttribute("viewBox", `0 0 ${svgW} ${totalHeight}`);
    el.mapPathSvg.setAttribute("preserveAspectRatio", "none");
    let d = "";
    points.forEach((pt, idx) => {
      const x = (pt.xPct / 100) * svgW;
      const y = pt.yPx;
      if (idx === 0) {
        d += `M ${x} ${y}`;
      } else {
        const prev = points[idx - 1];
        const px = (prev.xPct / 100) * svgW;
        const py = prev.yPx;
        const midY = (py + y) / 2;
        d += ` C ${px} ${midY}, ${x} ${midY}, ${x} ${y}`;
      }
    });

    el.mapPathSvg.innerHTML = `
      <path d="${d}" fill="none" stroke="rgba(92,45,12,0.22)" stroke-width="24" stroke-linecap="round" stroke-linejoin="round" transform="translate(0,4)" />
      <path d="${d}" fill="none" stroke="rgba(235, 165, 62, 0.88)" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" />
      <path d="${d}" fill="none" stroke="rgba(255, 240, 194, 0.94)" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />
      <path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-dasharray="6 14" stroke-linecap="round" />
    `;

    // Add soft pastel cloud-mist bands at each bg_candy_map_clean.webp repeat-y boundary (~1.79x width)
    const tileH = Math.round((el.mapCanvas.clientWidth || 390) * (2752 / 1536));
    if (tileH > 200) {
      for (let seamY = tileH; seamY < totalHeight - 40; seamY += tileH) {
        const seam = document.createElement("div");
        seam.className = "ck-map-cloud-seam";
        seam.style.top = `${seamY}px`;
        el.mapNodesLayer.appendChild(seam);
      }
    }

    const selectedAvatar = getAvatarById(player.avatarId);
    let currentNodeEl = null;

    for (const pt of points) {
      const lv = pt.lv;
      const stars = Number(player.starsByLevel[lv] || 0);
      const isCurrent = lv === player.currentLevel;
      const isCompleted = lv < player.highestUnlocked || stars > 0;
      const isUnlocked = lv <= player.highestUnlocked;

      const nodeWrap = document.createElement("div");
      nodeWrap.className = "ck-stage-node";
      nodeWrap.style.left = `${pt.xPct}%`;
      nodeWrap.style.top = `${pt.yPx}px`;
      nodeWrap.dataset.level = String(lv);

      // Attach Player's Selected Avatar Map Pin on current stage
      if (isCurrent) {
        const pin = document.createElement("button");
        pin.type = "button";
        pin.className = "ck-avatar-map-pin";
        pin.id = "mapAvatarPin";
        pin.setAttribute("aria-label", `${player.name} Map Pin`);
        pin.innerHTML = `
          ${player.vipCrown ? '<span class="ck-avatar-pin-crown" aria-hidden="true">👑</span>' : ""}
          <span class="ck-avatar-pin-frame"><img src="${selectedAvatar.img}" alt="${escapeHtml(player.name)}"></span>
          <span class="ck-avatar-pin-tip" aria-hidden="true"></span>
          <span class="ck-avatar-pin-name">${escapeHtml(player.name)}</span>
        `;
        pin.addEventListener("click", (e) => {
          e.stopPropagation();
          openProfileModal();
        });
        nodeWrap.appendChild(pin);
        currentNodeEl = nodeWrap;
      }

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `ck-stage-btn ${isCurrent ? "is-current" : isCompleted ? "is-completed" : "is-locked"}`;
      btn.dataset.levelBtn = String(lv);
      btn.setAttribute("aria-label", `${t("level_prefix")} ${lv}`);
      btn.textContent = isUnlocked ? String(lv) : "🔒";
      btn.addEventListener("click", () => {
        if (!isUnlocked) {
          AudioMgr.play("ui_click");
          showToast(isAr() ? `أكمل المرحلة ${player.highestUnlocked} أولاً!` : `Complete Level ${player.highestUnlocked} first!`);
          return;
        }
        AudioMgr.play("ui_click");
        openPreLevelModal(lv);
      });
      nodeWrap.appendChild(btn);

      // 3-star badge beneath unlocked stages
      if (isUnlocked) {
        const starsEl = document.createElement("div");
        starsEl.className = "ck-node-stars";
        starsEl.setAttribute("aria-label", `${stars} of 3 stars`);
        for (let s = 1; s <= 3; s++) {
          const sp = document.createElement("span");
          sp.className = s <= stars ? "ck-node-star-on" : "ck-node-star-off";
          sp.textContent = "★";
          starsEl.appendChild(sp);
        }
        nodeWrap.appendChild(starsEl);
      }

      el.mapNodesLayer.appendChild(nodeWrap);
    }

    if (scrollToCurrent && el.mapViewport) {
      requestAnimationFrame(() => {
        if (currentNodeEl) {
          const targetTop = Math.max(0, currentNodeEl.offsetTop - el.mapViewport.clientHeight * 0.58);
          el.mapViewport.scrollTop = targetTop;
        } else {
          el.mapViewport.scrollTop = Math.max(0, totalHeight - el.mapViewport.clientHeight);
        }
      });
    }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ---- Dynamic 1,200-Level Loader (/07_levels/<realm>/level_XXXX.json) ----
  async function loadLevelDefinition(levelNum) {
    const lvl = Core.clampLevel(levelNum);
    const path = Core.getLevelFilePath(lvl);
    try {
      const res = await fetch(path);
      if (res.ok) {
        const raw = await res.json();
        return Core.normalizeLevelData(raw, lvl);
      }
    } catch (_) {}
    return Core.normalizeLevelData({ level: lvl }, lvl);
  }

  // ---- Pre-Level Booster Modal (ref_prelevel.jpg) ----
  async function openPreLevelModal(levelNum) {
    pendingLevelNumber = Core.clampLevel(levelNum);
    pendingLevelData = await loadLevelDefinition(pendingLevelNumber);
    preLevelSelection = new Set();

    el.preLevelTitle.textContent = `${t("level_prefix")} ${pendingLevelData.level}`;

    // Render Target Goals
    el.preLevelGoals.innerHTML = "";
    for (const goal of pendingLevelData.targets) {
      const imgSrc =
        goal.kind === "candy"
          ? (Core.CANDY_TYPES.find((c) => c.id === goal.id) || Core.CANDY_TYPES[0]).img
          : (Core.OBSTACLE_TYPES[goal.id] || Core.OBSTACLE_TYPES.chocolate).img;

      const item = document.createElement("div");
      item.className = "ck-prelevel-goal-item";
      item.innerHTML = `
        <img src="${imgSrc}" alt="">
        <span class="ck-prelevel-goal-num ck-num-3d">${goal.required}</span>
      `;
      el.preLevelGoals.appendChild(item);
    }

    renderPreLevelBoosters();
    openModal(el.preLevelModal);
  }

  function renderPreLevelBoosters() {
    const defs = [
      {
        id: "rocket",
        name: isAr() ? "صاروخ حلوى" : "Candy Rocket",
        img: "/01_candies/candy_purple_striped.png",
      },
      {
        id: "bomb",
        name: isAr() ? "قنبلة حلوى" : "Candy Bomb",
        img: "/01_candies/candy_orange_gummy_bear.png",
      },
      {
        id: "rainbow_lollipop",
        name: isAr() ? "مصاصة ملونة" : "Rainbow Lollipop",
        img: "/02_boosters_and_obstacles/special_rainbow_lollipop.png",
      },
    ];

    el.preLevelBoosters.innerHTML = "";
    for (const b of defs) {
      const count = Number(player.boosters[b.id] || 0);
      const selected = preLevelSelection.has(b.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `ck-prelevel-booster-card ${selected ? "is-selected" : ""}`;
      btn.innerHTML = `
        ${selected ? '<span class="ck-prelevel-check" aria-hidden="true">✓</span>' : ""}
        <img src="${b.img}" alt="">
        <span class="ck-prelevel-booster-name">${b.name}</span>
        <span class="ck-booster-badge" style="position:static;margin-top:2px;">${count}</span>
      `;
      btn.addEventListener("click", () => {
        AudioMgr.play("ui_click");
        if (count <= 0) {
          closeModal(el.preLevelModal);
          openShopModal(b.id === "rainbow_lollipop" ? "gem_vault" : "coins_boosters");
          return;
        }
        if (preLevelSelection.has(b.id)) preLevelSelection.delete(b.id);
        else preLevelSelection.add(b.id);
        renderPreLevelBoosters();
      });
      el.preLevelBoosters.appendChild(btn);
    }
  }

  // ---- Start Gameplay ----
  async function startLevel(levelNum, preBoosters = null) {
    const regen = Core.syncHeartRegen(player, Date.now());
    player = regen.player;
    if (!regen.isInfinite && player.hearts <= 0) {
      closeAllModals();
      openLivesModal();
      showToast(t("no_hearts"));
      return;
    }

    const lvl = Core.clampLevel(levelNum);
    levelData =
      pendingLevelData && pendingLevelData.level === lvl
        ? pendingLevelData
        : await loadLevelDefinition(lvl);

    player.currentLevel = lvl;
    savePlayerState();

    // Clone targets fresh
    targets = levelData.targets.map((g) => ({ ...g, current: 0 }));
    score = 0;
    movesLeft = levelData.moves;
    isBusy = false;
    gameEnded = false;
    selectedCell = null;
    armedBooster = null;
    victoryAdDoubled = false;
    lastVictoryRewardCoins = 0;

    grid = Core.generateBoard(levelData, lvl * 1337 + 17);

    // Apply selected Pre-Level Boosters onto clean cells (avoiding tutorial row 3 on Level 1)
    const chosen = preBoosters ? Array.from(preBoosters) : Array.from(preLevelSelection);
    for (const bId of chosen) {
      if ((player.boosters[bId] || 0) <= 0) continue;
      const spot = pickPreBoosterSpot(levelData.level === 1);
      if (!spot) continue;
      player.boosters[bId] -= 1;
      if (bId === "rocket") grid[spot.r][spot.c].special = "striped_h";
      else if (bId === "bomb") grid[spot.r][spot.c].special = "wrapped";
      else if (bId === "rainbow_lollipop") {
        grid[spot.r][spot.c].special = "rainbow";
        grid[spot.r][spot.c].color = 0;
      }
    }
    preLevelSelection.clear();
    savePlayerState();

    closeAllModals();
    showScreen("playing");
    el.gameStageTitle.textContent = `${t("level_prefix")} ${levelData.level}`;
    el.activeBoosterBanner.classList.add("hidden");
    updateGameplayHud();
    renderBoard();
    updateBoosterBarUI();

    if (levelData.level === 1 && !player.tutorialDone) {
      showStageOneTutorial();
    } else {
      el.tutorialLayer.classList.add("hidden");
    }
    scheduleIdleHint();
  }

  function pickPreBoosterSpot(avoidCenterRow) {
    const candidates = [];
    for (let r = 0; r < Core.BOARD_SIZE; r++) {
      if (avoidCenterRow && r === 3) continue;
      for (let c = 0; c < Core.BOARD_SIZE; c++) {
        const cell = grid[r][c];
        if (Core.isCellSwappable(cell) && !cell.special && !cell.obstacle) {
          candidates.push({ r, c });
        }
      }
    }
    if (candidates.length === 0) return null;
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  // ---- Gameplay HUD & Board Rendering ----
  function updateGameplayHud() {
    el.gameScoreVal.textContent = score.toLocaleString();
    el.gameMovesVal.textContent = String(movesLeft);
    el.gameMovesVal.classList.toggle("is-low", movesLeft <= 5);

    const maxScore = levelData?.starThresholds?.[2] || 3000;
    const pct = Math.min(100, Math.round((score / maxScore) * 100));
    el.gameStarBarFill.style.width = `${pct}%`;

    el.gameTargetsList.innerHTML = "";
    for (const g of targets) {
      const rem = Math.max(0, g.required - g.current);
      const imgSrc =
        g.kind === "candy"
          ? (Core.CANDY_TYPES.find((c) => c.id === g.id) || Core.CANDY_TYPES[0]).img
          : (Core.OBSTACLE_TYPES[g.id] || Core.OBSTACLE_TYPES.chocolate).img;

      const chip = document.createElement("div");
      chip.className = `ck-target-chip ${rem === 0 ? "is-done" : ""}`;
      chip.innerHTML = `
        <img src="${imgSrc}" alt="">
        <span class="ck-target-count ck-num-3d">${rem === 0 ? "✓" : rem}</span>
      `;
      el.gameTargetsList.appendChild(chip);
    }
  }

  function updateBoosterBarUI() {
    el.countHammer.textContent = String(player.boosters.hammer || 0);
    el.countWand.textContent = String(player.boosters.magic_wand || 0);
    el.countGlove.textContent = String(player.boosters.swap_glove || 0);

    el.boosterHammerBtn.classList.toggle("is-armed", armedBooster === "hammer");
    el.boosterWandBtn.classList.toggle("is-armed", armedBooster === "magic_wand");
    el.boosterGloveBtn.classList.toggle("is-armed", armedBooster === "swap_glove");

    if (armedBooster) {
      el.activeBoosterBanner.classList.remove("hidden");
      if (armedBooster === "hammer") el.activeBoosterText.textContent = t("armed_hammer");
      else if (armedBooster === "magic_wand") el.activeBoosterText.textContent = t("armed_wand");
      else el.activeBoosterText.textContent = t("armed_glove");
    } else {
      el.activeBoosterBanner.classList.add("hidden");
    }
  }

  function renderBoard(opts = {}) {
    const { poppingSet = null, fallingSet = null, hintPair = null } = opts;
    el.boardGrid.innerHTML = "";

    for (let r = 0; r < Core.BOARD_SIZE; r++) {
      for (let c = 0; c < Core.BOARD_SIZE; c++) {
        const cell = grid[r][c];
        const key = `${r},${c}`;
        const cellDiv = document.createElement("div");
        cellDiv.className = `ck-cell ${(r + c) % 2 === 0 ? "is-light" : "is-cream"}`;
        cellDiv.dataset.row = String(r);
        cellDiv.dataset.col = String(c);

        if (selectedCell && selectedCell.r === r && selectedCell.c === c) {
          cellDiv.classList.add("is-selected");
        }
        if (poppingSet && poppingSet.has(key)) {
          cellDiv.classList.add("is-popping");
        }
        if (fallingSet && fallingSet.has(key)) {
          cellDiv.classList.add("is-falling");
        }
        if (
          hintPair &&
          ((hintPair.from.r === r && hintPair.from.c === c) ||
            (hintPair.to.r === r && hintPair.to.c === c))
        ) {
          cellDiv.classList.add("is-hint");
        }

        // Non-blocking background obstacle (Pink Donut Icing sits beneath candy)
        if (cell?.obstacle && cell.obstacle.type === "donut") {
          const obsImg = document.createElement("img");
          obsImg.className = "ck-obstacle-img is-under";
          obsImg.src = Core.OBSTACLE_TYPES.donut.img;
          obsImg.alt = "";
          cellDiv.appendChild(obsImg);
        }

        // Solid obstacle (Chocolate Bar / Caramel Swirl Box) OR Candy Piece
        if (cell && Core.isCellSolidBlocker(cell)) {
          const obsDef = Core.OBSTACLE_TYPES[cell.obstacle.type] || Core.OBSTACLE_TYPES.chocolate;
          const obsImg = document.createElement("img");
          obsImg.className = "ck-obstacle-img is-over";
          obsImg.src = obsDef.img;
          obsImg.alt = "";
          cellDiv.appendChild(obsImg);
        } else if (cell && (cell.color >= 0 || cell.special === "rainbow")) {
          const pieceImg = document.createElement("img");
          pieceImg.className = "ck-candy-piece";
          if (cell.special === "rainbow") {
            pieceImg.src = Core.SPECIAL_ASSETS.rainbow;
          } else {
            const candyDef = Core.CANDY_TYPES[cell.color] || Core.CANDY_TYPES[0];
            pieceImg.src = candyDef.img;
          }
          pieceImg.alt = "";
          cellDiv.appendChild(pieceImg);

          if (cell.special === "striped_h") {
            const sp = document.createElement("span");
            sp.className = "ck-special-badge is-striped-h";
            cellDiv.appendChild(sp);
          } else if (cell.special === "striped_v") {
            const sp = document.createElement("span");
            sp.className = "ck-special-badge is-striped-v";
            cellDiv.appendChild(sp);
          } else if (cell.special === "wrapped") {
            const sp = document.createElement("span");
            sp.className = "ck-special-badge is-wrapped";
            cellDiv.appendChild(sp);
          }
        }

        // Locked Candy Cage sits on top of the candy
        if (cell?.obstacle && cell.obstacle.type === "cage") {
          const cageImg = document.createElement("img");
          cageImg.className = "ck-obstacle-img is-over";
          cageImg.src = Core.OBSTACLE_TYPES.cage.img;
          cageImg.alt = "";
          cellDiv.appendChild(cageImg);
        }

        // Multi-HP badge on obstacles
        if (cell?.obstacle && cell.obstacle.hp > 1) {
          const hpBadge = document.createElement("span");
          hpBadge.className = "ck-obs-hp";
          hpBadge.textContent = String(cell.obstacle.hp);
          cellDiv.appendChild(hpBadge);
        }

        el.boardGrid.appendChild(cellDiv);
      }
    }
  }

  // ---- Stage 1 New Player Hand-Swipe Tutorial ----
  function getStageOneTutorialMove() {
    if (
      grid &&
      grid[3]?.[2]?.color === 0 &&
      grid[3]?.[3]?.color === 0 &&
      grid[3]?.[5]?.color === 0 &&
      Core.isCellSwappable(grid[3][4]) &&
      Core.isCellSwappable(grid[3][5])
    ) {
      return { from: { r: 3, c: 5 }, to: { r: 3, c: 4 } };
    }
    return Core.findFirstValidMove(grid);
  }

  function showStageOneTutorial() {
    const move = getStageOneTutorialMove();
    if (!move) {
      el.tutorialLayer.classList.add("hidden");
      return;
    }
    el.tutorialLayer.classList.remove("hidden");

    const cellPct = 100 / Core.BOARD_SIZE;
    const minR = Math.min(move.from.r, move.to.r);
    const minC = Math.min(move.from.c, move.to.c);
    const spanR = Math.abs(move.from.r - move.to.r) + 1;
    const spanC = Math.abs(move.from.c - move.to.c) + 1;

    // Account for 9px board frame padding inside .ck-board-stage
    el.tutorialRing.style.left = `calc(9px + (100% - 18px) * ${minC * cellPct / 100})`;
    el.tutorialRing.style.top = `calc(9px + (100% - 18px) * ${minR * cellPct / 100})`;
    el.tutorialRing.style.width = `calc((100% - 18px) * ${spanC * cellPct / 100})`;
    el.tutorialRing.style.height = `calc((100% - 18px) * ${spanR * cellPct / 100})`;

    const dxPx = (move.to.c - move.from.c) * 44;
    const dyPx = (move.to.r - move.from.r) * 44;
    el.tutorialHand.style.left = `calc(9px + (100% - 18px) * ${(move.from.c + 0.35) * cellPct / 100})`;
    el.tutorialHand.style.top = `calc(9px + (100% - 18px) * ${(move.from.r + 0.45) * cellPct / 100})`;
    el.tutorialHand.style.setProperty("--tx", `${dxPx}px`);
    el.tutorialHand.style.setProperty("--ty", `${dyPx}px`);
  }

  function completeTutorial() {
    if (!player.tutorialDone) {
      player.tutorialDone = true;
      savePlayerState();
    }
    el.tutorialLayer.classList.add("hidden");
  }

  // ---- Idle Move Hint ----
  function scheduleIdleHint() {
    clearTimeout(idleHintTimer);
    if (activeScreen !== "playing" || gameEnded) return;
    idleHintTimer = setTimeout(() => {
      if (isBusy || gameEnded || activeScreen !== "playing") return;
      const move = Core.findFirstValidMove(grid);
      if (move) renderBoard({ hintPair: move });
    }, 5200);
  }

  // ---- Sparkles & Combo Banner VFX ----
  function spawnSparklesAtCell(r, c, colorHex) {
    if (!el.boardFxLayer) return;
    const xPct = ((c + 0.5) / Core.BOARD_SIZE) * 100;
    const yPct = ((r + 0.5) / Core.BOARD_SIZE) * 100;
    const palette = [colorHex || "#FFD13B", "#FFF6A9", "#FF87C5", "#7AD7FF"];

    for (let i = 0; i < 5; i++) {
      const dot = document.createElement("span");
      dot.className = "ck-sparkle-dot";
      dot.style.left = `${xPct}%`;
      dot.style.top = `${yPct}%`;
      dot.style.background = palette[i % palette.length];
      const angle = (Math.PI * 2 * i) / 5 + Math.random() * 0.5;
      const dist = 22 + Math.random() * 24;
      dot.style.setProperty("--dx", `${Math.round(Math.cos(angle) * dist)}px`);
      dot.style.setProperty("--dy", `${Math.round(Math.sin(angle) * dist)}px`);
      el.boardFxLayer.appendChild(dot);
      setTimeout(() => dot.remove(), 580);
    }
  }

  function triggerComboBanner(cascadeStep) {
    const words = t("combo_words");
    const word = words[Math.min(words.length - 1, Math.max(0, cascadeStep - 2))];
    el.comboBanner.textContent = word;
    el.comboBanner.classList.remove("is-show");
    void el.comboBanner.offsetWidth;
    el.comboBanner.classList.add("is-show");
    AudioMgr.playVoice(Math.min(6, cascadeStep));
  }

  // ---- Board Pointer & Tap Interaction ----
  function getCellCoordsFromEvent(e) {
    const target = e.target.closest(".ck-cell");
    if (!target) return null;
    return { r: Number(target.dataset.row), c: Number(target.dataset.col) };
  }

  function onBoardPointerDown(e) {
    if (isBusy || gameEnded) return;
    const coords = getCellCoordsFromEvent(e);
    if (!coords) return;
    clearTimeout(idleHintTimer);
    pointerDragStart = { r: coords.r, c: coords.c, x: e.clientX, y: e.clientY, handled: false };
  }

  function onBoardPointerMove(e) {
    if (!pointerDragStart || pointerDragStart.handled || isBusy || gameEnded) return;
    if (armedBooster === "hammer" || armedBooster === "magic_wand") return;
    const dx = e.clientX - pointerDragStart.x;
    const dy = e.clientY - pointerDragStart.y;
    const threshold = 22;
    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;

    pointerDragStart.handled = true;
    let nr = pointerDragStart.r;
    let nc = pointerDragStart.c;
    if (Math.abs(dx) > Math.abs(dy)) nc += dx > 0 ? 1 : -1;
    else nr += dy > 0 ? 1 : -1;

    if (nr >= 0 && nr < Core.BOARD_SIZE && nc >= 0 && nc < Core.BOARD_SIZE) {
      selectedCell = null;
      handleSwapAttempt(pointerDragStart.r, pointerDragStart.c, nr, nc, armedBooster === "swap_glove");
    }
  }

  function onBoardPointerUp(e) {
    if (!pointerDragStart) return;
    const wasHandled = pointerDragStart.handled;
    const startR = pointerDragStart.r;
    const startC = pointerDragStart.c;
    pointerDragStart = null;
    if (wasHandled || isBusy || gameEnded) return;

    const coords = getCellCoordsFromEvent(e) || { r: startR, c: startC };
    handleCellTap(coords.r, coords.c);
  }

  async function handleCellTap(r, c) {
    if (isBusy || gameEnded) return;

    // 1. Candy Hammer armed
    if (armedBooster === "hammer") {
      await executeHammerAt(r, c);
      return;
    }

    // 2. Magic Wand armed
    if (armedBooster === "magic_wand") {
      await executeMagicWandAt(r, c);
      return;
    }

    // 3. Normal or Swap Glove tap-to-swap
    const cell = grid[r][c];
    if (!Core.isCellSwappable(cell)) {
      AudioMgr.play("ui_click");
      return;
    }

    if (!selectedCell) {
      selectedCell = { r, c };
      AudioMgr.play("ui_click", 0.65);
      renderBoard();
      return;
    }

    if (selectedCell.r === r && selectedCell.c === c) {
      selectedCell = null;
      renderBoard();
      return;
    }

    const dist = Math.abs(selectedCell.r - r) + Math.abs(selectedCell.c - c);
    if (dist === 1) {
      const from = selectedCell;
      selectedCell = null;
      await handleSwapAttempt(from.r, from.c, r, c, armedBooster === "swap_glove");
    } else {
      selectedCell = { r, c };
      AudioMgr.play("ui_click", 0.65);
      renderBoard();
    }
  }

  // ---- Boosters Execution (Hammer, Magic Wand, Swap Glove) ----
  function toggleArmBooster(boosterId) {
    if (isBusy || gameEnded) return;
    const count = Number(player.boosters[boosterId] || 0);
    if (count <= 0) {
      AudioMgr.play("ui_click");
      openShopModal(boosterId === "magic_wand" ? "gem_vault" : "coins_boosters");
      return;
    }
    AudioMgr.play("ui_click");
    armedBooster = armedBooster === boosterId ? null : boosterId;
    selectedCell = null;
    updateBoosterBarUI();
    renderBoard();
  }

  async function executeHammerAt(r, c) {
    if ((player.boosters.hammer || 0) <= 0) return;
    isBusy = true;
    player.boosters.hammer -= 1;
    armedBooster = null;
    savePlayerState();
    updateBoosterBarUI();

    AudioMgr.play("booster_hammer");
    const blast = new Set([`${r},${c}`]);
    await clearCellsAndCascade(blast, 1, []);
    isBusy = false;
    await checkPostTurnOutcome();
  }

  async function executeMagicWandAt(r, c) {
    if ((player.boosters.magic_wand || 0) <= 0) return;
    isBusy = true;
    player.boosters.magic_wand -= 1;
    armedBooster = null;
    savePlayerState();
    updateBoosterBarUI();

    AudioMgr.play("booster_wand");
    const blast = new Set();
    for (let k = 0; k < Core.BOARD_SIZE; k++) {
      blast.add(`${r},${k}`);
      blast.add(`${k},${c}`);
    }
    await clearCellsAndCascade(blast, 1, []);
    isBusy = false;
    await checkPostTurnOutcome();
  }

  // ---- Match-3 Swap, Special Combos & Cascade Loop ----
  async function handleSwapAttempt(r1, c1, r2, c2, isFreeGlove = false) {
    if (isBusy || gameEnded) return;
    const a = grid[r1][c1];
    const b = grid[r2][c2];
    if (!Core.isCellSwappable(a) || !Core.isCellSwappable(b)) return;

    isBusy = true;
    swapCellPieces(a, b);
    renderBoard();
    await wait(120);

    // Check special-special or rainbow combo first
    const comboResult = checkSpecialSwapCombo(r1, c1, r2, c2);
    const groups = comboResult ? [] : Core.findMatchGroups(grid);

    if (!comboResult && groups.length === 0) {
      if (isFreeGlove && (player.boosters.swap_glove || 0) > 0) {
        // Free Swap Glove allows swapping any two adjacent candies without match!
        player.boosters.swap_glove -= 1;
        armedBooster = null;
        savePlayerState();
        updateBoosterBarUI();
        AudioMgr.play("booster_scepter");
        isBusy = false;
        scheduleIdleHint();
        return;
      }
      // Invalid swap -> bounce back
      swapCellPieces(a, b);
      AudioMgr.play("ui_click", 0.5);
      renderBoard();
      await wait(110);
      isBusy = false;
      scheduleIdleHint();
      return;
    }

    // Valid move! Consume move unless Swap Glove was used
    if (isFreeGlove && (player.boosters.swap_glove || 0) > 0) {
      player.boosters.swap_glove -= 1;
      armedBooster = null;
      savePlayerState();
      updateBoosterBarUI();
    } else {
      movesLeft = Math.max(0, movesLeft - 1);
    }

    completeTutorial();
    updateGameplayHud();

    if (comboResult) {
      AudioMgr.play(comboResult.sfx);
      await clearCellsAndCascade(comboResult.cells, 1, []);
    } else {
      await resolveMatchGroupsLoop(groups, { r1, c1, r2, c2 });
    }

    isBusy = false;
    await checkPostTurnOutcome();
  }

  function swapCellPieces(a, b) {
    const tmpColor = a.color;
    const tmpSpecial = a.special;
    a.color = b.color;
    a.special = b.special;
    b.color = tmpColor;
    b.special = tmpSpecial;
  }

  function checkSpecialSwapCombo(r1, c1, r2, c2) {
    const a = grid[r1][c1];
    const b = grid[r2][c2];
    const cells = new Set();

    if (a.special === "rainbow" && b.special === "rainbow") {
      for (let r = 0; r < Core.BOARD_SIZE; r++) {
        for (let c = 0; c < Core.BOARD_SIZE; c++) cells.add(`${r},${c}`);
      }
      return { cells, sfx: "booster_colorball" };
    }

    if (a.special === "rainbow" || b.special === "rainbow") {
      const targetColor = a.special === "rainbow" ? b.color : a.color;
      cells.add(`${r1},${c1}`);
      cells.add(`${r2},${c2}`);
      for (let r = 0; r < Core.BOARD_SIZE; r++) {
        for (let c = 0; c < Core.BOARD_SIZE; c++) {
          if (grid[r][c] && !Core.isCellSolidBlocker(grid[r][c]) && grid[r][c].color === targetColor) {
            cells.add(`${r},${c}`);
          }
        }
      }
      return { cells, sfx: "booster_colorball" };
    }

    if (a.special && b.special) {
      // Striped + Striped -> Cross blast
      if (a.special.startsWith("striped") && b.special.startsWith("striped")) {
        for (let k = 0; k < Core.BOARD_SIZE; k++) {
          cells.add(`${r2},${k}`);
          cells.add(`${k},${c2}`);
        }
        return { cells, sfx: "booster_rocket" };
      }
      // Wrapped + Striped -> Giant 3-row & 3-col blast
      if (
        (a.special === "wrapped" && b.special.startsWith("striped")) ||
        (b.special === "wrapped" && a.special.startsWith("striped"))
      ) {
        for (let dr = -1; dr <= 1; dr++) {
          const rr = r2 + dr;
          if (rr >= 0 && rr < Core.BOARD_SIZE) {
            for (let k = 0; k < Core.BOARD_SIZE; k++) cells.add(`${rr},${k}`);
          }
        }
        for (let dc = -1; dc <= 1; dc++) {
          const cc = c2 + dc;
          if (cc >= 0 && cc < Core.BOARD_SIZE) {
            for (let k = 0; k < Core.BOARD_SIZE; k++) cells.add(`${k},${cc}`);
          }
        }
        return { cells, sfx: "booster_bomb" };
      }
      // Wrapped + Wrapped -> 5x5 explosion
      if (a.special === "wrapped" && b.special === "wrapped") {
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const rr = r2 + dr;
            const cc = c2 + dc;
            if (rr >= 0 && rr < Core.BOARD_SIZE && cc >= 0 && cc < Core.BOARD_SIZE) {
              cells.add(`${rr},${cc}`);
            }
          }
        }
        return { cells, sfx: "booster_bomb" };
      }
    }

    return null;
  }

  async function resolveMatchGroupsLoop(initialGroups, pivotCoords) {
    let groups = initialGroups;
    let cascadeStep = 1;

    while (groups.length > 0) {
      const clearSet = new Set();
      const spawns = [];

      for (const g of groups) {
        for (const p of g.cells) {
          clearSet.add(`${p.r},${p.c}`);
        }
        if (g.spawnSpecial) {
          let anchor = g.cells[Math.floor(g.cells.length / 2)];
          if (pivotCoords) {
            const foundPivot = g.cells.find(
              (p) =>
                (p.r === pivotCoords.r1 && p.c === pivotCoords.c1) ||
                (p.r === pivotCoords.r2 && p.c === pivotCoords.c2)
            );
            if (foundPivot) anchor = foundPivot;
          }
          spawns.push({ r: anchor.r, c: anchor.c, color: g.color, special: g.spawnSpecial });
        }
      }
      pivotCoords = null;

      await clearCellsAndCascade(clearSet, cascadeStep, spawns);
      cascadeStep++;
      groups = Core.findMatchGroups(grid);
    }
  }

  function expandSpecialTriggers(initialSet) {
    const finalSet = new Set(initialSet);
    const queue = Array.from(initialSet);
    const triggered = new Set();

    while (queue.length > 0) {
      const key = queue.shift();
      if (triggered.has(key)) continue;
      triggered.add(key);

      const [r, c] = key.split(",").map(Number);
      const cell = grid[r]?.[c];
      if (!cell || !cell.special) continue;

      if (cell.special === "striped_h") {
        AudioMgr.play("booster_rocket", 0.85);
        for (let k = 0; k < Core.BOARD_SIZE; k++) {
          const nk = `${r},${k}`;
          if (!finalSet.has(nk)) {
            finalSet.add(nk);
            queue.push(nk);
          }
        }
      } else if (cell.special === "striped_v") {
        AudioMgr.play("booster_rocket", 0.85);
        for (let k = 0; k < Core.BOARD_SIZE; k++) {
          const nk = `${k},${c}`;
          if (!finalSet.has(nk)) {
            finalSet.add(nk);
            queue.push(nk);
          }
        }
      } else if (cell.special === "wrapped") {
        AudioMgr.play("booster_bomb", 0.85);
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const rr = r + dr;
            const cc = c + dc;
            if (rr >= 0 && rr < Core.BOARD_SIZE && cc >= 0 && cc < Core.BOARD_SIZE) {
              const nk = `${rr},${cc}`;
              if (!finalSet.has(nk)) {
                finalSet.add(nk);
                queue.push(nk);
              }
            }
          }
        }
      } else if (cell.special === "rainbow") {
        AudioMgr.play("booster_colorball", 0.85);
        const targetColor = cell.color >= 0 ? cell.color : 0;
        for (let rr = 0; rr < Core.BOARD_SIZE; rr++) {
          for (let cc = 0; cc < Core.BOARD_SIZE; cc++) {
            if (grid[rr][cc] && !Core.isCellSolidBlocker(grid[rr][cc]) && grid[rr][cc].color === targetColor) {
              const nk = `${rr},${cc}`;
              if (!finalSet.has(nk)) {
                finalSet.add(nk);
                queue.push(nk);
              }
            }
          }
        }
      }
    }
    return finalSet;
  }

  function recordGoalProgress(kind, id, amount = 1) {
    for (const g of targets) {
      if (g.kind === kind && g.id === id && g.current < g.required) {
        g.current = Math.min(g.required, g.current + amount);
      }
    }
  }

  async function clearCellsAndCascade(rawClearSet, cascadeStep, spawns) {
    const clearSet = expandSpecialTriggers(rawClearSet);

    // Collect adjacent solid obstacles (chocolate / caramel) around matched cells
    const adjSolidObstacles = new Set();
    for (const key of rawClearSet) {
      const [r, c] = key.split(",").map(Number);
      for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const rr = r + dr;
        const cc = c + dc;
        if (rr >= 0 && rr < Core.BOARD_SIZE && cc >= 0 && cc < Core.BOARD_SIZE) {
          if (Core.isCellSolidBlocker(grid[rr][cc])) {
            adjSolidObstacles.add(`${rr},${cc}`);
          }
        }
      }
    }

    // Popping VFX & SFX
    renderBoard({ poppingSet: clearSet });
    if (cascadeStep === 1) AudioMgr.play("match");
    else AudioMgr.playCascade(cascadeStep);
    if (spawns.length > 0) AudioMgr.play("special_create");
    if (cascadeStep >= 2) triggerComboBanner(cascadeStep);

    for (const key of clearSet) {
      const [r, c] = key.split(",").map(Number);
      const cell = grid[r]?.[c];
      const hex = cell && cell.color >= 0 ? Core.CANDY_TYPES[cell.color]?.color : "#FFD13B";
      spawnSparklesAtCell(r, c, hex);
    }

    await wait(210);

    const spawnMap = new Map();
    for (const s of spawns) spawnMap.set(`${s.r},${s.c}`, s);

    // Apply damage & clear pieces
    let clearedCount = 0;
    for (const key of clearSet) {
      const [r, c] = key.split(",").map(Number);
      const cell = grid[r][c];
      if (!cell) continue;

      // Direct hit on solid blocker (e.g., Hammer, Magic Wand, Striped/Wrapped blast)
      if (Core.isCellSolidBlocker(cell)) {
        damageObstacleAt(r, c);
        clearedCount++;
        continue;
      }

      // Track candy collection goal
      if (cell.color >= 0 && Core.CANDY_TYPES[cell.color]) {
        recordGoalProgress("candy", Core.CANDY_TYPES[cell.color].id, 1);
      }

      // Damage non-blocking obstacle on tile (donut icing or locked cage)
      if (cell.obstacle) {
        damageObstacleAt(r, c);
      }

      const spawn = spawnMap.get(key);
      if (spawn) {
        grid[r][c] = Core.createCell(spawn.color, spawn.special, cell.obstacle);
      } else {
        grid[r][c] = Core.createCell(-2, null, cell.obstacle);
      }
      clearedCount++;
    }

    // Damage adjacent solid obstacles (chocolate / caramel)
    for (const key of adjSolidObstacles) {
      if (clearSet.has(key)) continue;
      const [r, c] = key.split(",").map(Number);
      damageObstacleAt(r, c);
    }

    score += clearedCount * 60 * cascadeStep;
    updateGameplayHud();

    // Gravity & refill
    const spawned = Core.applyGravityAndRefill(grid, levelData.colors);
    const fallingSet = new Set(spawned.map((p) => `${p.r},${p.c}`));
    renderBoard({ fallingSet });
    await wait(200);
  }

  function damageObstacleAt(r, c) {
    const cell = grid[r][c];
    if (!cell || !cell.obstacle) return;
    const obsType = cell.obstacle.type;
    AudioMgr.playObstacleHit(obsType);
    spawnSparklesAtCell(r, c, "#F59E0B");
    cell.obstacle.hp -= 1;
    if (cell.obstacle.hp <= 0) {
      recordGoalProgress("obstacle", obsType, 1);
      if (Core.OBSTACLE_TYPES[obsType]?.blocksPiece) {
        grid[r][c] = Core.createCell(-2, null, null);
      } else {
        cell.obstacle = null;
      }
      score += 150;
    }
  }

  function areAllTargetsComplete() {
    return targets.every((g) => g.current >= g.required);
  }

  async function checkPostTurnOutcome() {
    if (gameEnded) return;

    if (areAllTargetsComplete()) {
      gameEnded = true;
      await handleVictory();
      return;
    }

    if (movesLeft <= 0) {
      gameEnded = true;
      handleOutOfMoves();
      return;
    }

    // Ensure at least one valid move exists
    if (!Core.findFirstValidMove(grid)) {
      AudioMgr.play("booster_shuffle");
      showToast(t("shuffling"));
      Core.shuffleBoardInPlace(grid, levelData.colors, Date.now());
      renderBoard();
    }

    scheduleIdleHint();
  }

  // ---- Royal Victory Modal (ref_victory_defeat.jpg) ----
  async function handleVictory() {
    clearTimeout(idleHintTimer);
    // Bonus score for remaining moves
    score += movesLeft * 120;
    updateGameplayHud();

    const stars = Core.calculateStars(score, movesLeft, levelData.starThresholds);
    const rewardCoins = levelData.rewards.coins + stars * 25;
    const rewardGems = levelData.rewards.rareGems;
    lastVictoryRewardCoins = rewardCoins;

    // Persist progression & rewards
    player.coins += rewardCoins;
    player.gems += rewardGems;
    player.totalScore += score;
    player.starCupPoints += stars * 25;
    player.treasureKeys = Math.min(5, (player.treasureKeys || 0) + 1);

    const prevStars = Number(player.starsByLevel[levelData.level] || 0);
    if (stars > prevStars) player.starsByLevel[levelData.level] = stars;
    if (levelData.level >= player.highestUnlocked && levelData.level < Core.MAX_LEVELS) {
      player.highestUnlocked = levelData.level + 1;
    }
    player.currentLevel = Math.min(Core.MAX_LEVELS, levelData.level + 1);
    savePlayerState();
    updateMapHudAndHeader();

    el.victoryScoreLine.textContent = `${t("score_label")}: ${score.toLocaleString()}`;
    el.victoryCoinsVal.textContent = `+${rewardCoins}`;
    el.victoryGemsVal.textContent = `+${rewardGems}`;
    el.victoryDoubleAdBtn.disabled = false;
    el.victoryDoubleLabel.textContent = t("watch_ad_double");

    [el.vStar1, el.vStar2, el.vStar3].forEach((s) => s.classList.remove("is-lit"));
    openModal(el.victoryModal);
    AudioMgr.play("victory_fanfare");

    const starEls = [el.vStar1, el.vStar2, el.vStar3];
    for (let i = 0; i < stars; i++) {
      await wait(240);
      starEls[i].classList.add("is-lit");
      AudioMgr.play(`star_${i + 1}`);
    }
  }

  // ---- Out of Moves Modal (ref_victory_defeat.jpg) ----
  function handleOutOfMoves() {
    clearTimeout(idleHintTimer);
    AudioMgr.play("loss_dramatic");
    const hasPass = (player.reviveTokens || 0) > 0;
    el.oomGemReviveBtn.innerHTML = hasPass
      ? `<span>${t("plus_5_moves")}</span><span>🎟️ ${player.reviveTokens}</span>`
      : `<span>${t("plus_5_moves")}</span><span>💎 15</span>`;
    openModal(el.outOfMovesModal);
  }

  function handleGemRevive() {
    if ((player.reviveTokens || 0) > 0) {
      player.reviveTokens -= 1;
    } else if (player.gems >= 15) {
      player.gems -= 15;
    } else {
      AudioMgr.play("ui_click");
      showToast(t("not_enough_gems"));
      return;
    }
    savePlayerState();
    AudioMgr.play("gem");
    movesLeft += 5;
    gameEnded = false;
    closeModal(el.outOfMovesModal);
    updateGameplayHud();
    updateMapHudAndHeader();
    scheduleIdleHint();
    showToast(isAr() ? "تمت إضافة +5 حركات!" : "+5 Moves added!");
  }

  function handleTryAgainAfterLoss() {
    const regen = Core.syncHeartRegen(player, Date.now());
    player = regen.player;
    if (!regen.isInfinite) {
      if (player.hearts <= 0) {
        closeModal(el.outOfMovesModal);
        openLivesModal();
        showToast(t("no_hearts"));
        return;
      }
      if (player.hearts === Core.MAX_HEARTS) {
        player.lastHeartRegenAt = Date.now();
      }
      player.hearts = Math.max(0, player.hearts - 1);
      savePlayerState();
      updateMapHudAndHeader();
    }
    closeModal(el.outOfMovesModal);
    startLevel(levelData.level);
  }

  // ---- Edit Profile Modal (ref_profile.jpg — 6 Avatars + Immediate Map Pin Update) ----
  function openProfileModal() {
    profileDraftAvatarId = player.avatarId;
    el.profileNameInput.value = player.name;
    renderProfileAvatarGrid();
    updateProfilePreview();
    openModal(el.profileModal);
  }

  function renderProfileAvatarGrid() {
    el.profileAvatarGrid.innerHTML = "";
    for (const av of Core.AVATARS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `ck-avatar-option ${av.id === profileDraftAvatarId ? "is-selected" : ""}`;
      btn.dataset.avatarId = av.id;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", av.id === profileDraftAvatarId ? "true" : "false");
      btn.setAttribute("aria-label", isAr() ? av.nameAr : av.nameEn);
      btn.innerHTML = `<img src="${av.img}" alt="${isAr() ? av.nameAr : av.nameEn}">`;
      btn.addEventListener("click", () => {
        AudioMgr.play("ui_click");
        profileDraftAvatarId = av.id;
        renderProfileAvatarGrid();
        updateProfilePreview();
      });
      el.profileAvatarGrid.appendChild(btn);
    }
  }

  function updateProfilePreview() {
    const av = getAvatarById(profileDraftAvatarId);
    el.profilePinPreviewImg.src = av.img;
    el.profileVipTag.textContent = player.vipCrown ? t("vip_crown_active") : "";
    el.profileStatLevel.textContent = `Lv. ${player.highestUnlocked}`;
    el.profileStatCoins.textContent = String(player.coins);
    el.profileStatStars.textContent = String(Core.getTotalStars(player));
  }

  function saveProfileChanges() {
    const cleanName = (el.profileNameInput.value || "").trim().slice(0, 20) || "SweetRoyalty";
    player.name = cleanName;
    player.avatarId = profileDraftAvatarId;
    savePlayerState();
    AudioMgr.play("gem");
    updateMapHudAndHeader();
    renderMapChapter(false);
    closeModal(el.profileModal);
    showToast(t("profile_saved"));
  }

  // ---- Tabbed Royal Shop Modal (ref_shop_tabs.jpg — 5 Clean Tabs) ----
  const SHOP_TABS = [
    { id: "bundles", labelKey: "tab_bundles", isGem: false },
    { id: "hearts", labelKey: "tab_hearts", isGem: false },
    { id: "coins_gems", labelKey: "tab_coins_gems", isGem: false },
    { id: "coins_boosters", labelKey: "tab_coins_boosters", isGem: false },
    { id: "gem_vault", labelKey: "tab_gem_vault", isGem: true },
  ];

  function openShopModal(tabId = "coins_boosters") {
    activeShopTab = tabId;
    updateMapHudAndHeader();
    renderShopModal();
    openModal(el.shopModal);
  }

  function renderShopModal() {
    updateMapHudAndHeader();
    el.shopTabsBar.innerHTML = "";
    for (const tab of SHOP_TABS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.role = "tab";
      btn.dataset.shopTab = tab.id;
      btn.className = `ck-shop-tab-btn ${tab.isGem ? "is-gem-tab" : ""} ${activeShopTab === tab.id ? "is-active" : ""}`;
      btn.setAttribute("aria-selected", activeShopTab === tab.id ? "true" : "false");
      btn.textContent = t(tab.labelKey);
      btn.addEventListener("click", () => {
        AudioMgr.play("ui_click");
        activeShopTab = tab.id;
        renderShopModal();
      });
      el.shopTabsBar.appendChild(btn);
    }

    el.shopContentArea.innerHTML = "";

    if (activeShopTab === "bundles") {
      renderShopBundles();
    } else if (activeShopTab === "hearts") {
      renderShopHearts();
    } else if (activeShopTab === "coins_gems") {
      renderShopCoinsAndGems();
    } else if (activeShopTab === "coins_boosters") {
      renderShopCoinsBoosters();
    } else {
      renderShopRareGemVault();
    }
  }

  function handleShopBuy(item) {
    const res = Core.applyShopPurchase(player, item, Date.now());
    if (!res.ok) {
      AudioMgr.play("ui_click");
      if (res.reason === "insufficient_coins") showToast(t("not_enough_coins"));
      else if (res.reason === "insufficient_gems") showToast(t("not_enough_gems"));
      else if (res.reason === "already_owned") showToast(t("owned"));
      return;
    }
    player = res.player;
    savePlayerState();
    AudioMgr.play(res.currency === "gems" ? "gem" : "coin");
    updateMapHudAndHeader();
    updateBoosterBarUI();
    renderMapChapter(false);
    renderShopModal();
    showToast(t("purchased"));
  }

  function renderShopBundles() {
    const list = document.createElement("div");
    list.className = "ck-shop-list";
    for (const b of shopConfig.bundles) {
      const card = document.createElement("div");
      card.className = "ck-shop-row-card";
      card.innerHTML = `
        <div class="ck-shop-row-left">
          <img src="${b.icon}" alt="">
          <div>
            <h4 class="ck-shop-item-title">${isAr() ? b.nameAr : b.nameEn}</h4>
            <p class="ck-shop-item-desc">${isAr() ? b.descAr : b.descEn}</p>
          </div>
        </div>
        <button type="button" class="ck-btn-green ck-title-white" style="min-height:40px;padding:6px 14px;font-size:0.9rem;">
          $${b.priceUsd.toFixed(2)}
        </button>
      `;
      card.querySelector("button").addEventListener("click", () => handleShopBuy(b));
      list.appendChild(card);
    }
    el.shopContentArea.appendChild(list);
  }

  function renderShopHearts() {
    const list = document.createElement("div");
    list.className = "ck-shop-list";

    // Real-money Infinite Hearts Packs (3 Hours $1.99, 10 Hours $3.99, 1 Day $5.99)
    for (const pack of shopConfig.infiniteHearts) {
      const card = document.createElement("div");
      card.className = "ck-shop-row-card";
      card.innerHTML = `
        <div class="ck-shop-row-left">
          <span style="font-size:2.2rem;line-height:1;" aria-hidden="true">❤️‍🔥</span>
          <div>
            <h4 class="ck-shop-item-title">${isAr() ? pack.nameAr : pack.nameEn}</h4>
            <p class="ck-shop-item-desc">${pack.durationHours}h ${t("infinite")}</p>
          </div>
        </div>
        <button type="button" class="ck-btn-green ck-title-white" style="min-height:40px;padding:6px 14px;font-size:0.9rem;">
          $${pack.priceUsd.toFixed(2)}
        </button>
      `;
      card.querySelector("button").addEventListener("click", () => handleShopBuy(pack));
      list.appendChild(card);
    }

    // Refill Full Hearts with 150 Coins
    const refillCard = document.createElement("div");
    refillCard.className = "ck-shop-row-card";
    refillCard.innerHTML = `
      <div class="ck-shop-row-left">
        <span style="font-size:2.1rem;line-height:1;" aria-hidden="true">❤️</span>
        <div>
          <h4 class="ck-shop-item-title">${t("refill_full_hearts")}</h4>
          <p class="ck-shop-item-desc">5 / 5 ${t("lives_full")}</p>
        </div>
      </div>
      <button type="button" class="ck-btn-gold ck-title-white" style="min-height:40px;padding:6px 14px;font-size:0.88rem;">
        🪙 150
      </button>
    `;
    refillCard.querySelector("button").addEventListener("click", () =>
      handleShopBuy({ id: "refill_hearts", costCoins: 150 })
    );
    list.appendChild(refillCard);

    // Optional Watch Ad for +1 Heart
    const adCard = document.createElement("div");
    adCard.className = "ck-shop-row-card";
    adCard.innerHTML = `
      <div class="ck-shop-row-left">
        <span style="font-size:2.1rem;line-height:1;" aria-hidden="true">🎬</span>
        <div>
          <h4 class="ck-shop-item-title">${t("free_ad_heart")}</h4>
          <p class="ck-shop-item-desc">${t("watch_ad")}</p>
        </div>
      </div>
      <button type="button" class="ck-btn-pink ck-title-white" style="min-height:40px;padding:6px 14px;font-size:0.84rem;">
        ${t("watch_ad")}
      </button>
    `;
    adCard.querySelector("button").addEventListener("click", () => openRewardedAdModal("ad_heart"));
    list.appendChild(adCard);

    el.shopContentArea.appendChild(list);
  }

  function renderShopCoinsAndGems() {
    const list = document.createElement("div");
    list.className = "ck-shop-list";
    for (const pack of shopConfig.coinsAndGemsPacks) {
      const isGem = Boolean(pack.rewards?.gems);
      const card = document.createElement("div");
      card.className = "ck-shop-row-card";
      card.innerHTML = `
        <div class="ck-shop-row-left">
          <span style="font-size:2.2rem;line-height:1;" aria-hidden="true">${isGem ? "💎" : "🪙"}</span>
          <div>
            <h4 class="ck-shop-item-title">${isAr() ? pack.nameAr : pack.nameEn}</h4>
            <p class="ck-shop-item-desc">${isAr() ? pack.amountLabelAr : pack.amountLabelEn}</p>
          </div>
        </div>
        <button type="button" class="ck-btn-green ck-title-white" style="min-height:40px;padding:6px 14px;font-size:0.9rem;">
          $${pack.priceUsd.toFixed(2)}
        </button>
      `;
      card.querySelector("button").addEventListener("click", () => handleShopBuy(pack));
      list.appendChild(card);
    }

    // Optional Watch Ad for +100 Coins
    const adCoinsCard = document.createElement("div");
    adCoinsCard.className = "ck-shop-row-card";
    adCoinsCard.innerHTML = `
      <div class="ck-shop-row-left">
        <span style="font-size:2.1rem;line-height:1;" aria-hidden="true">🎬</span>
        <div>
          <h4 class="ck-shop-item-title">${t("free_ad_coins")}</h4>
          <p class="ck-shop-item-desc">${t("watch_ad")}</p>
        </div>
      </div>
      <button type="button" class="ck-btn-pink ck-title-white" style="min-height:40px;padding:6px 14px;font-size:0.84rem;">
        ${t("watch_ad")}
      </button>
    `;
    adCoinsCard.querySelector("button").addEventListener("click", () => openRewardedAdModal("ad_coins"));
    list.appendChild(adCoinsCard);

    el.shopContentArea.appendChild(list);
  }

  function renderShopCoinsBoosters() {
    // Strictly COINS ONLY: Hammer=150, Swap Glove=200, Rocket=250
    const list = document.createElement("div");
    list.className = "ck-shop-list";
    for (const b of shopConfig.coinsBoosters) {
      const owned = Number(player.boosters[b.id] || 0);
      const card = document.createElement("div");
      card.className = "ck-shop-row-card";
      card.innerHTML = `
        <div class="ck-shop-row-left">
          <img src="${b.icon}" alt="">
          <div>
            <h4 class="ck-shop-item-title">${isAr() ? b.nameAr : b.nameEn} (${owned})</h4>
            <p class="ck-shop-item-desc">${isAr() ? b.descAr : b.descEn}</p>
          </div>
        </div>
        <button type="button" class="ck-btn-gold ck-title-white" data-buy-coins="${b.id}" style="min-height:40px;padding:6px 14px;font-size:0.88rem;">
          🪙 ${b.costCoins}
        </button>
      `;
      card.querySelector("button").addEventListener("click", () => handleShopBuy(b));
      list.appendChild(card);
    }

    // Optional Watch Ad for Free Booster
    const adBoosterCard = document.createElement("div");
    adBoosterCard.className = "ck-shop-row-card";
    adBoosterCard.innerHTML = `
      <div class="ck-shop-row-left">
        <span style="font-size:2.1rem;line-height:1;" aria-hidden="true">🎬</span>
        <div>
          <h4 class="ck-shop-item-title">${t("free_ad_booster")}</h4>
          <p class="ck-shop-item-desc">${t("watch_ad")}</p>
        </div>
      </div>
      <button type="button" class="ck-btn-pink ck-title-white" style="min-height:40px;padding:6px 14px;font-size:0.84rem;">
        ${t("watch_ad")}
      </button>
    `;
    adBoosterCard.querySelector("button").addEventListener("click", () => openRewardedAdModal("ad_booster"));
    list.appendChild(adBoosterCard);

    el.shopContentArea.appendChild(list);
  }

  function renderShopRareGemVault() {
    // Strictly RARE GEMS ONLY: Rainbow Lollipop=15, Magic Wand=20, VIP Crown=50, +5 Moves=15, Extra Spin=10
    const gridWrap = document.createElement("div");
    gridWrap.className = "ck-shop-grid-2";
    for (const item of shopConfig.rareGemVault) {
      const isOwnedCrown = item.id === "vip_crown_avatar" && player.vipCrown;
      let countBadge = "";
      if (item.id === "revive_5_moves") countBadge = ` (${player.reviveTokens || 0})`;
      else if (item.id === "extra_spin") countBadge = ` (${player.extraSpins || 0})`;
      else if (item.id !== "vip_crown_avatar") countBadge = ` (${player.boosters[item.id] || 0})`;

      const card = document.createElement("div");
      card.className = "ck-shop-gem-card";
      card.innerHTML = `
        <img src="${item.icon}" alt="">
        <h4 class="ck-shop-item-title" style="font-size:0.84rem;">${isAr() ? item.nameAr : item.nameEn}${countBadge}</h4>
        <p class="ck-shop-item-desc" style="font-size:0.68rem;">${isAr() ? item.descAr : item.descEn}</p>
        <button type="button" class="ck-btn-gem ck-title-white" data-buy-gem="${item.id}" ${isOwnedCrown ? "disabled" : ""} style="width:100%;font-size:0.86rem;">
          ${isOwnedCrown ? `✓ ${t("owned")}` : `💎 ${item.costGems}`}
        </button>
      `;
      card.querySelector("button").addEventListener("click", () => handleShopBuy(item));
      gridWrap.appendChild(card);
    }
    el.shopContentArea.appendChild(gridWrap);
  }

  // ---- Royal Events & Interactive Daily Lucky Spin Wheel ----
  function getTodayIso() {
    return new Date().toISOString().slice(0, 10);
  }

  function hasFreeDailySpin() {
    return player.lastDailySpinDate !== getTodayIso();
  }

  function openEventsModal() {
    renderEventsModal();
    openModal(el.eventsModal);
  }

  function renderEventsModal() {
    const freeAvail = hasFreeDailySpin();
    const extra = Number(player.extraSpins || 0);
    el.eventSpinSub.textContent = freeAvail
      ? isAr()
        ? "دورة يومية مجانية جاهزة الآن!"
        : "1 Free Daily Spin ready now!"
      : isAr()
      ? `الدورات الإضافية المتاحة: ${extra}`
      : `Extra spins ready: ${extra}`;

    const rank = Math.max(1, 10 - Math.floor(player.starCupPoints / 60));
    el.eventCupBtnLabel.textContent = isAr()
      ? `المركز #${rank} · ${player.starCupPoints} ⭐`
      : `RANK #${rank} · ${player.starCupPoints} ⭐`;

    const keys = Math.min(5, player.treasureKeys || 0);
    el.treasureKeysFill.style.width = `${(keys / 5) * 100}%`;
    el.treasureBtnLabel.textContent =
      keys >= 5
        ? isAr()
          ? "افتح الصندوق الملكي!"
          : "OPEN ROYAL CHEST!"
        : isAr()
        ? `${keys} / 5 مفاتيح`
        : `${keys} / 5 KEYS`;
  }

  function buildLuckyWheelSvg() {
    const slices = Core.LUCKY_WHEEL_SLICES;
    const count = slices.length;
    const angleStep = 360 / count;
    const cx = 100;
    const cy = 100;
    const r = 98;
    let svg = "";

    for (let i = 0; i < count; i++) {
      const startDeg = i * angleStep - 90;
      const endDeg = startDeg + angleStep;
      const rad1 = (startDeg * Math.PI) / 180;
      const rad2 = (endDeg * Math.PI) / 180;
      const x1 = cx + r * Math.cos(rad1);
      const y1 = cy + r * Math.sin(rad1);
      const x2 = cx + r * Math.cos(rad2);
      const y2 = cy + r * Math.sin(rad2);
      const midRad = ((startDeg + angleStep / 2) * Math.PI) / 180;
      const tx = cx + 62 * Math.cos(midRad);
      const ty = cy + 62 * Math.sin(midRad);
      const textAngle = startDeg + angleStep / 2;

      svg += `
        <path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z"
              fill="${slices[i].color}" stroke="#FFF7E6" stroke-width="2" />
        <text x="${tx}" y="${ty}" fill="#5C2D0C" font-family="Fredoka, Cairo, sans-serif" font-weight="800"
              font-size="9.5" text-anchor="middle" dominant-baseline="middle"
              transform="rotate(${textAngle}, ${tx}, ${ty})">
          ${isAr() ? slices[i].labelAr : slices[i].labelEn}
        </text>
      `;
    }
    el.luckyWheelDisc.innerHTML = svg;
  }

  function openLuckyWheelModal() {
    closeModal(el.eventsModal);
    buildLuckyWheelSvg();
    updateLuckyWheelStatus();
    openModal(el.luckyWheelModal);
  }

  function updateLuckyWheelStatus() {
    const free = hasFreeDailySpin();
    const extra = Number(player.extraSpins || 0);
    el.wheelStatusText.textContent = free
      ? isAr()
        ? "لديك 1 دورة يومية مجانية!"
        : "1 Free Daily Spin ready!"
      : extra > 0
      ? isAr()
        ? `لديك ${extra} دورة إضافية جاهزة!`
        : `${extra} Extra Spin(s) ready!`
      : isAr()
      ? "اشترِ دورة إضافية مقابل 10 جواهر!"
      : "Get an Extra Spin for 10 Rare Gems!";
    el.spinWheelBtn.disabled = wheelSpinning || (!free && extra <= 0);
  }

  async function spinLuckyWheel() {
    if (wheelSpinning) return;
    const free = hasFreeDailySpin();
    if (!free && (player.extraSpins || 0) <= 0) {
      showToast(isAr() ? "لا توجد دورات مجانية!" : "No spins left!");
      return;
    }

    wheelSpinning = true;
    if (free) {
      player.lastDailySpinDate = getTodayIso();
    } else {
      player.extraSpins -= 1;
    }
    savePlayerState();
    updateLuckyWheelStatus();
    AudioMgr.play("chest_unlock");

    const slices = Core.LUCKY_WHEEL_SLICES;
    const winIdx = Math.floor(Math.random() * slices.length);
    const sliceAngle = 360 / slices.length;
    const targetSliceCenter = winIdx * sliceAngle + sliceAngle / 2;
    const spins = 5 * 360;
    const targetMod = (360 - targetSliceCenter) % 360;
    const currentMod = wheelRotationDeg % 360;
    const delta = spins + ((targetMod - currentMod + 360) % 360);
    wheelRotationDeg += delta;

    el.luckyWheelDisc.style.transform = `rotate(${wheelRotationDeg}deg)`;
    await wait(3300);

    const prize = slices[winIdx];
    Core.applyRewardBundle(player, prize.reward, Date.now());
    savePlayerState();
    AudioMgr.play("win_fanfare");
    updateMapHudAndHeader();
    updateBoosterBarUI();
    showToast(`${isAr() ? "مبروك! ربحت" : "You won"} ${isAr() ? prize.labelAr : prize.labelEn}!`);

    wheelSpinning = false;
    updateLuckyWheelStatus();
  }

  function buyExtraSpinFromWheel() {
    const res = Core.applyShopPurchase(player, { id: "extra_spin", costGems: 10 }, Date.now());
    if (!res.ok) {
      AudioMgr.play("ui_click");
      showToast(t("not_enough_gems"));
      return;
    }
    player = res.player;
    savePlayerState();
    AudioMgr.play("gem");
    updateMapHudAndHeader();
    updateLuckyWheelStatus();
    showToast(isAr() ? "تم شراء دورة إضافية!" : "Extra Lucky Spin added!");
  }

  function handleClaimTreasureChest() {
    if ((player.treasureKeys || 0) < 5) {
      AudioMgr.play("ui_click");
      showToast(isAr() ? "اربح المراحل لجمع 5 مفاتيح!" : "Win levels to collect 5 keys!");
      return;
    }
    player.treasureKeys = 0;
    player.treasureChestsOpened = (player.treasureChestsOpened || 0) + 1;
    Core.applyRewardBundle(player, { coins: 300, gems: 10, rainbow_lollipop: 1 }, Date.now());
    savePlayerState();
    AudioMgr.play("chest_unlock");
    updateMapHudAndHeader();
    renderEventsModal();
    showToast(isAr() ? "فتحت الكنز! +300 عملة و +10 جواهر!" : "Royal Chest Opened! +300 Coins & +10 Gems!");
  }

  // ---- Refill Lives Modal (ref_lives.jpg) ----
  function openLivesModal() {
    renderLivesModal();
    openModal(el.livesModal);
  }

  function renderLivesModal(regenInfo) {
    const info = regenInfo || Core.syncHeartRegen(player, Date.now());
    player = info.player;
    el.livesHeartsRow.innerHTML = "";
    for (let i = 1; i <= Core.MAX_HEARTS; i++) {
      const sp = document.createElement("span");
      sp.className = `ck-heart-gem ${i === 3 ? "is-center" : ""} ${!info.isInfinite && i > player.hearts ? "is-empty" : ""}`;
      sp.textContent = info.isInfinite ? "💖" : "❤️";
      el.livesHeartsRow.appendChild(sp);
    }

    if (info.isInfinite) {
      el.livesCountText.textContent = `∞ ${t("infinite")}`;
      el.livesTimerText.textContent = Core.formatTimerMMSS(info.infiniteRemainingSec);
    } else if (player.hearts >= Core.MAX_HEARTS) {
      el.livesCountText.textContent = `${Core.MAX_HEARTS} / ${Core.MAX_HEARTS} ${t("full")}`;
      el.livesTimerText.textContent = t("hearts_full_hint");
    } else {
      el.livesCountText.textContent = `${player.hearts} / ${Core.MAX_HEARTS}`;
      el.livesTimerText.textContent = `${t("hearts_regen_hint")} ${Core.formatTimerMMSS(info.nextHeartInSec)}`;
    }
  }

  // ---- Optional Non-Intrusive Rewarded Ads (Strictly User-Triggered) ----
  function openRewardedAdModal(context) {
    if (adWatching) return;
    pendingAdContext = context;
    el.adProgressFill.style.width = "0%";
    el.adStartWatchBtn.disabled = false;
    el.adStartWatchLabel.textContent = t("ad_watch_claim");

    const summaryMap = {
      ad_coins: isAr() ? "المكافأة: +100 عملة ذهبية" : "Reward: +100 Coins",
      ad_heart: isAr() ? "المكافأة: +1 قلب ملكي" : "Reward: +1 Royal Heart",
      ad_booster: isAr() ? "المكافأة: +1 معزز مجاني" : "Reward: +1 Free Booster",
      ad_moves: isAr() ? "المكافأة: +5 حركات إضافية" : "Reward: +5 Extra Moves",
      ad_double_coins: isAr()
        ? `المكافأة: +${lastVictoryRewardCoins} عملة إضافية (×2)`
        : `Reward: +${lastVictoryRewardCoins} Bonus Coins (×2)`,
    };
    el.adRewardSummary.textContent = summaryMap[context] || summaryMap.ad_coins;
    openModal(el.rewardedAdModal);
  }

  async function runRewardedAdPlayback() {
    if (adWatching || !pendingAdContext) return;
    adWatching = true;
    el.adStartWatchBtn.disabled = true;
    el.adStartWatchLabel.textContent = t("ad_watching");
    AudioMgr.play("ui_click");

    for (let step = 1; step <= 10; step++) {
      el.adProgressFill.style.width = `${step * 10}%`;
      await wait(140);
    }

    const ctx = pendingAdContext;
    pendingAdContext = null;
    adWatching = false;
    closeModal(el.rewardedAdModal);

    if (ctx === "ad_coins") {
      player.coins += 100;
      AudioMgr.play("coin");
      showToast(isAr() ? "حصلت على +100 عملة!" : "+100 Coins claimed!");
    } else if (ctx === "ad_heart") {
      player.hearts = Math.min(Core.MAX_HEARTS, player.hearts + 1);
      AudioMgr.play("gem");
      showToast(isAr() ? "حصلت على +1 قلب!" : "+1 Heart claimed!");
    } else if (ctx === "ad_booster") {
      const pool = ["hammer", "magic_wand", "swap_glove"];
      const picked = pool[Math.floor(Math.random() * pool.length)];
      player.boosters[picked] = (player.boosters[picked] || 0) + 1;
      AudioMgr.play("chest_unlock");
      showToast(isAr() ? "حصلت على معزز مجاني!" : "Free Booster claimed!");
    } else if (ctx === "ad_moves") {
      movesLeft += 5;
      gameEnded = false;
      closeModal(el.outOfMovesModal);
      updateGameplayHud();
      AudioMgr.play("win_fanfare");
      showToast(isAr() ? "حصلت على +5 حركات!" : "+5 Moves claimed!");
      scheduleIdleHint();
    } else if (ctx === "ad_double_coins" && !victoryAdDoubled) {
      victoryAdDoubled = true;
      player.coins += lastVictoryRewardCoins;
      el.victoryCoinsVal.textContent = `+${lastVictoryRewardCoins * 2}`;
      el.victoryDoubleAdBtn.disabled = true;
      AudioMgr.play("coin");
      showToast(isAr() ? "تمت مضاعفة العملات ×2!" : "Coins Doubled ×2!");
    }

    savePlayerState();
    updateMapHudAndHeader();
    updateBoosterBarUI();
    if (!el.livesModal.classList.contains("hidden")) renderLivesModal();
    if (!el.shopModal.classList.contains("hidden")) renderShopModal();
  }

  // ---- Wire All UI Event Listeners ----
  function bindEvents() {
    // Splash Screen
    el.splashPlayBtn.addEventListener("click", () => {
      AudioMgr.play("ui_click");
      showScreen("map");
    });
    el.splashLangBtn.addEventListener("click", toggleLanguage);
    el.splashMuteBtn.addEventListener("click", toggleMute);

    [el.loginGoogleBtn, el.loginFacebookBtn, el.loginGuestBtn].forEach((btn) => {
      btn.addEventListener("click", () => {
        AudioMgr.play("ui_click");
        player.accountType = btn.dataset.account;
        if (player.accountType === "google" && player.name === "SweetRoyalty") {
          player.name = "CandyPlayer";
        } else if (player.accountType === "facebook" && player.name === "SweetRoyalty") {
          player.name = "RoyalGuest";
        }
        savePlayerState();
        syncAccountButtons();
        showToast(
          isAr()
            ? `تم تسجيل الدخول عبر ${btn.textContent.trim()}`
            : `Signed in with ${btn.textContent.trim()}`
        );
      });
    });

    // Keyboard Play support on Splash Screen & Escape closes modals
    window.addEventListener("keydown", (e) => {
      if (activeScreen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        AudioMgr.play("ui_click");
        showScreen("map");
      } else if (e.key === "Escape") {
        closeAllModals();
      }
    });

    // Map Top HUD & Chapter Pager
    el.hudHeartsBtn.addEventListener("click", openLivesModal);
    el.hudCoinsBtn.addEventListener("click", () => openShopModal("coins_gems"));
    el.hudGemsBtn.addEventListener("click", () => openShopModal("gem_vault"));
    el.mapLangBtn.addEventListener("click", toggleLanguage);

    el.mapPrevChapterBtn.addEventListener("click", () => {
      AudioMgr.play("ui_click");
      currentChapter = Math.max(0, currentChapter - 1);
      renderMapChapter(false);
    });
    el.mapNextChapterBtn.addEventListener("click", () => {
      AudioMgr.play("ui_click");
      currentChapter = Math.min(Math.floor((Core.MAX_LEVELS - 1) / LEVELS_PER_CHAPTER), currentChapter + 1);
      renderMapChapter(false);
    });
    el.mapJumpCurrentBtn.addEventListener("click", () => {
      AudioMgr.play("ui_click");
      openPreLevelModal(player.currentLevel);
    });

    // Bottom 5-Tab Navigation Bar: Play | Shop | Events | Profile | Settings
    el.navPlayBtn.addEventListener("click", () => {
      AudioMgr.play("ui_click");
      openPreLevelModal(player.currentLevel);
    });
    el.navShopBtn.addEventListener("click", () => openShopModal("coins_boosters"));
    el.navEventsBtn.addEventListener("click", openEventsModal);
    el.navProfileBtn.addEventListener("click", openProfileModal);
    el.navSettingsBtn.addEventListener("click", () => {
      syncAccountButtons();
      syncMuteButtons();
      openModal(el.settingsModal);
    });

    // Gameplay Controls & Boosters
    el.gameBackMapBtn.addEventListener("click", () => {
      AudioMgr.play("ui_click");
      clearTimeout(idleHintTimer);
      armedBooster = null;
      showScreen("map");
    });
    el.gameMuteBtn.addEventListener("click", toggleMute);
    el.gameSettingsBtn.addEventListener("click", () => {
      syncAccountButtons();
      syncMuteButtons();
      openModal(el.settingsModal);
    });
    el.cancelBoosterBtn.addEventListener("click", () => {
      armedBooster = null;
      updateBoosterBarUI();
    });
    el.tutorialSkipBtn.addEventListener("click", () => {
      AudioMgr.play("ui_click");
      completeTutorial();
    });

    el.boosterHammerBtn.addEventListener("click", () => toggleArmBooster("hammer"));
    el.boosterWandBtn.addEventListener("click", () => toggleArmBooster("magic_wand"));
    el.boosterGloveBtn.addEventListener("click", () => toggleArmBooster("swap_glove"));
    el.gameWatchAdBtn.addEventListener("click", () => openRewardedAdModal("ad_booster"));

    el.boardGrid.addEventListener("pointerdown", onBoardPointerDown);
    el.boardGrid.addEventListener("pointermove", onBoardPointerMove);
    el.boardGrid.addEventListener("pointerup", onBoardPointerUp);
    el.boardGrid.addEventListener("pointercancel", () => {
      pointerDragStart = null;
    });

    // Pre-Level Modal
    el.preLevelPlayBtn.addEventListener("click", () => {
      AudioMgr.play("ui_click");
      startLevel(pendingLevelNumber, preLevelSelection);
    });

    // Victory Modal
    el.victoryDoubleAdBtn.addEventListener("click", () => {
      if (!victoryAdDoubled) openRewardedAdModal("ad_double_coins");
    });
    el.victoryNextBtn.addEventListener("click", () => {
      AudioMgr.play("ui_click");
      closeModal(el.victoryModal);
      openPreLevelModal(Math.min(Core.MAX_LEVELS, levelData.level + 1));
    });
    el.victoryMapBtn.addEventListener("click", () => {
      AudioMgr.play("ui_click");
      closeModal(el.victoryModal);
      showScreen("map");
    });

    // Out of Moves Modal
    el.oomGemReviveBtn.addEventListener("click", handleGemRevive);
    el.oomWatchAdBtn.addEventListener("click", () => openRewardedAdModal("ad_moves"));
    el.oomTryAgainBtn.addEventListener("click", handleTryAgainAfterLoss);

    // Edit Profile Modal
    el.saveProfileBtn.addEventListener("click", saveProfileChanges);

    // Events & Lucky Wheel
    el.openLuckyWheelBtn.addEventListener("click", openLuckyWheelModal);
    el.spinWheelBtn.addEventListener("click", spinLuckyWheel);
    el.buyExtraSpinBtn.addEventListener("click", buyExtraSpinFromWheel);
    el.claimStarCupBtn.addEventListener("click", () => {
      AudioMgr.play("ui_click");
      showToast(
        isAr()
          ? `نقاطك في كأس النجوم: ${player.starCupPoints} ⭐`
          : `Star Cup Score: ${player.starCupPoints} ⭐ — Win levels to climb!`
      );
    });
    el.claimTreasureBtn.addEventListener("click", handleClaimTreasureChest);

    // Lives Modal
    el.refillCoinsBtn.addEventListener("click", () => {
      const res = Core.applyShopPurchase(player, { id: "refill_hearts", costCoins: 150 }, Date.now());
      if (!res.ok) {
        showToast(t("not_enough_coins"));
        return;
      }
      player = res.player;
      savePlayerState();
      AudioMgr.play("coin");
      updateMapHudAndHeader();
      renderLivesModal();
      showToast(isAr() ? "تمت تعبئة القلوب!" : "Hearts Refilled!");
    });
    el.refillAdBtn.addEventListener("click", () => openRewardedAdModal("ad_heart"));
    el.openInfiniteHeartsShopBtn.addEventListener("click", () => {
      closeModal(el.livesModal);
      openShopModal("hearts");
    });

    // Settings Modal
    el.settingsMuteToggleBtn.addEventListener("click", toggleMute);
    el.settingsLangToggleBtn.addEventListener("click", toggleLanguage);
    el.settingsRestartLevelBtn.addEventListener("click", () => {
      closeModal(el.settingsModal);
      if (levelData) startLevel(levelData.level);
    });
    el.settingsBackToSplashBtn.addEventListener("click", () => {
      closeModal(el.settingsModal);
      clearTimeout(idleHintTimer);
      showScreen("title");
    });

    // Rewarded Ad Modal
    el.adStartWatchBtn.addEventListener("click", runRewardedAdPlayback);

    // Generic modal close buttons
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-close-modal");
        closeModal($(id));
      });
    });
  }

  // ---- Expose Clean Test & Inspection Hook ----
  window.CandyKingdomApp = {
    getState: () => ({
      activeScreen,
      lang: player.lang,
      muted: player.muted,
      player: { ...player, boosters: { ...player.boosters } },
      level: levelData?.level || null,
      score,
      movesLeft,
      targets: targets.map((g) => ({ ...g })),
      tutorialVisible: !el.tutorialLayer.classList.contains("hidden"),
    }),
    showScreen,
    openPreLevelModal,
    startLevel,
    openShopModal,
    openProfileModal,
    openEventsModal,
    openLivesModal,
    previewVictory: () => {
      if (!levelData) {
        levelData = Core.normalizeLevelData({ level: 1 }, 1);
      }
      score = 2600;
      movesLeft = 10;
      return handleVictory();
    },
    previewOutOfMoves: () => {
      if (!levelData) {
        levelData = Core.normalizeLevelData({ level: 1 }, 1);
      }
      movesLeft = 0;
      gameEnded = true;
      handleOutOfMoves();
    },
    makeFirstValidMove: async () => {
      if (!grid || isBusy || gameEnded) return false;
      const mv = levelData?.level === 1 ? getStageOneTutorialMove() : Core.findFirstValidMove(grid);
      if (!mv) return false;
      await handleSwapAttempt(mv.from.r, mv.from.c, mv.to.r, mv.to.c, false);
      return true;
    },
  };

  // ---- Boot ----
  async function init() {
    bindEvents();
    applyLanguageToUI();
    await loadExternalConfigs();

    setInterval(syncResourcesTick, 1000);
    syncResourcesTick();

    const params = new URLSearchParams(window.location.search);
    if (params.get("autostart") === "1") {
      await startLevel(player.currentLevel || 1);
    } else {
      showScreen("title");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
