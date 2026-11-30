const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");

const Core = require("./js/candy/candy-core.js");
const { createApp } = require("./server.js");

const PUBLIC_DIR = path.join(__dirname, "public");

test("All required Royal Candy Kingdom assets exist in public/", () => {
  // 6 Candies + Rainbow Swirl
  for (const c of Core.CANDY_TYPES) {
    assert.equal(fs.existsSync(path.join(PUBLIC_DIR, c.img)), true, `Missing candy: ${c.img}`);
  }
  assert.equal(fs.existsSync(path.join(PUBLIC_DIR, Core.SPECIAL_ASSETS.rainbow)), true);

  // 4 Obstacles + 3 Boosters
  for (const obs of Object.values(Core.OBSTACLE_TYPES)) {
    assert.equal(fs.existsSync(path.join(PUBLIC_DIR, obs.img)), true, `Missing obstacle: ${obs.img}`);
  }
  for (const bImg of Object.values(Core.BOOSTER_ASSETS)) {
    assert.equal(fs.existsSync(path.join(PUBLIC_DIR, bImg)), true, `Missing booster: ${bImg}`);
  }

  // 6 Avatars
  assert.equal(Core.AVATARS.length, 6);
  for (const av of Core.AVATARS) {
    assert.equal(fs.existsSync(path.join(PUBLIC_DIR, av.img)), true, `Missing avatar: ${av.img}`);
  }

  // 3 Clean Backgrounds
  for (const bg of [
    "/05_backgrounds/bg_candy_splash.webp",
    "/05_backgrounds/bg_candy_map_clean.webp",
    "/05_backgrounds/bg_candy_board_clean.webp",
  ]) {
    assert.equal(fs.existsSync(path.join(PUBLIC_DIR, bg)), true, `Missing bg: ${bg}`);
  }

  // 45 Audio Tracks
  const audioFiles = fs.readdirSync(path.join(PUBLIC_DIR, "06_audio")).filter((f) => f.endsWith(".mp3"));
  assert.equal(audioFiles.length, 45, "Expected 45 MP3 files in public/06_audio");

  // 1,200 Levels across 12 realms
  let totalLevels = 0;
  for (let lv = 1; lv <= 1200; lv++) {
    const rel = Core.getLevelFilePath(lv);
    if (fs.existsSync(path.join(PUBLIC_DIR, rel))) totalLevels++;
  }
  assert.equal(totalLevels, 1200, "Expected all 1,200 level JSON files to exist");

  // Config JSONs
  for (const cfg of ["en.json", "ar.json", "shop_catalog.json"]) {
    assert.equal(fs.existsSync(path.join(PUBLIC_DIR, "08_config", cfg)), true, `Missing config: ${cfg}`);
  }
});

test("Level normalizer maps legacy obstacle keys strictly onto the 4 Candy Kingdom obstacles", () => {
  const rawLvl1 = JSON.parse(fs.readFileSync(path.join(PUBLIC_DIR, Core.getLevelFilePath(1)), "utf8"));
  const norm1 = Core.normalizeLevelData(rawLvl1, 1);
  assert.equal(norm1.level, 1);
  assert.ok(norm1.targets.length >= 1);
  for (const o of norm1.obstacles) {
    assert.ok(["chocolate", "donut", "cage", "caramel"].includes(o.type), `Invalid obstacle type: ${o.type}`);
  }

  const rawLvl1200 = JSON.parse(fs.readFileSync(path.join(PUBLIC_DIR, Core.getLevelFilePath(1200)), "utf8"));
  const norm1200 = Core.normalizeLevelData(rawLvl1200, 1200);
  assert.equal(norm1200.level, 1200);
  assert.equal(norm1200.realm.realmIndex, 12);
});

