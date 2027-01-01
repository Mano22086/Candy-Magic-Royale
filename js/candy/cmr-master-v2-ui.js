/* =====================================================================
 * Candy Magic Royale — Ultimate Blank Master V2 Asset & UI Module
 * Mounts all production WebP sprites, 20 avatars, 15 hollow frames,
 * 10 endless badge tiers, 6 locked/unlocked events, 200-card album JSON,
 * endless badges/quests JSON, and exact overlay/map API helpers.
 * ===================================================================== */
(function (root) {
  "use strict";

  const AVATARS_20 = [
    { id: "avatar_01", file: "01_prince.webp", label: "Prince", labelAr: "الأمير" },
    { id: "avatar_02", file: "02_princess.webp", label: "Princess", labelAr: "الأميرة" },
    { id: "avatar_03", file: "03_wizard.webp", label: "Wizard", labelAr: "الساحر" },
    { id: "avatar_04", file: "04_viking.webp", label: "Viking", labelAr: "الفايكنج" },
    { id: "avatar_05", file: "05_dark_queen.webp", label: "Dark Queen", labelAr: "الملكة المظلمة" },
    { id: "avatar_06", file: "06_pirate.webp", label: "Pirate", labelAr: "القرصان" },
    { id: "avatar_07", file: "07_cowboy.webp", label: "Cowboy", labelAr: "راعي البقر" },
    { id: "avatar_08", file: "08_astronaut.webp", label: "Astronaut", labelAr: "رائد الفضاء" },
    { id: "avatar_09", file: "09_chef.webp", label: "Royal Chef", labelAr: "الشيف الملكي" },
    { id: "avatar_10", file: "10_firefighter.webp", label: "Firefighter", labelAr: "الإطفائي" },
    { id: "avatar_11", file: "11_knight.webp", label: "Knight", labelAr: "الفارس" },
    { id: "avatar_12", file: "12_elf_archer.webp", label: "Elf Archer", labelAr: "رامي الجان" },
    { id: "avatar_13", file: "13_ice_queen.webp", label: "Ice Queen", labelAr: "ملكة الجليد" },
    { id: "avatar_14", file: "14_cat_girl.webp", label: "Cat Hero", labelAr: "بطلة القطة" },
    { id: "avatar_15", file: "15_panda.webp", label: "Panda", labelAr: "الباندا" },
    { id: "avatar_16", file: "16_mummy.webp", label: "Mummy", labelAr: "المومياء" },
    { id: "avatar_17", file: "17_vampire.webp", label: "Vampire", labelAr: "مصاص الدماء" },
    { id: "avatar_18", file: "18_frankenstein.webp", label: "Frankie", labelAr: "فرانكي" },
    { id: "avatar_19", file: "19_clown.webp", label: "Jester", labelAr: "المهرج" },
    { id: "avatar_20", file: "20_genie.webp", label: "Genie", labelAr: "المارد" },
  ].map((a) => ({
    ...a,
    path: `./04_avatars_20_circular_rgba/${a.file}`,
  }));

  // Measured exact inner-circle coordinates (cx, cy, size%) for each hollow 512x512 RGBA frame
  const FRAMES_15 = [
    { id: "frame_01", file: "01_frame_wooden.webp", label: "Wooden", labelAr: "خشبي", unlockLv: 1, cx: 50.1, cy: 47.8, size: 65, plateY: 80 },
    { id: "frame_02", file: "02_frame_bronze.webp", label: "Bronze", labelAr: "برونزي", unlockLv: 5, cx: 49.9, cy: 47.9, size: 65, plateY: 80 },
    { id: "frame_03", file: "03_frame_silver_laurel.webp", label: "Silver Laurel", labelAr: "فضي", unlockLv: 12, cx: 50.1, cy: 47.9, size: 65, plateY: 80 },
    { id: "frame_04", file: "04_frame_steel_sapphire.webp", label: "Steel Sapphire", labelAr: "فولاذ ياقوتي", unlockLv: 20, cx: 49.8, cy: 46.7, size: 64, plateY: 79 },
    { id: "frame_05", file: "05_frame_ivory_filigree.webp", label: "Ivory Filigree", labelAr: "عاجي ملكي", unlockLv: 30, cx: 50.1, cy: 45.7, size: 64, plateY: 79 },
    { id: "frame_06", file: "06_frame_emerald_vine.webp", label: "Emerald Vine", labelAr: "زمردي", unlockLv: 45, cx: 49.9, cy: 46.4, size: 61, plateY: 79 },
    { id: "frame_07", file: "07_frame_frost_ice.webp", label: "Frost Ice", labelAr: "جليدي", unlockLv: 60, cx: 49.9, cy: 48.0, size: 55, plateY: 80 },
    { id: "frame_08", file: "08_frame_amethyst_pearl.webp", label: "Amethyst Pearl", labelAr: "جمشت ولؤلؤ", unlockLv: 80, cx: 49.8, cy: 47.9, size: 57, plateY: 80 },
    { id: "frame_09", file: "09_frame_crimson_rose_crown.webp", label: "Crimson Rose", labelAr: "قرمزي ملكي", unlockLv: 100, cx: 49.9, cy: 47.8, size: 58, plateY: 80 },
    { id: "frame_10", file: "10_frame_golden_sunburst.webp", label: "Golden Sunburst", labelAr: "شمس ذهبية", unlockLv: 125, cx: 49.9, cy: 48.6, size: 56, plateY: 80 },
    { id: "frame_11", file: "11_frame_golden_lion_wings.webp", label: "Golden Lion", labelAr: "الأسد الذهبي", unlockLv: 150, cx: 49.8, cy: 49.2, size: 54, plateY: 80 },
    { id: "frame_12", file: "12_frame_phoenix_flame.webp", label: "Phoenix Flame", labelAr: "شعلة العنقاء", unlockLv: 180, cx: 50.1, cy: 48.7, size: 55, plateY: 80 },
    { id: "frame_13", file: "13_frame_royal_crown_wings.webp", label: "Royal Crown", labelAr: "التاج الملكي", unlockLv: 220, cx: 55.1, cy: 47.1, size: 50, plateY: 80 },
    { id: "frame_14", file: "14_frame_cosmic_crescent.webp", label: "Cosmic Crescent", labelAr: "الهلال الكوني", unlockLv: 260, cx: 49.9, cy: 47.5, size: 57, plateY: 80 },
    { id: "frame_15", file: "15_frame_mythic_rainbow_crown.webp", label: "Mythic Rainbow", labelAr: "تاج قوس قزح", unlockLv: 300, cx: 49.7, cy: 49.7, size: 50, plateY: 80 },
  ].map((f) => ({
    ...f,
    path: `./05_avatar_frames_15_rgba/${f.file}`,
  }));

  const BADGE_TIERS_10 = [
    { tier: 1, roman: "I", label: "BRONZE", labelAr: "برونزي", file: "01_badge_tier_bronze.webp" },
    { tier: 2, roman: "II", label: "SILVER", labelAr: "فضي", file: "02_badge_tier_silver.webp" },
    { tier: 3, roman: "III", label: "GOLD", labelAr: "ذهبي", file: "03_badge_tier_gold.webp" },
    { tier: 4, roman: "IV", label: "EMERALD", labelAr: "زمردي", file: "04_badge_tier_emerald.webp" },
    { tier: 5, roman: "V", label: "SAPPHIRE", labelAr: "ياقوتي أزرق", file: "05_badge_tier_sapphire.webp" },
    { tier: 6, roman: "VI", label: "AMETHYST", labelAr: "جمشت", file: "06_badge_tier_amethyst.webp" },
    { tier: 7, roman: "VII", label: "RUBY", labelAr: "ياقوتي أحمر", file: "07_badge_tier_ruby.webp" },
    { tier: 8, roman: "VIII", label: "DIAMOND", labelAr: "ماسي", file: "08_badge_tier_diamond.webp" },
    { tier: 9, roman: "IX", label: "MYTHIC", labelAr: "أسطوري", file: "09_badge_tier_mythic.webp" },
    { tier: 10, roman: "X+", label: "ETERNAL", labelAr: "أبدي", file: "10_badge_tier_eternal_rainbow.webp" },
  ].map((t) => ({
    ...t,
    path: `./09_endless_badge_tiers_10_rgba/${t.file}`,
  }));

  // Mandatory 6 side events (DEFAULT locked BW + padlock -> full color on unlock)
  const SIDE_EVENTS_6 = [
    {
      id: "royalPass",
      side: "left",
      btnId: "btnEventRoyalPass",
      file: "event_01_royal_pass_crown.webp",
      unlockLevel: 20,
      titleEn: "ROYAL PASS",
      titleAr: "البطاقة الملكية",
      descEn: "Reach Level 20 to unlock the Royal Pass crown rewards track.",
      descAr: "وصل إلى المستوى 20 لفتح مسار جوائز البطاقة الملكية.",
    },
    {
      id: "cardAlbum",
      side: "left",
      btnId: "btnEventCardAlbum",
      file: "event_02_card_pack_album.webp",
      unlockLevel: 35,
      titleEn: "CARD ALBUM",
      titleAr: "ألبوم البطاقات",
      descEn: "Reach Level 35 to collect 200 royal cards across 20 packs.",
      descAr: "وصل إلى المستوى 35 لجمع 200 بطاقة ملكية في 20 باك.",
    },
    {
      id: "treasureDig",
      side: "left",
      btnId: "btnEventTreasureDig",
      file: "event_03_treasure_dig.webp",
      unlockLevel: 50,
      titleEn: "TREASURE DIG",
      titleAr: "حفر الكنز",
      descEn: "Reach Level 50 to shatter ice blocks and uncover royal relics.",
      descAr: "وصل إلى المستوى 50 لكسر مكعبات الجليد واكتشاف الكنوز.",
    },
    {
      id: "luckyGift",
      side: "right",
      btnId: "btnEventLuckyGift",
      file: "event_04_lucky_gift_box.webp",
      unlockLevel: 75,
      titleEn: "LUCKY GIFT BOX",
      titleAr: "صندوق الحظ",
      descEn: "Reach Level 75 to climb the Lucky Tower gift boxes.",
      descAr: "وصل إلى المستوى 75 لتسلق برج صناديق الهدايا.",
    },
    {
      id: "goldenHour",
      side: "right",
      btnId: "btnEventGoldenHour",
      file: "event_05_golden_hour_x2.webp",
      unlockLevel: 100,
      titleEn: "GOLDEN HOUR ×2",
      titleAr: "الساعة الذهبية ×2",
      descEn: "Reach Level 100 to double your coins & rewards during Happy Hour.",
      descAr: "وصل إلى المستوى 100 لمضاعفة عملاتك ومكافآتك.",
    },
    {
      id: "royalVault",
      side: "right",
      btnId: "btnEventRoyalVault",
      file: "event_06_royal_vault.webp",
      unlockLevel: 125,
      titleEn: "ROYAL VAULT",
      titleAr: "الخزنة الملكية",
      descEn: "Reach Level 125 to unlock the 6-Key Crystal Royal Vault.",
      descAr: "وصل إلى المستوى 125 لفتح الخزنة الملكية ذات الـ 6 مفاتيح.",
    },
  ].map((e) => ({
    ...e,
    lockedSrc: `./01_main_hud/modular_parts/03_event_icons_6_locked_bw/${e.file}`,
    unlockedSrc: `./01_main_hud/modular_parts/03_event_icons_6_unlocked/${e.file}`,
  }));

  const ASSETS = {
    brandingIcon: "./00_branding/candy_magic_royale_app_icon_rgba.webp",
    screens: {
      victoryBlankForWebm: "./00_production_blank_ready/18_victory_screen_blank_for_webm.jpg",
      victoryBlankNoText: "./00_production_blank_ready/18_victory_screen_blank_notext.jpg",
      boardEntryBlank: "./00_production_blank_ready/19_board_entry_loading_blank.jpg",
      boardEntryBlankNoText: "./00_production_blank_ready/19_board_entry_loading_blank_notext.jpg",
      outOfMovesBlankNoText: "./00_production_blank_ready/20_out_of_moves_blank_notext.jpg",
      levelFailedBlankNoText: "./00_production_blank_ready/21_level_failed_blank_notext.jpg",
      levelStartBlankNoText: "./00_production_blank_ready/22_level_start_blank_notext.jpg",
      boardGameplayBg: "./00_production_blank_ready/24_board_gameplay_bg_blank.jpg",
      boardEntryBarFill: "./00_production_blank_ready/board_entry_loading_bar_fill_rgba.webp",
      bannerLevelComplete: "./03_banners_rgba/banner_level_complete_rgba.webp",
      bannerOutOfMoves: "./03_banners_rgba/banner_out_of_moves_rgba.webp",
      bannerWinNoText: "./00_production_blank_ready/banner_win_blank_notext_rgba.webp",
      bannerOomNoText: "./00_production_blank_ready/banner_oom_blank_notext_rgba.webp",
    },
    mainHud: {
      topBar: "./01_main_hud/top_hud_bar_only_no_profile_rgba.webp",
      bottomBar: "./01_main_hud/bottom_hud_play_english.webp",
      btnSettingsGear: "./01_main_hud/modular_parts/01_top_hud_parts/btn_settings_gear.webp",
      counterCoins: "./01_main_hud/modular_parts/01_top_hud_parts/counter_coins_blank.webp",
      counterDiamonds: "./01_main_hud/modular_parts/01_top_hud_parts/counter_diamonds_blank.webp",
      counterHearts: "./01_main_hud/modular_parts/01_top_hud_parts/counter_hearts_blank.webp",
      counterStars: "./01_main_hud/modular_parts/01_top_hud_parts/counter_stars_blank.webp",
      btnPlay: "./01_main_hud/modular_parts/02_bottom_hud_parts/btn_play_center.webp",
      btnQuests: "./01_main_hud/modular_parts/02_bottom_hud_parts/btn_quests.webp",
      btnRank: "./01_main_hud/modular_parts/02_bottom_hud_parts/btn_rank.webp",
      btnShop: "./01_main_hud/modular_parts/02_bottom_hud_parts/btn_shop.webp",
      btnWheel: "./01_main_hud/modular_parts/02_bottom_hud_parts/btn_wheel.webp",
    },
    boardHud: {
      topBar: "./02_board_hud_and_boosters_blank/01_top_board_hud_blank.webp",
      bottomBoosterBar: "./02_board_hud_and_boosters_blank/02_bottom_booster_bar_blank.webp",
      countCircle: "./02_board_hud_and_boosters_blank/03_booster_count_circle_blank.webp",
      plusButton: "./02_board_hud_and_boosters_blank/04_booster_plus_button.webp",
    },
    stars: {
      barFill: "./03_stars_and_fill_bar/star_bar_fill.webp",
      entryBarFill: "./03_stars_and_fill_bar/board_entry_loading_bar_fill_rgba.webp",
      litGold: "./03_stars_and_fill_bar/star_lit_gold.webp",
      unlitEmpty: "./03_stars_and_fill_bar/star_unlit_empty.webp",
      litCrystal: "./03_stars_and_fill_bar/star_lit_crystal.webp",
      unlitCrystal: "./03_stars_and_fill_bar/star_unlit_crystal.webp",
      victory3Fallback: "./03_stars_and_fill_bar/victory_3_stars_transparent_rgba.webp",
      victoryEmptySockets: "./03_stars_and_fill_bar/victory_empty_star_sockets_panel_rgba.webp",
    },
    boosters: {
      hammer: "./13_standalone_boosters_rewards_wheel/booster_01_hammer.webp",
      rocket: "./13_standalone_boosters_rewards_wheel/booster_02_rocket.webp",
      bomb: "./13_standalone_boosters_rewards_wheel/booster_03_bomb.webp",
      wand: "./13_standalone_boosters_rewards_wheel/booster_04_wand.webp",
    },
    rewards: {
      coins: "./13_standalone_boosters_rewards_wheel/reward_01_coins_stack.webp",
      diamond: "./13_standalone_boosters_rewards_wheel/reward_02_diamond_gem.webp",
      heart: "./13_standalone_boosters_rewards_wheel/reward_03_ruby_heart.webp",
      chest: "./13_standalone_boosters_rewards_wheel/reward_04_royal_chest.webp",
    },
    luckyWheel: "./13_standalone_boosters_rewards_wheel/lucky_wheel_8_slices_blank_rgba.webp",
    uiKit: {
      hubCard: "./06_profile_ui_kit_blank_rgba/01_windows_and_bars/hub_card_blank.webp",
      inputPill: "./06_profile_ui_kit_blank_rgba/01_windows_and_bars/input_pill_dark_blank.webp",
      scrollbar: "./06_profile_ui_kit_blank_rgba/01_windows_and_bars/scrollbar_vertical.webp",
      titleRibbon: "./06_profile_ui_kit_blank_rgba/01_windows_and_bars/title_ribbon_blank.webp",
      windowSubscreen: "./06_profile_ui_kit_blank_rgba/01_windows_and_bars/window_subscreen_blank.webp",
      xpBar: "./06_profile_ui_kit_blank_rgba/01_windows_and_bars/xp_progress_bar_blank.webp",
      btnBack: "./06_profile_ui_kit_blank_rgba/02_buttons_and_badges/btn_back_gold.webp",
      btnNext: "./06_profile_ui_kit_blank_rgba/02_buttons_and_badges/btn_next_gold.webp",
      btnPrimaryEmerald: "./06_profile_ui_kit_blank_rgba/02_buttons_and_badges/btn_primary_emerald_blank.webp",
      btnSecondaryGold: "./06_profile_ui_kit_blank_rgba/02_buttons_and_badges/btn_secondary_gold_blank.webp",
      checkmarkGreen: "./06_profile_ui_kit_blank_rgba/02_buttons_and_badges/icon_checkmark_green.webp",
      notifDotRed: "./06_profile_ui_kit_blank_rgba/02_buttons_and_badges/icon_notif_dot_red.webp",
      padlockGold: "./06_profile_ui_kit_blank_rgba/02_buttons_and_badges/icon_padlock_gold.webp",
    },
    sectionIcons: {
      achievements: "./06_profile_ui_kit_blank_rgba/03_section_icons/icon_01_achievements_trophy.webp",
      levelShield: "./06_profile_ui_kit_blank_rgba/03_section_icons/icon_02_level_shield_blank.webp",
      rankMedal: "./06_profile_ui_kit_blank_rgba/03_section_icons/icon_03_rank_medal_blank.webp",
      badgesWing: "./06_profile_ui_kit_blank_rgba/03_section_icons/icon_04_badges_star_wing.webp",
      framesEmpty: "./06_profile_ui_kit_blank_rgba/03_section_icons/icon_05_frames_empty.webp",
      avatarsCards: "./06_profile_ui_kit_blank_rgba/03_section_icons/icon_06_avatars_cards_blank.webp",
      teamShield: "./06_profile_ui_kit_blank_rgba/03_section_icons/icon_07_team_shield_crest.webp",
      rankDiamond: "./06_profile_ui_kit_blank_rgba/03_section_icons/icon_08_rank_diamond_crest.webp",
    },
    videos: {
      stars1: "./assets/stars_1.webm",
      stars2: "./assets/stars_2.webm",
      stars3: "./assets/stars_3.webm",
    },
  };

  function getAvatarDef(id) {
    const key = String(id || "avatar_01").replace(/^avatar_(\d+)$/, (_, n) => `avatar_${String(n).padStart(2, "0")}`);
    return AVATARS_20.find((a) => a.id === key) || AVATARS_20[0];
  }

  function getFrameDef(id) {
    const key = String(id || "frame_01").replace(/^frame_(\d+)$/, (_, n) => `frame_${String(n).padStart(2, "0")}`);
    return FRAMES_15.find((f) => f.id === key) || FRAMES_15[0];
  }

  function isFrameUnlocked(frameDef, playerObj) {
    if (!frameDef) return false;
    const lv = Math.max(1, Number(playerObj?.highestStage) || 1);
    return lv >= (frameDef.unlockLv || 1);
  }

  function computeTotalStars(starsByStage) {
    if (!starsByStage || typeof starsByStage !== "object") return 0;
    let total = 0;
    for (const v of Object.values(starsByStage)) {
      const n = Number(v) || 0;
      if (n > 0) total += Math.min(3, Math.round(n));
    }
    return total;
  }

  function createFramedAvatarV2(avatarId, frameId, sizePx = 76, levelNum = null, photoUrl = "") {
    const av = getAvatarDef(avatarId);
    const fr = getFrameDef(frameId);
    const wrap = document.createElement("div");
    wrap.className = "cm-v2-framed-avatar";
    wrap.style.width = `${sizePx}px`;
    wrap.style.height = `${sizePx}px`;

    const mask = document.createElement("div");
    mask.className = "cm-v2-avatar-mask";
    mask.style.left = `${fr.cx}%`;
    mask.style.top = `${fr.cy}%`;
    mask.style.width = `${fr.size}%`;
    mask.style.height = `${fr.size}%`;

    const avImg = document.createElement("img");
    avImg.className = "cm-v2-avatar-img";
    avImg.src = photoUrl || av.path;
    avImg.alt = av.label;
    avImg.onerror = () => { avImg.src = "./icon-192.png"; };
    mask.appendChild(avImg);

    const frImg = document.createElement("img");
    frImg.className = "cm-v2-frame-img";
    frImg.src = fr.path;
    frImg.alt = "";
    frImg.draggable = false;

    wrap.appendChild(mask);
    wrap.appendChild(frImg);

    if (levelNum !== null && levelNum !== undefined && levelNum !== "") {
      const lvEl = document.createElement("div");
      lvEl.className = "cm-v2-avatar-level cm-num-white";
      lvEl.style.top = `${fr.plateY}%`;
      lvEl.textContent = String(levelNum);
      wrap.appendChild(lvEl);
    }
    return wrap;
  }

  /* ---------- Dual Save Key Sync (existing SAVE_KEY + "cmr_save") ---------- */
  const CMR_MAP_SAVE_KEY = "cmr_save";

  function readCmrMapSave() {
    try {
      const raw = JSON.parse(localStorage.getItem(CMR_MAP_SAVE_KEY) || "null");
      if (raw && typeof raw === "object") {
        return {
          level: Math.max(1, Number(raw.level) || 1),
          stars: raw.stars && typeof raw.stars === "object" ? { ...raw.stars } : {},
        };
      }
    } catch {}
    return null;
  }

  function writeCmrMapSave(level, starsByStage) {
    try {
      const payload = {
        level: Math.max(1, Math.round(Number(level) || 1)),
        stars: starsByStage && typeof starsByStage === "object" ? { ...starsByStage } : {},
      };
      localStorage.setItem(CMR_MAP_SAVE_KEY, JSON.stringify(payload));
      return payload;
    } catch {
      return null;
    }
  }

  /* ---------- Safe Map Iframe API Controller ---------- */
  const mapBridge = {
    iframe: null,
    ready: false,
    pendingSync: null,
    pendingCompleteStars: null,
    pollTimer: null,

    attach(iframeEl, getInitialProgress) {
      this.iframe = iframeEl;
      if (!iframeEl) return;

      const checkReady = () => {
        try {
          const api = iframeEl.contentWindow && iframeEl.contentWindow.CandyMap;
          if (api && typeof api.setProgress === "function" && typeof api.completeLevel === "function") {
            this.ready = true;
            if (this.pollTimer) { clearInterval(this.pollTimer); this.pollTimer = null; }
            const init = typeof getInitialProgress === "function" ? getInitialProgress() : null;
            if (this.pendingSync) {
              api.setProgress(this.pendingSync.level, this.pendingSync.stars);
              this.pendingSync = null;
            } else if (init) {
              api.setProgress(init.level, init.stars);
            }
            if (this.pendingCompleteStars !== null) {
              const s = this.pendingCompleteStars;
              this.pendingCompleteStars = null;
              setTimeout(() => {
                try { iframeEl.contentWindow.CandyMap.completeLevel(s); } catch {}
              }, 120);
            }
            return true;
          }
        } catch {}
        return false;
      };

      iframeEl.addEventListener("load", () => {
        if (!checkReady()) {
          if (this.pollTimer) clearInterval(this.pollTimer);
          let tries = 0;
          this.pollTimer = setInterval(() => {
            tries += 1;
            if (checkReady() || tries > 60) {
              clearInterval(this.pollTimer);
              this.pollTimer = null;
            }
          }, 50);
        }
      });

      checkReady();
    },

    setProgress(level, starsByLevel) {
      const lv = Math.max(1, Math.round(Number(level) || 1));
      const st = starsByLevel && typeof starsByLevel === "object" ? { ...starsByLevel } : {};
      try {
        const api = this.iframe && this.iframe.contentWindow && this.iframe.contentWindow.CandyMap;
        if (api && typeof api.setProgress === "function") {
          api.setProgress(lv, st);
          this.pendingSync = null;
          return true;
        }
      } catch {}
      this.pendingSync = { level: lv, stars: st };
      return false;
    },

    completeLevel(starsEarned) {
      const s = Math.max(1, Math.min(3, Math.round(Number(starsEarned) || 1)));
      try {
        const api = this.iframe && this.iframe.contentWindow && this.iframe.contentWindow.CandyMap;
        if (api && typeof api.completeLevel === "function") {
          this.pendingCompleteStars = null;
          api.completeLevel(s);
          return true;
        }
      } catch {}
      this.pendingCompleteStars = s;
      return false;
    },

    setVisible(visible) {
      const layer = document.getElementById("candyMapLayer");
      if (!layer) return;
      layer.classList.toggle("is-active", Boolean(visible));
    },
  };

  /* ---------- Blank Ribbon Banner with Dynamic Localized Text ---------- */
  function playBlankBanner(type, lang = "en", holdMs = 1450) {
    return new Promise((resolve) => {
      const isWin = type === "win";
      const isAr = lang === "ar";
      const overlay = document.createElement("div");
      overlay.className = "cm-banner-overlay";
      if (isAr) overlay.setAttribute("dir", "rtl");

      const wrap = document.createElement("div");
      wrap.className = `cm-v2-banner-wrap ${isWin ? "cm-banner-win" : "cm-banner-oom"}`;

      const img = document.createElement("img");
      img.src = isWin ? ASSETS.screens.bannerWinNoText : ASSETS.screens.bannerOomNoText;
      img.alt = isWin ? "LEVEL COMPLETE!" : "OUT OF MOVES!";
      img.className = "cm-banner-img";

      const txt = document.createElement("div");
      txt.className = `cm-v2-banner-text ${isWin ? "cm-text-gold-outline" : "cm-text-white-ruby"}`;
      if (isAr) txt.classList.add("cm-lang-ar");
      txt.textContent = isWin
        ? (isAr ? "اكتمل المستوى!" : "LEVEL COMPLETE!")
        : (isAr ? "نفدت الحركات!" : "OUT OF MOVES!");

      wrap.appendChild(img);
      wrap.appendChild(txt);
      overlay.appendChild(wrap);
      document.body.appendChild(overlay);

      setTimeout(() => {
        wrap.classList.add("cm-banner-exit");
        overlay.style.transition = "opacity 0.28s ease-in";
        overlay.style.opacity = "0";
        setTimeout(() => {
          overlay.remove();
          resolve();
        }, 300);
      }, holdMs);
    });
  }

  /* ---------- Board Entry Loading Screen (REAL Emerald Fill Sprite!) ---------- */
  function showBoardEntryOverlay(levelNum, goalsHtml = "", lang = "en") {
    const existing = document.getElementById("cmBoardEntryOverlay");
    if (existing) existing.remove();
    const isAr = lang === "ar";

    const backdrop = document.createElement("div");
    backdrop.id = "cmBoardEntryOverlay";
    backdrop.className = "cm-v2-entry-backdrop";
    if (isAr) backdrop.setAttribute("dir", "rtl");

    const stage = document.createElement("div");
    stage.className = "cm-entry-stage";

    stage.innerHTML = `
      <img class="cm-entry-bg" src="${ASSETS.screens.boardEntryBlankNoText}" alt="" />
      <div class="cm-v2-entry-level-label cm-text-gold-outline">${isAr ? "المستوى" : "LEVEL"}</div>
      <div class="cm-entry-level-num cm-num-white">${Math.max(1, Number(levelNum) || 1)}</div>
      <div class="cm-v2-entry-goals-label cm-text-gold">${isAr ? "الأهداف" : "GOALS"}</div>
      <div class="cm-entry-goals">${goalsHtml}</div>
      <div class="cm-entry-bar-track">
        <img class="cm-entry-bar-fill-img" src="${ASSETS.screens.boardEntryBarFill}" alt="" />
        <div class="cm-entry-bar-label cm-num-base">${isAr ? "جاري التحميل... 0%" : "LOADING... 0%"}</div>
      </div>
    `;

    backdrop.appendChild(stage);
    document.body.appendChild(backdrop);

    const setPct = (pct) => {
      const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
      if (window.CMROverlays && typeof window.CMROverlays.setEntryProgress === "function") {
        window.CMROverlays.setEntryProgress(stage, clamped);
      } else {
        const fillImg = stage.querySelector(".cm-entry-bar-fill-img");
        if (fillImg) fillImg.style.setProperty("--cm-pct", `${clamped}%`);
      }
      const label = stage.querySelector(".cm-entry-bar-label");
      if (label) {
        label.textContent = clamped >= 100
          ? (isAr ? "جاهز!" : "READY!")
          : (isAr ? `جاري التحميل... ${Math.round(clamped)}%` : `LOADING... ${Math.round(clamped)}%`);
      }
    };

    return {
      el: backdrop,
      stage,
      setProgress: setPct,
      close: () => {
        backdrop.classList.add("is-fading-out");
        setTimeout(() => backdrop.remove(), 220);
      },
    };
  }

  /* ---------- Load 200 Cards & Endless Badges/Quests JSON ---------- */
  const DATA = {
    cards: null,
    badgesAndQuests: null,
    loaded: false,
    async loadAll() {
      if (this.loaded) return this;
      const [cardsRes, bqRes] = await Promise.allSettled([
        fetch("./10_data/candy_magic_200_cards.json").then((r) => (r.ok ? r.json() : null)),
        fetch("./10_data/candy_magic_endless_badges_and_quests.json").then((r) => (r.ok ? r.json() : null)),
      ]);
      if (cardsRes.status === "fulfilled" && cardsRes.value) this.cards = cardsRes.value;
      if (bqRes.status === "fulfilled" && bqRes.value) this.badgesAndQuests = bqRes.value;
      this.loaded = true;
      return this;
    },
    getBadgeTierSprite(tierNum) {
      const idx = Math.max(0, Math.min(9, (Math.max(1, Number(tierNum) || 1) - 1)));
      return BADGE_TIERS_10[idx];
    },
    computeBadgeReward(tierNum) {
      const n = Math.max(1, Number(tierNum) || 1);
      return {
        coins: Math.round((400 * Math.pow(1.38, n - 1)) / 10) * 10,
        gems: Math.round(20 * Math.pow(1.35, n - 1)),
      };
    },
  };

  root.CMRV2 = {
    AVATARS_20,
    FRAMES_15,
    BADGE_TIERS_10,
    SIDE_EVENTS_6,
    ASSETS,
    DATA,
    getAvatarDef,
    getFrameDef,
    isFrameUnlocked,
    computeTotalStars,
    createFramedAvatarV2,
    readCmrMapSave,
    writeCmrMapSave,
    mapBridge,
    playBlankBanner,
    showBoardEntryOverlay,
  };
})(typeof window !== "undefined" ? window : globalThis);
