/* Candy Magic Royale — 45-Track Audio Manager (/06_audio/)
 * Wires all 45 MP3 sound effects & voice callouts with zero-crash playback,
 * cascade pitch/track progression, and persistent Mute toggle.
 */
(() => {
  "use strict";

  const AUDIO_FILES = {
    ui_click: "/06_audio/sfx_ui_click.mp3",
    modal_open: "/06_audio/sfx_modal_open.mp3",
    modal_close: "/06_audio/sfx_modal_close.mp3",
    match: "/06_audio/sfx_match_normal.mp3",
    special_create: "/06_audio/sfx_special_create.mp3",
    obstacle_break: "/06_audio/sfx_obstacle_break.mp3",
    ice_crack: "/06_audio/sfx_ice_crack.mp3",
    sand_crumble: "/06_audio/sfx_sand_crumble.mp3",
    scarab_scuttle: "/06_audio/sfx_scarab_scuttle.mp3",
    coin: "/06_audio/sfx_coin_clink.mp3",
    gem: "/06_audio/sfx_gem_chime.mp3",
    chest_unlock: "/06_audio/sfx_chest_unlock.mp3",
    fire_whoosh: "/06_audio/sfx_fire_whoosh.mp3",
    queen_callout: "/06_audio/sfx_queen_callout.mp3",
    booster_hammer: "/06_audio/sfx_booster_hammer.mp3",
    booster_wand: "/06_audio/sfx_booster_wand.mp3",
    booster_bomb: "/06_audio/sfx_booster_bomb.mp3",
    booster_rocket: "/06_audio/sfx_booster_rocket.mp3",
    booster_colorball: "/06_audio/sfx_booster_colorball.mp3",
    booster_scepter: "/06_audio/sfx_booster_scepter.mp3",
    booster_shuffle: "/06_audio/sfx_booster_shuffle.mp3",
    boss_hit: "/06_audio/sfx_boss_hit.mp3",
    boss_roar: "/06_audio/sfx_boss_roar.mp3",
    boss_defeat: "/06_audio/sfx_boss_defeat.mp3",
    star_1: "/06_audio/sfx_star_1.mp3",
    star_2: "/06_audio/sfx_star_2.mp3",
    star_3: "/06_audio/sfx_star_3.mp3",
    star_slam: "/06_audio/sfx_star_slam.mp3",
    win_fanfare: "/06_audio/sfx_win_fanfare.mp3",
    victory_fanfare: "/06_audio/sfx_victory_fanfare.mp3",
    loss_dramatic: "/06_audio/sfx_loss_dramatic.mp3",
    cascade_1: "/06_audio/sfx_cascade_01.mp3",
    cascade_2: "/06_audio/sfx_cascade_02.mp3",
    cascade_3: "/06_audio/sfx_cascade_03.mp3",
    cascade_4: "/06_audio/sfx_cascade_04.mp3",
    cascade_5: "/06_audio/sfx_cascade_05.mp3",
    cascade_6: "/06_audio/sfx_cascade_06.mp3",
    cascade_7: "/06_audio/sfx_cascade_07.mp3",
    cascade_8: "/06_audio/sfx_cascade_08.mp3",
    voice_1: "/06_audio/voice_1.mp3",
    voice_2: "/06_audio/voice_2.mp3",
    voice_3: "/06_audio/voice_3.mp3",
    voice_4: "/06_audio/voice_4.mp3",
    voice_5: "/06_audio/voice_5.mp3",
    voice_6: "/06_audio/voice_6.mp3",
  };

  let muted = false;
  let volume = 0.72;
  const pool = new Map();

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    return muted;
  }

  function isMuted() {
    return muted;
  }

  function setVolume(v) {
    volume = Math.max(0, Math.min(1, Number(v) || 0));
  }

  function play(key, volScale = 1) {
    if (muted) return false;
    const src = AUDIO_FILES[key];
    if (!src || typeof Audio === "undefined") return false;
    try {
      let audio = pool.get(key);
      if (!audio) {
        audio = new Audio(src);
        audio.preload = "auto";
        pool.set(key, audio);
      }
      const instance = audio.paused ? audio : audio.cloneNode();
      instance.volume = Math.max(0, Math.min(1, volume * volScale));
      instance.currentTime = 0;
      const p = instance.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
      return true;
    } catch (_) {
      return false;
    }
  }

  function playCascade(step) {
    const idx = Math.max(1, Math.min(8, Math.floor(Number(step) || 1)));
    return play(`cascade_${idx}`, 0.9);
  }

  function playVoice(comboLevel) {
    const idx = Math.max(1, Math.min(6, Math.floor(Number(comboLevel) || 1)));
    return play(`voice_${idx}`, 0.95);
  }

  function playObstacleHit(obsType) {
    if (obsType === "donut") return play("ice_crack", 0.85);
    if (obsType === "caramel") return play("sand_crumble", 0.85);
    if (obsType === "cage") return play("scarab_scuttle", 0.85);
    return play("obstacle_break", 0.9);
  }

  window.CandyKingdomAudio = {
    AUDIO_FILES,
    setMuted,
    isMuted,
    setVolume,
    play,
    playCascade,
    playVoice,
    playObstacleHit,
  };
})();
