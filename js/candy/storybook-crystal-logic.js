(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.CMRStorybook = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const STORYBOOK_SPREADS = [
    {
      spreadIndex: 0,
      assetFile: "book_spread_1.webp",
      titleAr: "الفصل الأول: بهجة البداية والآيس كريم",
      kingdoms: [
        {
          id: 1,
          name: "مملكة البهجة",
          sub: "المراحل 1 - 50",
          startStage: 1,
          endStage: 50,
          unlockStage: 1,
          mapAssetIndex: 1,
          side: "right",
          accent: "#fbbf24",
        },
        {
          id: 2,
          name: "مملكة الآيس كريم",
          sub: "المراحل 51 - 100",
          startStage: 51,
          endStage: 100,
          unlockStage: 51,
          mapAssetIndex: 2,
          side: "left",
          accent: "#38bdf8",
        },
      ],
    },
    {
      spreadIndex: 1,
      assetFile: "book_spread_2.webp",
      titleAr: "الفصل الثاني: الشوكولاتة والليمون",
      kingdoms: [
        {
          id: 3,
          name: "مملكة الشوكولاتة",
          sub: "المراحل 101 - 150",
          startStage: 101,
          endStage: 150,
          unlockStage: 101,
          mapAssetIndex: 4,
          side: "right",
          accent: "#d97706",
        },
        {
          id: 4,
          name: "مملكة الليمون والنعناع",
          sub: "المراحل 151 - 200",
          startStage: 151,
          endStage: 200,
          unlockStage: 151,
          mapAssetIndex: 1,
          side: "left",
          accent: "#4ade80",
        },
      ],
    },
    {
      spreadIndex: 2,
      assetFile: "book_spread_3.webp",
      titleAr: "الفصل الثالث: الكريستال والفراولة",
      kingdoms: [
        {
          id: 5,
          name: "مملكة الكريستال",
          sub: "المراحل 201 - 250",
          startStage: 201,
          endStage: 250,
          unlockStage: 201,
          mapAssetIndex: 2,
          side: "right",
          accent: "#60a5fa",
        },
        {
          id: 6,
          name: "مملكة الفراولة",
          sub: "المراحل 251 - 300",
          startStage: 251,
          endStage: 300,
          unlockStage: 251,
          mapAssetIndex: 3,
          side: "left",
          accent: "#fb7185",
        },
      ],
    },
    {
      spreadIndex: 3,
      assetFile: "book_spread_4.webp",
      titleAr: "الفصل الرابع: الكراميل والمارشملو",
      kingdoms: [
        {
          id: 7,
          name: "مملكة الكراميل",
          sub: "المراحل 301 - 350",
          startStage: 301,
          endStage: 350,
          unlockStage: 301,
          mapAssetIndex: 5,
          side: "right",
          accent: "#f59e0b",
        },
        {
          id: 8,
          name: "مملكة المارشملو",
          sub: "المراحل 351 - 400",
          startStage: 351,
          endStage: 400,
          unlockStage: 351,
          mapAssetIndex: 3,
          side: "left",
          accent: "#f472b6",
        },
      ],
    },
    {
      spreadIndex: 4,
      assetFile: "book_spread_5.webp",
      titleAr: "الفصل الخامس: التوت الأزرق والفشار الملكي",
      kingdoms: [
        {
          id: 9,
          name: "مملكة التوت الأزرق",
          sub: "المراحل 401 - 450",
          startStage: 401,
          endStage: 450,
          unlockStage: 401,
          mapAssetIndex: 2,
          side: "right",
          accent: "#818cf8",
        },
        {
          id: 10,
          name: "مملكة الفشار والحلوى",
          sub: "المراحل 451 - 500",
          startStage: 451,
          endStage: 500,
          unlockStage: 451,
          mapAssetIndex: 5,
          side: "left",
          accent: "#facc15",
        },
      ],
    },
  ];

  const ALL_KINGDOMS = STORYBOOK_SPREADS.flatMap(function (spread) {
    return spread.kingdoms.map(function (k) {
      return Object.assign({}, k, {
        spreadIndex: spread.spreadIndex,
        spreadAssetFile: spread.assetFile,
      });
    });
  });

  function getKingdomById(kingdomId) {
    const id = Math.max(1, Math.min(10, Math.floor(Number(kingdomId) || 1)));
    return ALL_KINGDOMS[id - 1];
  }

  function getKingdomForStage(stageNum) {
    const stage = Math.max(1, Math.min(500, Math.floor(Number(stageNum) || 1)));
    const idx = Math.min(9, Math.floor((stage - 1) / 50));
    return ALL_KINGDOMS[idx];
  }

  function getSpreadIndexForStage(stageNum) {
    const k = getKingdomForStage(stageNum);
    return k ? k.spreadIndex : 0;
  }

  function isKingdomUnlocked(kingdomId, highestStage) {
    const k = getKingdomById(kingdomId);
    const maxReached = Math.max(1, Math.floor(Number(highestStage) || 1));
    return maxReached >= k.unlockStage;
  }

  function decrementGoalImmutable(goals, kind, id) {
    if (!Array.isArray(goals)) return [];
    let updated = false;
    return goals.map(function (g) {
      if (
        !updated &&
        g &&
        g.kind === kind &&
        (id == null || g.id === id) &&
        Number(g.remaining) > 0
      ) {
        updated = true;
        const nextRem = Math.max(0, Number(g.remaining) - 1);
        return Object.assign({}, g, {
          remaining: nextRem,
          completedNow: nextRem === 0,
        });
      }
      return g;
    });
  }

  function resolveComboFeedback(comboCount, specialComboKind) {
    if (specialComboKind) {
      if (specialComboKind === "double_color_ball") {
        return { wordKey: "legendary", text: "أسطوري! ⚡👑", level: 5 };
      }
      if (specialComboKind === "color_bomb" || specialComboKind === "color_rocket" || specialComboKind === "color_fish") {
        return { wordKey: "divine", text: "مذهل! ✨", level: 4 };
      }
      if (specialComboKind === "double_bomb" || specialComboKind === "bomb_rocket") {
        return { wordKey: "divine", text: "انفجار ملكي! 💥", level: 4 };
      }
      if (specialComboKind === "double_rocket" || specialComboKind === "fish_special") {
        return { wordKey: "tasty", text: "لذيذ! 🚀", level: 3 };
      }
    }
    const c = Math.max(1, Math.floor(Number(comboCount) || 1));
    if (c <= 1) return null;
    if (c === 2) return { wordKey: "sweet", text: "رائع! 🍬", level: 2 };
    if (c === 3) return { wordKey: "tasty", text: "لذيذ! 🌟", level: 3 };
    if (c === 4) return { wordKey: "divine", text: "مذهل! ✨", level: 4 };
    return { wordKey: "legendary", text: "ملكي أسطوري! 👑", level: 5 };
  }

  return {
    STORYBOOK_SPREADS,
    ALL_KINGDOMS,
    getKingdomById,
    getKingdomForStage,
    getSpreadIndexForStage,
    isKingdomUnlocked,
    decrementGoalImmutable,
    resolveComboFeedback,
  };
});