test("Match-3 Board generator creates guaranteed Level 1 Red Strawberry tutorial swap & detects 3/4/5/L/T matches", () => {
  const lvl1 = Core.normalizeLevelData({ level: 1, colors: 4, moves: 28, obstacles: [] }, 1);
  const board = Core.generateBoard(lvl1, 1354);
  assert.equal(board.length, 8);
  assert.equal(board[0].length, 8);
  assert.equal(Core.findMatchGroups(board).length, 0, "Initial board should have no pre-existing matches");
  assert.equal(board[3][2].color, 0);
  assert.equal(board[3][3].color, 0);
  assert.equal(board[3][5].color, 0);

  // Swap (3,4) and (3,5) -> triggers Red match-3
  const tmp = board[3][4].color;
  board[3][4].color = board[3][5].color;
  board[3][5].color = tmp;
  const groups = Core.findMatchGroups(board);
  assert.ok(groups.length >= 1, "Tutorial swap must create a match");
  assert.equal(groups[0].color, 0);

  // Synthetic 5-in-a-row -> Rainbow Lollipop
  const g5 = Array.from({ length: 8 }, (_, r) =>
    Array.from({ length: 8 }, (_, c) => Core.createCell((r + c * 2) % 5))
  );
  for (let c = 1; c <= 5; c++) g5[0][c].color = 4;
  const m5 = Core.findMatchGroups(g5);
  assert.equal(m5[0].spawnSpecial, "rainbow");

  // Synthetic L-shape -> Wrapped Bomb
  const gL = Array.from({ length: 8 }, (_, r) =>
    Array.from({ length: 8 }, (_, c) => Core.createCell((r * 2 + c) % 4))
  );
  gL[2][2].color = 5;
  gL[2][3].color = 5;
  gL[2][4].color = 5;
  gL[3][2].color = 5;
  gL[4][2].color = 5;
  const mL = Core.findMatchGroups(gL);
  assert.equal(mL[0].spawnSpecial, "wrapped");
});

test("Gravity and refill restores full 8x8 board while preserving solid obstacles", () => {
  const board = Array.from({ length: 8 }, () =>
    Array.from({ length: 8 }, () => Core.createCell(1))
  );
  board[4][3] = Core.createCell(-1, null, { type: "chocolate", hp: 1 });
  board[6][3] = Core.createCell(-2, null, null);
  board[7][3] = Core.createCell(-2, null, null);

  const spawned = Core.applyGravityAndRefill(board, 5, () => 0.4);
  assert.ok(spawned.length >= 2);
  assert.equal(board[4][3].obstacle.type, "chocolate");
  assert.ok(board[6][3].color >= 0);
  assert.ok(board[7][3].color >= 0);
});

test("5-minute heart regen timer and Infinite Hearts packs work deterministically", () => {
  const t0 = 1_700_000_000_000;
  let p = Core.createDefaultPlayerState(t0);
  p.hearts = 3;
  p.lastHeartRegenAt = t0;

  // After 2 minutes -> still 3 hearts, 03:00 remaining
  const r1 = Core.syncHeartRegen(p, t0 + 120 * 1000);
  assert.equal(r1.player.hearts, 3);
  assert.equal(Core.formatTimerMMSS(r1.nextHeartInSec), "03:00");

  // After 5 minutes -> +1 heart (4), 05:00 remaining
  const r2 = Core.syncHeartRegen(p, t0 + 300 * 1000);
  assert.equal(r2.player.hearts, 4);
  assert.equal(Core.formatTimerMMSS(r2.nextHeartInSec), "05:00");

  // Infinite Hearts 3 Hours ($1.99)
  const h3 = Core.DEFAULT_SHOP_CONFIG.infiniteHearts.find((x) => x.id === "hearts_3h");
  assert.equal(h3.priceUsd, 1.99);
  const buy = Core.applyShopPurchase(p, h3, t0);
  assert.equal(buy.ok, true);
  const rInf = Core.syncHeartRegen(buy.player, t0 + 60 * 1000);
  assert.equal(rInf.isInfinite, true);
  assert.equal(rInf.player.hearts, 5);
});

