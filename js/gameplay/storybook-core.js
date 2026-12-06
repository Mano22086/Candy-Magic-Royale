(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.StorybookCore = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  const STORYBOOK_SPREADS = [
    {
      spreadIndex: 1,
      image: 'book_spread_1.webp',
      fallbackImages: ['book_spread_1.png', 'book_spread_1.webp'],
      left: {
        id: 1,
        index: 1,
        spreadIndex: 1,
        side: 'left',
        nameAr: 'مملكة البهجة',
        rangeLabel: '1–50',
        stageStart: 1,
        stageEnd: 50,
        unlockStage: 1,
        boardBg: 'board_bgs/board_bg_1_joy.webp',
        stageMap: 'maps_4k/straight_map_1_joy_4k.webp',
        stageMapFallback: 'stage_maps/stage_map_1_joy.webp',
      },
      right: {
        id: 2,
        index: 2,
        spreadIndex: 1,
        side: 'right',
        nameAr: 'مملكة الآيس كريم',
        rangeLabel: '51–100',
        stageStart: 51,
        stageEnd: 100,
        unlockStage: 51,
        boardBg: 'board_bgs/board_bg_2_icecream.webp',
        stageMap: 'maps_4k/straight_map_2_icecream_4k.webp',
        stageMapFallback: 'stage_maps/stage_map_2_icecream.webp',
      },
    },
    {
      spreadIndex: 2,
      image: 'book_spread_2.webp',
      fallbackImages: ['book_spread_2.png', 'book_spread_2.webp'],
      left: {
        id: 3,
        index: 3,
        spreadIndex: 2,
        side: 'left',
        nameAr: 'مملكة الشوكولاتة',
        rangeLabel: '101–150',
        stageStart: 101,
        stageEnd: 150,
        unlockStage: 101,
        boardBg: 'board_bgs/board_bg_4_chocolate.webp',
        stageMap: 'maps_4k/straight_map_4_chocolate_4k.webp',
        stageMapFallback: 'stage_maps/stage_map_4_chocolate.webp',
      },
      right: {
        id: 4,
        index: 4,
        spreadIndex: 2,
        side: 'right',
        nameAr: 'مملكة الليمون والنعناع',
        rangeLabel: '151–200',
        stageStart: 151,
        stageEnd: 200,
        unlockStage: 151,
        boardBg: 'board_bgs/board_bg_1_joy.webp',
        stageMap: 'maps_4k/straight_map_1_joy_4k.webp',
        stageMapFallback: 'stage_maps/stage_map_1_joy.webp',
      },
    },
    {
      spreadIndex: 3,
      image: 'book_spread_3.webp',
      fallbackImages: ['book_spread_3.png', 'book_spread_3.webp'],
      left: {
        id: 5,
        index: 5,
        spreadIndex: 3,
        side: 'left',
        nameAr: 'مملكة الكريستال',
        rangeLabel: '201–250',
        stageStart: 201,
        stageEnd: 250,
        unlockStage: 201,
        boardBg: 'board_bgs/board_bg_2_icecream.webp',
        stageMap: 'maps_4k/straight_map_2_icecream_4k.webp',
        stageMapFallback: 'stage_maps/stage_map_2_icecream.webp',
      },
      right: {
        id: 6,
        index: 6,
        spreadIndex: 3,
        side: 'right',
        nameAr: 'مملكة الفراولة',
        rangeLabel: '251–300',
        stageStart: 251,
        stageEnd: 300,
        unlockStage: 251,
        boardBg: 'board_bgs/board_bg_3_strawberry.webp',
        stageMap: 'maps_4k/straight_map_3_strawberry_4k.webp',
        stageMapFallback: 'stage_maps/stage_map_3_strawberry.webp',
      },
    },
    {
      spreadIndex: 4,
      image: 'book_spread_4.webp',
      fallbackImages: ['book_spread_4.png', 'book_spread_4.webp'],
      left: {
        id: 7,
        index: 7,
        spreadIndex: 4,
        side: 'left',
        nameAr: 'مملكة الكراميل',
        rangeLabel: '301–350',
        stageStart: 301,
        stageEnd: 350,
        unlockStage: 301,
        boardBg: 'board_bgs/board_bg_5_caramel.webp',
        stageMap: 'maps_4k/straight_map_5_caramel_4k.webp',
        stageMapFallback: 'stage_maps/stage_map_5_caramel.webp',
      },
      right: {
        id: 8,
        index: 8,
        spreadIndex: 4,
        side: 'right',
        nameAr: 'مملكة المارشملو',
        rangeLabel: '351–400',
        stageStart: 351,
        stageEnd: 400,
        unlockStage: 351,
        boardBg: 'board_bgs/board_bg_3_strawberry.webp',
        stageMap: 'maps_4k/straight_map_3_strawberry_4k.webp',
        stageMapFallback: 'stage_maps/stage_map_3_strawberry.webp',
      },
    },
    {
      spreadIndex: 5,
      image: 'book_spread_5.webp',
      fallbackImages: ['book_spread_5.png', 'book_spread_5.webp'],
      left: {
        id: 9,
        index: 9,
        spreadIndex: 5,
        side: 'left',
        nameAr: 'مملكة التوت الأزرق',
        rangeLabel: '401–450',
        stageStart: 401,
        stageEnd: 450,
        unlockStage: 401,
        boardBg: 'board_bgs/board_bg_4_chocolate.webp',
        stageMap: 'maps_4k/straight_map_4_chocolate_4k.webp',
        stageMapFallback: 'stage_maps/stage_map_4_chocolate.webp',
      },
      right: {
        id: 10,
        index: 10,
        spreadIndex: 5,
        side: 'right',
        nameAr: 'مملكة الفشار والحلوى',
        rangeLabel: '451–500',
        stageStart: 451,
        stageEnd: 500,
        unlockStage: 451,
        boardBg: 'board_bgs/board_bg_5_caramel.webp',
        stageMap: 'maps_4k/straight_map_5_caramel_4k.webp',
        stageMapFallback: 'stage_maps/stage_map_5_caramel.webp',
      },
    },
  ];

  const ALL_KINGDOMS = STORYBOOK_SPREADS.flatMap((sp) => [sp.left, sp.right]);

  function getKingdomById(id) {
    const idx = Math.max(1, Math.min(ALL_KINGDOMS.length, Number(id) || 1));
    return ALL_KINGDOMS[idx - 1];
  }

  function getKingdomForStage(stageNum) {
    const s = Math.max(1, Number(stageNum) || 1);
    const id = Math.min(10, Math.floor((s - 1) / 50) + 1);
    return getKingdomById(id);
  }

  function getSpreadForKingdom(kingdomId) {
    const k = getKingdomById(kingdomId);
    return STORYBOOK_SPREADS[k.spreadIndex - 1] || STORYBOOK_SPREADS[0];
  }

  function isKingdomUnlocked(kingdomOrId, highestStage) {
    const k = typeof kingdomOrId === 'object' && kingdomOrId ? kingdomOrId : getKingdomById(kingdomOrId);
    const highest = Math.max(1, Number(highestStage) || 1);
    return highest >= k.unlockStage;
  }

  function normalizeGoalKey(raw) {
    const s = String(raw || '').trim().toLowerCase();
    if (!s) return '';
    if (s.startsWith('color_')) return s.slice(6);
    if (s.startsWith('candy_')) return s.slice(6);
    if (s === 'ice' || s === 'icecube') return 'ice_cube';
    if (s === 'cake' || s === 'cake_bomb') return 'cake_bomb_2x2';
    if (s === 'bomb' || s === 'timebomb') return 'time_bomb';
    if (s === 'egg' || s === 'mysteryegg') return 'mystery_egg';
    if (s === 'cherry') return 'cherries';
    return s;
  }

  function goalMatchesEvent(goal, eventKind, eventId) {
    if (!goal || goal.remaining <= 0) return false;
    const gKind = String(goal.kind || '').toLowerCase();
    const gType = normalizeGoalKey(goal.type || goal.id);
    const eKind = String(eventKind || '').toLowerCase();
    const eId = normalizeGoalKey(eventId);
    if (!eId) return false;

    if (gKind && eKind && gKind !== eKind) {
      // Allow matching if eventType matches goal.type directly
      if (normalizeGoalKey(goal.type) !== eId) return false;
    }

    if (gType === eId) return true;
    // Allow matching base frosting tiers when goal id is generic 'frosting'
    if (gType === 'frosting' && eId.startsWith('frosting')) return true;
    if (eId === 'frosting' && gType.startsWith('frosting')) return true;
    return false;
  }

  function applyGoalProgress(goals, event) {
    const list = Array.isArray(goals) ? goals : [];
    const kind = event?.kind || '';
    const id = event?.id || event?.type || event?.color || '';
    const amount = Math.max(1, Number(event?.amount ?? 1) || 1);

    let matchedOnce = false;
    let changed = false;
    const newlyCompleted = [];

    const nextGoals = list.map((goal) => {
      if (matchedOnce || !goalMatchesEvent(goal, kind, id)) {
        return goal;
      }
      matchedOnce = true;
      const prevRem = Math.max(0, Number(goal.remaining ?? goal.target ?? 0));
      if (prevRem <= 0) return goal;
      const nextRem = Math.max(0, prevRem - amount);
      changed = true;
      const updated = {
        ...goal,
        remaining: nextRem,
      };
      if (nextRem === 0 && prevRem > 0) {
        newlyCompleted.push(updated);
      }
      return updated;
    });

    return {
      goals: changed ? nextGoals : list.slice(),
      changed,
      newlyCompleted,
    };
  }

  function getComboFeedback(combo, specialCombo = null) {
    if (specialCombo) {
      const map = {
        double_color_bomb: { calloutKey: 'legendary', wordEn: 'Divine!', wordAr: 'ملكي!', sfxPitch: 1.35 },
        color_bomb_special: { calloutKey: 'divine', wordEn: 'Divine!', wordAr: 'ملكي!', sfxPitch: 1.3 },
        color_bomb_normal: { calloutKey: 'delicious', wordEn: 'Delicious!', wordAr: 'مذهل!', sfxPitch: 1.24 },
        bomb_rocket: { calloutKey: 'divine', wordEn: 'Divine!', wordAr: 'ملكي!', sfxPitch: 1.3 },
        double_bomb: { calloutKey: 'divine', wordEn: 'Divine!', wordAr: 'ملكي!', sfxPitch: 1.32 },
        striped_striped: { calloutKey: 'tasty', wordEn: 'Tasty!', wordAr: 'لذيذ!', sfxPitch: 1.16 },
        fish_special: { calloutKey: 'delicious', wordEn: 'Delicious!', wordAr: 'مذهل!', sfxPitch: 1.22 },
        fish_fish: { calloutKey: 'sweet', wordEn: 'Sweet!', wordAr: 'رائع!', sfxPitch: 1.08 },
      };
      const cfg = map[specialCombo] || { calloutKey: 'divine', wordEn: 'Divine!', wordAr: 'ملكي!', sfxPitch: 1.28 };
      return {
        playMatchPopOnly: false,
        playComboSound: true,
        ...cfg,
      };
    }

    const c = Math.max(0, Number(combo) || 0);
    if (c <= 1) {
      return {
        playMatchPopOnly: true,
        calloutKey: null,
        wordEn: null,
        wordAr: null,
        playComboSound: false,
        sfxPitch: 1.0,
      };
    }
    if (c === 2) {
      return {
        playMatchPopOnly: false,
        calloutKey: 'sweet',
        wordEn: 'Sweet!',
        wordAr: 'رائع!',
        playComboSound: true,
        sfxPitch: 1.08,
      };
    }
    if (c === 3) {
      return {
        playMatchPopOnly: false,
        calloutKey: 'tasty',
        wordEn: 'Tasty!',
        wordAr: 'لذيذ!',
        playComboSound: true,
        sfxPitch: 1.16,
      };
    }
    if (c === 4) {
      return {
        playMatchPopOnly: false,
        calloutKey: 'delicious',
        wordEn: 'Delicious!',
        wordAr: 'مذهل!',
        playComboSound: true,
        sfxPitch: 1.24,
      };
    }
    return {
      playMatchPopOnly: false,
      calloutKey: 'divine',
      wordEn: 'Divine!',
      wordAr: 'ملكي!',
      playComboSound: true,
      sfxPitch: 1.32,
    };
  }

  function evalQuadraticBezier(p0, p1, p2, t) {
    const u = Math.max(0, Math.min(1, Number(t) || 0));
    const omt = 1 - u;
    return {
      x: omt * omt * p0.x + 2 * omt * u * p1.x + u * u * p2.x,
      y: omt * omt * p0.y + 2 * omt * u * p1.y + u * u * p2.y,
    };
  }

  return {
    STORYBOOK_SPREADS,
    ALL_KINGDOMS,
    getKingdomById,
    getKingdomForStage,
    getSpreadForKingdom,
    isKingdomUnlocked,
    normalizeGoalKey,
    applyGoalProgress,
    getComboFeedback,
    evalQuadraticBezier,
  };
});
