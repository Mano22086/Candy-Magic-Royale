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

  const MAP_4K_IMAGE_SRC = "./assets/map/endless_map.webp";
  const MAP_4K_NATIVE_WIDTH = 1080;
  const MAP_4K_NATIVE_HEIGHT = 7269;
  const STAGES_PER_CYCLE = 98;
  const BOTTOM_DOCK_CLEARANCE = 0;
  const MAP_BOTTOM_PAD = 110;
  const DEFAULT_MAP_ZOOM = 1.20;
  const TAP_MOVEMENT_THRESHOLD = 8;

  // Exact path-ordered coordinates (stage 1 at bottom -> stage 98 crown at top)
  // matching endless-map.html 1:1 on the 1080x7269 WebP map asset:
  // [localIndex, cx, cy, bw, bh, isCrown]
  const RAW_BAKED_NODES = [
    [1, 371, 7242, 66, 42, 0],
    [2, 495, 7131, 69, 42, 0],
    [3, 669, 7064, 70, 39, 0],
    [4, 860, 6985, 69, 36, 0],
    [5, 932, 6849, 66, 40, 0],
    [6, 917, 6712, 67, 45, 0],
    [7, 758, 6655, 66, 40, 0],
    [8, 554, 6724, 67, 43, 0],
    [9, 389, 6783, 66, 40, 0],
    [10, 265, 6692, 65, 44, 0],
    [11, 181, 6554, 67, 42, 0],
    [12, 206, 6406, 65, 43, 0],
    [13, 336, 6293, 63, 42, 0],
    [14, 440, 6183, 63, 42, 0],
    [15, 366, 6056, 62, 38, 0],
    [16, 233, 5962, 61, 43, 0],
    [17, 213, 5860, 66, 42, 0],
    [18, 352, 5779, 59, 39, 0],
    [19, 507, 5805, 57, 40, 0],
    [20, 619, 5878, 64, 50, 0],
    [21, 756, 5908, 66, 42, 0],
    [22, 881, 5858, 58, 37, 0],
    [23, 891, 5733, 58, 40, 0],
    [24, 838, 5626, 66, 42, 0],
    [25, 755, 5536, 114, 62, 1],
    [26, 791, 5402, 66, 43, 0],
    [27, 872, 5291, 74, 41, 0],
    [28, 855, 5185, 69, 39, 0],
    [29, 679, 5159, 70, 39, 0],
    [30, 511, 5203, 69, 40, 0],
    [31, 357, 5243, 69, 39, 0],
    [32, 221, 5200, 68, 37, 0],
    [33, 234, 5071, 68, 44, 0],
    [34, 398, 4996, 72, 40, 0],
    [35, 493, 4865, 75, 44, 0],
    [36, 373, 4770, 75, 40, 0],
    [37, 223, 4679, 75, 43, 0],
    [38, 192, 4531, 74, 43, 0],
    [39, 271, 4401, 76, 40, 0],
    [40, 479, 4342, 76, 42, 0],
    [41, 681, 4396, 75, 45, 0],
    [42, 877, 4394, 78, 45, 0],
    [43, 928, 4267, 59, 41, 0],
    [44, 833, 4137, 79, 46, 0],
    [45, 635, 4058, 77, 45, 0],
    [46, 443, 3964, 78, 45, 0],
    [47, 350, 3815, 78, 44, 0],
    [48, 277, 3668, 66, 42, 0],
    [49, 377, 3590, 114, 62, 1],
    [50, 460, 3476, 71, 34, 0],
    [51, 652, 3369, 72, 39, 0],
    [52, 824, 3273, 66, 42, 0],
    [53, 898, 3132, 67, 37, 0],
    [54, 864, 3003, 66, 42, 0],
    [55, 727, 2967, 67, 33, 0],
    [56, 541, 3019, 67, 40, 0],
    [57, 282, 3075, 68, 34, 0],
    [58, 185, 2924, 66, 42, 0],
    [59, 201, 2748, 67, 44, 0],
    [60, 315, 2622, 66, 42, 0],
    [61, 437, 2489, 66, 42, 0],
    [62, 372, 2374, 66, 42, 0],
    [63, 246, 2285, 63, 42, 0],
    [64, 218, 2127, 66, 42, 0],
    [65, 337, 2032, 66, 42, 0],
    [66, 527, 1909, 66, 42, 0],
    [67, 615, 1969, 66, 42, 0],
    [68, 541, 2118, 62, 42, 0],
    [69, 722, 2185, 62, 42, 0],
    [70, 863, 2113, 63, 42, 0],
    [71, 880, 1957, 63, 44, 0],
    [72, 836, 1848, 66, 42, 0],
    [73, 699, 1895, 114, 62, 1],
    [74, 707, 1750, 71, 40, 0],
    [75, 583, 1634, 66, 42, 0],
    [76, 409, 1568, 70, 39, 0],
    [77, 219, 1489, 68, 37, 0],
    [78, 146, 1354, 67, 40, 0],
    [79, 161, 1216, 67, 45, 0],
    [80, 320, 1159, 65, 41, 0],
    [81, 524, 1228, 65, 44, 0],
    [82, 689, 1287, 66, 41, 0],
    [83, 814, 1197, 65, 44, 0],
    [84, 898, 1058, 66, 43, 0],
    [85, 872, 911, 63, 43, 0],
    [86, 743, 797, 65, 43, 0],
    [87, 639, 687, 62, 42, 0],
    [88, 712, 560, 62, 38, 0],
    [89, 845, 466, 60, 41, 0],
    [90, 863, 359, 60, 41, 0],
    [91, 728, 282, 59, 40, 0],
    [92, 571, 309, 59, 40, 0],
    [93, 456, 381, 75, 52, 0],
    [94, 323, 411, 66, 42, 0],
    [95, 198, 362, 59, 37, 0],
    [96, 187, 238, 57, 40, 0],
    [97, 233, 132, 66, 42, 0],
    [98, 371, 115, 114, 62, 1],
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
        wPercent: (bw + 22) / MAP_4K_NATIVE_WIDTH,
        hPercent: (bh + 26) / MAP_4K_NATIVE_HEIGHT,
        hitWPercent: bw / MAP_4K_NATIVE_WIDTH,
        hitHPercent: bh / MAP_4K_NATIVE_HEIGHT,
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

  function clampPos(pos) {
    const p = Number(pos);
    return Number.isFinite(p) && p > 0 ? p : 0;
  }

  function computeModY(scrollY, tileDrawH) {
    if (!(tileDrawH > 0)) return 0;
    return ((scrollY % tileDrawH) + tileDrawH) % tileDrawH;
  }

  function computeEndlessTiles(pos, tileDrawH, viewH, bottomPad) {
    const th = Math.max(1, Number(tileDrawH) || 1);
    const vh = Math.max(1, Number(viewH) || 1);
    const p = clampPos(pos);
    const pad = bottomPad === undefined ? MAP_BOTTOM_PAD : Math.max(0, Number(bottomPad) || 0);
    const first = Math.max(0, Math.floor(p / th) - 1);
    const tiles = [];
    for (let k = first; k < first + 3; k++) {
      tiles.push({
        slotIndex: k % 3,
        cycleIndex: k,
        drawY: vh - pad - (k + 1) * th + p,
      });
    }
    return tiles;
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

  function getVisibleStageNodes(scrollY, viewW, viewH, tileDrawH, highestStage, starsByStage, zoom) {
    const vw = Math.max(1, Number(viewW) || 390);
    const vh = Math.max(1, Number(viewH) || 844);
    const z = Math.max(1, Number(zoom) || 1);
    const zoomedW = vw * z;
    const offsetX = -(zoomedW - vw) * 0.5;
    const th = Math.max(1, Number(tileDrawH) || computeTileDrawHeight(zoomedW));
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
        const screenX = offsetX + node.xPercent * zoomedW;
        const drawW = node.hitWPercent * zoomedW;
        const drawH = node.hitHPercent * th;
        const rx = Math.max(22, drawW * 0.56);
        const ry = Math.max(18, drawH * 0.62);
        const stageNumber = baseStage + node.index;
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

  function computePosForStage(stageNumber, viewH, tileDrawH, bottomPad) {
    const stage = Math.max(1, Math.floor(Number(stageNumber) || 1));
    const vh = Math.max(1, Number(viewH) || 844);
    const th = Math.max(1, Number(tileDrawH) || computeTileDrawHeight(390));
    const pad = bottomPad === undefined ? MAP_BOTTOM_PAD : Math.max(0, Number(bottomPad) || 0);
    const cycleIndex = Math.floor((stage - 1) / STAGES_PER_CYCLE);
    const localIndex = (stage - 1) % STAGES_PER_CYCLE;
    const node = BAKED_STAGE_NODES[localIndex] || BAKED_STAGE_NODES[0];
    if (stage <= 1) return 0;
    const lowerMidY = Math.max(150, Math.min(vh * 0.60, vh - Math.max(145, pad + 32)));
    const targetScreenY =
      stage <= 3
        ? Math.max(vh * 0.58, vh - Math.max(145, pad + (stage - 1) * 34))
        : lowerMidY;
    const rawPos = targetScreenY - (vh - pad) + (cycleIndex + 1 - node.yPercent) * th;
    return clampPos(rawPos);
  }

  function stepInertia(velocity, dtMs) {
    const v = Number(velocity) || 0;
    const dtFrames = Math.max(0, Math.min(4, (Number(dtMs) || 16.6667) / 16.6667));
    const next = v * Math.pow(0.95, dtFrames);
    return Math.abs(next) <= 0.2 ? 0 : next;
  }

  function isTapMovement(startX, startY, endX, endY, threshold) {
    const limit = threshold === undefined ? TAP_MOVEMENT_THRESHOLD : Number(threshold);
    return Math.hypot((Number(endX) || 0) - (Number(startX) || 0), (Number(endY) || 0) - (Number(startY) || 0)) < limit;
  }

  function getRealmBannerForStage(stageNumber) {
    const s = Math.max(1, Math.floor(Number(stageNumber) || 1));
    const cycleIndex = Math.floor((s - 1) / STAGES_PER_CYCLE);
    const houseNum = cycleIndex + 1;
    const firstLevel = cycleIndex * STAGES_PER_CYCLE + 1;
    const lastLevel = (cycleIndex + 1) * STAGES_PER_CYCLE;
    const title = REALM_CYCLE_TITLES_AR[cycleIndex % REALM_CYCLE_TITLES_AR.length];
    const titleEn = REALM_CYCLE_TITLES_EN[cycleIndex % REALM_CYCLE_TITLES_EN.length];
    return {
      cycleIndex: cycleIndex,
      worldNumber: houseNum,
      firstLevel: firstLevel,
      lastLevel: lastLevel,
      badgeAr: `البيت ${houseNum}: ${title}`,
      badgeEn: `House ${houseNum}: ${titleEn}`,
      rangeAr: `${firstLevel} - ${lastLevel}`,
    };
  }

  return {
    MAP_4K_IMAGE_SRC: MAP_4K_IMAGE_SRC,
    MAP_4K_NATIVE_WIDTH: MAP_4K_NATIVE_WIDTH,
    MAP_4K_NATIVE_HEIGHT: MAP_4K_NATIVE_HEIGHT,
    STAGES_PER_CYCLE: STAGES_PER_CYCLE,
    BOTTOM_DOCK_CLEARANCE: BOTTOM_DOCK_CLEARANCE,
    MAP_BOTTOM_PAD: MAP_BOTTOM_PAD,
    DEFAULT_MAP_ZOOM: DEFAULT_MAP_ZOOM,
    TAP_MOVEMENT_THRESHOLD: TAP_MOVEMENT_THRESHOLD,
    BAKED_STAGE_NODES: BAKED_STAGE_NODES,
    computeTileDrawHeight: computeTileDrawHeight,
    computeMaxScrollY: computeMaxScrollY,
    clampScrollY: clampScrollY,
    clampPos: clampPos,
    computeModY: computeModY,
    computeEndlessTiles: computeEndlessTiles,
    computeTileSlices: computeTileSlices,
    getVisibleStageNodes: getVisibleStageNodes,
    hitTestStageNode: hitTestStageNode,
    computeScrollYForStage: computeScrollYForStage,
    computePosForStage: computePosForStage,
    stepInertia: stepInertia,
    isTapMovement: isTapMovement,
    getRealmBannerForStage: getRealmBannerForStage,
  };
});