test("Shop strictly separates Coins Boosters (Coins only) and Rare Gem Vault (Gems only)", () => {
  let p = Core.createDefaultPlayerState();
  p.coins = 600;
  p.gems = 85;

  // Coins Boosters: Hammer=150, Swap Glove=200, Rocket=250 (Coins only)
  const hammer = Core.DEFAULT_SHOP_CONFIG.coinsBoosters.find((x) => x.id === "hammer");
  const glove = Core.DEFAULT_SHOP_CONFIG.coinsBoosters.find((x) => x.id === "swap_glove");
  const rocket = Core.DEFAULT_SHOP_CONFIG.coinsBoosters.find((x) => x.id === "rocket");
  assert.equal(hammer.costCoins, 150);
  assert.equal(glove.costCoins, 200);
  assert.equal(rocket.costCoins, 250);

  let r = Core.applyShopPurchase(p, hammer);
  assert.equal(r.ok, true);
  assert.equal(r.currency, "coins");
  assert.equal(r.player.coins, 450);
  assert.equal(r.player.gems, 85); // Gems untouched!
  p = r.player;

  // Rare Gem Vault: Rainbow Lollipop=15, Magic Wand=20, VIP Crown=50, +5 Moves=15, Extra Spin=10 (Gems only)
  const lollipop = Core.DEFAULT_SHOP_CONFIG.rareGemVault.find((x) => x.id === "rainbow_lollipop");
  const wand = Core.DEFAULT_SHOP_CONFIG.rareGemVault.find((x) => x.id === "magic_wand");
  const crown = Core.DEFAULT_SHOP_CONFIG.rareGemVault.find((x) => x.id === "vip_crown_avatar");
  const revive = Core.DEFAULT_SHOP_CONFIG.rareGemVault.find((x) => x.id === "revive_5_moves");
  const spin = Core.DEFAULT_SHOP_CONFIG.rareGemVault.find((x) => x.id === "extra_spin");

  assert.equal(lollipop.costGems, 15);
  assert.equal(wand.costGems, 20);
  assert.equal(crown.costGems, 50);
  assert.equal(revive.costGems, 15);
  assert.equal(spin.costGems, 10);

  r = Core.applyShopPurchase(p, lollipop);
  assert.equal(r.ok, true);
  assert.equal(r.currency, "gems");
  assert.equal(r.player.gems, 70);
  assert.equal(r.player.coins, 450); // Coins untouched!
  p = r.player;

  r = Core.applyShopPurchase(p, crown);
  assert.equal(r.ok, true);
  assert.equal(r.player.vipCrown, true);
  assert.equal(r.player.gems, 20);
});

test("Express server serves public/ Royal Candy Kingdom assets with HTTP 200", async () => {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  const fetchStatus = (urlPath) =>
    new Promise((resolve, reject) => {
      http
        .get(`http://127.0.0.1:${port}${urlPath}`, (res) => {
          res.resume();
          resolve(res.statusCode);
        })
        .on("error", reject);
    });

  try {
    assert.equal(await fetchStatus("/"), 200);
    assert.equal(await fetchStatus("/05_backgrounds/bg_candy_splash.webp"), 200);
    assert.equal(await fetchStatus("/05_backgrounds/bg_candy_map_clean.webp"), 200);
    assert.equal(await fetchStatus("/05_backgrounds/bg_candy_board_clean.webp"), 200);
    assert.equal(await fetchStatus("/01_candies/candy_red_strawberry.png"), 200);
    assert.equal(await fetchStatus("/03_avatars_6/avatar_2_princess.png"), 200);
    assert.equal(await fetchStatus("/06_audio/sfx_victory_fanfare.mp3"), 200);
    assert.equal(await fetchStatus("/07_levels/realm_01_nile_gate/level_0001.json"), 200);
    assert.equal(await fetchStatus("/08_config/en.json"), 200);
    assert.equal(await fetchStatus("/08_config/ar.json"), 200);
    assert.equal(await fetchStatus("/08_config/shop_catalog.json"), 200);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
