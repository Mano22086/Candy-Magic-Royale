(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.CMRWorldMap4k = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const MAP_4K_IMAGE_SRC = "./assets/aistudio/1797002952630_fd70e16b.png";
  const MAP_4K_NATIVE_WIDTH = 2160;
  const MAP_4K_NATIVE_HEIGHT = 14538;
  const STAGES_PER_CYCLE = 92;
  const BOTTOM_DOCK_CLEARANCE = 0;
  const TAP_MOVEMENT_THRESHOLD = 8;

  // Exact path-ordered coordinates (stage 1 at bottom -> stage 92 crown at top)
  // extracted and verified 1:1 from the 2160x14538 4K map asset:
  // [localIndex, cx, cy, bboxW, bboxH, isCrown]
  const RAW_BAKED_NODES = [
    [1, 746, 14491, 132, 92, 0],
    [2, 991, 14263, 132, 84, 0],
    [3, 1341, 14127, 136, 84, 0],
    [4, 1720, 13967, 132, 92, 0],
    [5, 1864, 13700, 128, 80, 0],
    [6, 1833, 13426, 128, 88, 0],
    [7, 1516, 13309, 128, 88, 0],
    [8, 1109, 13449, 128, 88, 0],
    [9, 778, 13564, 132, 92, 0],
    [10, 528, 13386, 128, 84, 0],
    [11, 361, 13107, 128, 84, 0],
    [12, 414, 12816, 128, 84, 0],
    [13, 673, 12586, 124, 84, 0],
    [14, 879, 12370, 120, 76, 0],
    [15, 731, 12115, 120, 72, 0],
    [16, 469, 11928, 120, 76, 0],
    [17, 432, 11714, 116, 76, 0],
    [18, 704, 11563, 112, 72, 0],
    [19, 1013, 11611, 112, 72, 0],
    [20, 1233, 11767, 112, 76, 0],
    [21, 1518, 11810, 120, 76, 0],
    [22, 1761, 11717, 112, 68, 0],
    [23, 1783, 11468, 112, 80, 0],
    [24, 1581, 11164, 228, 148, 1],
    [25, 1580, 10809, 132, 68, 0],
    [26, 1753, 10585, 132, 64, 0],
    [27, 1713, 10371, 136, 68, 0],
    [28, 1363, 10318, 140, 76, 0],
    [29, 1024, 10408, 132, 68, 0],
    [30, 718, 10488, 128, 68, 0],
    [31, 444, 10402, 132, 68, 0],
    [32, 468, 10149, 132, 68, 0],
    [33, 799, 9994, 140, 68, 0],
    [34, 987, 9736, 144, 72, 0],
    [35, 749, 9542, 144, 80, 0],
    [36, 448, 9363, 140, 68, 0],
    [37, 385, 9069, 144, 72, 0],
    [38, 547, 8799, 144, 88, 0],
    [39, 963, 8683, 152, 80, 0],
    [40, 1363, 8799, 144, 72, 0],
    [41, 1755, 8791, 148, 76, 0],
    [42, 1874, 8534, 152, 80, 0],
    [43, 1666, 8280, 148, 92, 0],
    [44, 1269, 8120, 148, 88, 0],
    [45, 883, 7933, 148, 92, 0],
    [46, 700, 7636, 148, 72, 0],
    [47, 670, 7265, 228, 148, 1],
    [48, 923, 6948, 144, 96, 0],
    [49, 1305, 6735, 144, 100, 0],
    [50, 1650, 6556, 132, 80, 0],
    [51, 1799, 6263, 132, 92, 0],
    [52, 1732, 6005, 128, 80, 0],
    [53, 1456, 5932, 132, 88, 0],
    [54, 1083, 6038, 136, 88, 0],
    [55, 568, 6145, 136, 92, 0],
    [56, 380, 5848, 136, 88, 0],
    [57, 406, 5500, 132, 84, 0],
    [58, 639, 5243, 132, 84, 0],
    [59, 878, 4979, 136, 88, 0],
    [60, 754, 4743, 132, 84, 0],
    [61, 496, 4572, 124, 84, 0],
    [62, 441, 4247, 128, 76, 0],
    [63, 679, 4071, 120, 80, 0],
    [64, 1085, 4237, 124, 84, 0],
    [65, 1448, 4373, 124, 84, 0],
    [66, 1727, 4227, 128, 84, 0],
    [67, 1765, 3916, 128, 84, 0],
    [68, 1519, 3719, 228, 148, 1],
    [69, 1413, 3499, 132, 92, 0],
    [70, 1169, 3271, 132, 84, 0],
    [71, 820, 3132, 136, 96, 0],
    [72, 440, 2974, 132, 92, 0],
    [73, 296, 2708, 128, 80, 0],
    [74, 327, 2434, 128, 84, 0],
    [75, 645, 2317, 128, 88, 0],
    [76, 1051, 2457, 128, 88, 0],
    [77, 1381, 2573, 132, 88, 0],
    [78, 1632, 2394, 128, 84, 0],
    [79, 1799, 2116, 128, 88, 0],
    [80, 1746, 1824, 128, 84, 0],
    [81, 1488, 1595, 124, 80, 0],
    [82, 1281, 1378, 120, 76, 0],
    [83, 1429, 1122, 120, 80, 0],
    [84, 1691, 937, 120, 76, 0],
    [85, 1728, 722, 116, 72, 0],
    [86, 1456, 571, 112, 72, 0],
    [87, 1146, 619, 112, 72, 0],
    [88, 928, 775, 112, 76, 0],
    [89, 643, 819, 120, 72, 0],
    [90, 400, 725, 112, 68, 0],
    [91, 377, 477, 112, 76, 0],
    [92, 643, 239, 228, 148, 1],
  ];

  const BAKED_STAGE_NODES = Object.freeze(
    RAW_BAKED_NODES.map(function (entry) {
      const index = entry[0];
      const cx = entry[1];
      const cy = entry[2];
      const bw = entry[3];
      const bh = entry[4];
      const isCrown = Boolean(entry[5]);
      return Object.freeze({
        index: index,
        cx: cx,
        cy: cy,
        bw: bw,
        bh: bh,
        xPercent: cx / MAP_4K_NATIVE_WIDTH,
        yPercent: cy / MAP_4K_NATIVE_HEIGHT,
        wPercent: bw / MAP_4K_NATIVE_WIDTH,
        hPercent: bh / MAP_4K_NATIVE_HEIGHT,
        isCrown: isCrown,
      });
    })
  );

  const REALM_CYCLE_TITLES_AR = [
    "وادي الحلويات الملكي",
    "تلال الجيلي والكريستال",
    "غابة المصاصات السحرية",
    "جداول الكراميل السماوية",
    "قمم التاج الماسية",
  ];

  const REALM_CYCLE_TITLES_EN = [
    "Royal Candy Valley",
    "Crystal Jelly Hills",
    "Magic Lollipop Forest",
    "Sky Caramel Streams",
    "Diamond Crown Peaks",
  ];

  function computeTileDrawHeight(viewW, natW, natH) {
    const vw = Math.max(1, Number(viewW) || 390);
    const nw = Math.max(1, Number(natW) || MAP_4K_NATIVE_WIDTH);
    const nh = Math.max(1, Number(natH) || MAP_4K_NATIVE_HEIGHT);
    return (nh / nw) * vw;
  }

  function computeMaxScrollY(tileDrawH, viewH, bottomClearance) {
    const th = Math.max(0, Number(tileDrawH) || 0);
    const vh = Math.max(0, Number(viewH) || 0);
    const clearance = bottomClearance === undefined ? BOTTOM_DOCK_CLEARANCE : Math.max(0, Number(bottomClearance) || 0);
    return Math.max(0, th - vh + clearance);
  }

  function clampScrollY(scrollY, tileDrawH, viewH, bottomClearance) {
    const sy = Number.isFinite(Number(scrollY)) ? Number(scrollY) : 0;
    const maxScrollY = computeMaxScrollY(tileDrawH, viewH, bottomClearance);
    return Math.min(sy, maxScrollY);
  }

  function computeModY(scrollY, tileDrawH) {
    if (!(tileDrawH > 0)) return 0;
    return ((scrollY % tileDrawH) + tileDrawH) % tileDrawH;
  }

  function computeTileSlices(scrollY, tileDrawH, viewH) {
    const slices = [];
    if (!(tileDrawH > 0) || !(viewH > 0)) return slices;
    const modY = computeModY(scrollY, tileDrawH);
    for (let drawY = -modY; drawY < viewH; drawY += tileDrawH) {
      const cycleIndex = Math.round((-scrollY - drawY) / tileDrawH);
      if (cycleIndex >= 0) {
        slices.push({ cycleIndex: cycleIndex, drawY: drawY });
      }
    }
    return slices;
  }

  function getVisibleStageNodes(scrollY, viewW, viewH, tileDrawH, highestStage, starsByStage) {
    const vw = Math.max(1, Number(viewW) || 390);
    const vh = Math.max(1, Number(viewH) || 844);
    const th = Math.max(1, Number(tileDrawH) || computeTileDrawHeight(vw));
    const highest = Math.max(1, Math.floor(Number(highestStage) || 1));
    const starsMap = starsByStage && typeof starsByStage === "object" ? starsByStage : {};
    const slices = computeTileSlices(scrollY, th, vh);
    const visible = [];
    const padY = 96;

    for (let sIdx = 0; sIdx < slices.length; sIdx++) {
      const slice = slices[sIdx];
      const baseStage = slice.cycleIndex * STAGES_PER_CYCLE;
      for (let i = 0; i < BAKED_STAGE_NODES.length; i++) {
        const node = BAKED_STAGE_NODES[i];
        const screenY = slice.drawY + node.yPercent * th;
        if (screenY < -padY || screenY > vh + padY) continue;
        const screenX = node.xPercent * vw;
        const stageNumber = baseStage + node.index;
        const drawW = node.wPercent * vw;
        const drawH = node.hPercent * th;
        const rx = Math.max(22, drawW * 0.56);
        const ry = Math.max(18, drawH * 0.62);
        const status =
          stageNumber < highest ? "completed" : stageNumber === highest ? "current" : "locked";
        const rawStars = Number(starsMap[String(stageNumber)] || 0);
        const stars = Math.max(0, Math.min(3, Math.floor(Number.isFinite(rawStars) ? rawStars : 0)));
        visible.push({
          stageNumber: stageNumber,
          cycleIndex: slice.cycleIndex,
          localIndex: node.index,
          isCrown: node.isCrown,
          x: screenX,
          y: screenY,
          drawW: drawW,
          drawH: drawH,
          rx: rx,
          ry: ry,
          status: status,
          unlocked: stageNumber <= highest,
          stars: stars,
        });
      }
    }
    return visible;
  }

  function hitTestStageNode(pointerX, pointerY, visibleNodes) {
    if (!Array.isArray(visibleNodes) || !visibleNodes.length) return null;
    let bestNode = null;
    let bestNormDist = Infinity;
    for (let i = 0; i < visibleNodes.length; i++) {
      const n = visibleNodes[i];
      const dx = pointerX - n.x;
      const dy = pointerY - n.y;
      const rx = Math.max(18, n.rx || 24);
      const ry = Math.max(16, n.ry || 20);
      const normDist = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
      if (normDist <= 1.25 && normDist < bestNormDist) {
        bestNormDist = normDist;
        bestNode = n;
      }
    }
    return bestNode;
  }

  function computeScrollYForStage(stageNumber, viewH, tileDrawH, bottomClearance) {
    const stage = Math.max(1, Math.floor(Number(stageNumber) || 1));
    const vh = Math.max(1, Number(viewH) || 844);
    const th = Math.max(1, Number(tileDrawH) || computeTileDrawHeight(390));
    const clearance = bottomClearance === undefined ? BOTTOM_DOCK_CLEARANCE : Math.max(0, Number(bottomClearance) || 0);
    const cycleIndex = Math.floor((stage - 1) / STAGES_PER_CYCLE);
    const localIndex = (stage - 1) % STAGES_PER_CYCLE;
    const node = BAKED_STAGE_NODES[localIndex] || BAKED_STAGE_NODES[0];
    const targetScreenY =
      stage <= 2
        ? Math.max(vh * 0.52, vh - Math.max(145, clearance + 42))
        : Math.min(vh * 0.52, Math.max(140, vh - 175));
    const rawScrollY = node.yPercent * th - cycleIndex * th - targetScreenY;
    return clampScrollY(rawScrollY, th, vh, clearance);
  }

  function stepInertia(velocity, dtMs) {
    const v = Number(velocity) || 0;
    const dtFrames = Math.max(0, Math.min(4, (Number(dtMs) || 16.6667) / 16.6667));
    const next = v * Math.pow(0.94, dtFrames);
    return Math.abs(next) < 0.04 ? 0 : next;
  }

  function isTapMovement(startX, startY, endX, endY, threshold) {
    const limit = threshold === undefined ? TAP_MOVEMENT_THRESHOLD : Number(threshold);
    return Math.hypot((Number(endX) || 0) - (Number(startX) || 0), (Number(endY) || 0) - (Number(startY) || 0)) < limit;
  }

  function getRealmBannerForStage(stageNumber) {
    const s = Math.max(1, Math.floor(Number(stageNumber) || 1));
    const cycleIndex = Math.floor((s - 1) / STAGES_PER_CYCLE);
    const worldNum = cycleIndex + 1;
    const firstLevel = cycleIndex * STAGES_PER_CYCLE + 1;
    const lastLevel = (cycleIndex + 1) * STAGES_PER_CYCLE;
    const title = REALM_CYCLE_TITLES_AR[cycleIndex % REALM_CYCLE_TITLES_AR.length];
    const titleEn = REALM_CYCLE_TITLES_EN[cycleIndex % REALM_CYCLE_TITLES_EN.length];
    return {
      cycleIndex: cycleIndex,
      worldNumber: worldNum,
      firstLevel: firstLevel,
      lastLevel: lastLevel,
      badgeAr: `العالم ${worldNum}: ${title}`,
      badgeEn: `World ${worldNum}: ${titleEn}`,
      rangeAr: `${firstLevel} - ${lastLevel}`,
    };
  }

  return {
    MAP_4K_IMAGE_SRC: MAP_4K_IMAGE_SRC,
    MAP_4K_NATIVE_WIDTH: MAP_4K_NATIVE_WIDTH,
    MAP_4K_NATIVE_HEIGHT: MAP_4K_NATIVE_HEIGHT,
    STAGES_PER_CYCLE: STAGES_PER_CYCLE,
    BOTTOM_DOCK_CLEARANCE: BOTTOM_DOCK_CLEARANCE,
    TAP_MOVEMENT_THRESHOLD: TAP_MOVEMENT_THRESHOLD,
    BAKED_STAGE_NODES: BAKED_STAGE_NODES,
    computeTileDrawHeight: computeTileDrawHeight,
    computeMaxScrollY: computeMaxScrollY,
    clampScrollY: clampScrollY,
    computeModY: computeModY,
    computeTileSlices: computeTileSlices,
    getVisibleStageNodes: getVisibleStageNodes,
    hitTestStageNode: hitTestStageNode,
    computeScrollYForStage: computeScrollYForStage,
    stepInertia: stepInertia,
    isTapMovement: isTapMovement,
    getRealmBannerForStage: getRealmBannerForStage,
  };
});
