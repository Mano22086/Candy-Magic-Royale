/* =====================================================================
   Candy Magic Royale — Production Overlay Controller (v3.1)
   Animates the REAL extracted artwork sprites (WebM stars, RGBA banners,
   and exact painted emerald loading bar fill).
   ===================================================================== */

export function showStars(stars, container = document.body) {
  const n = Math.max(1, Math.min(3, Math.round(stars)));
  const existing = container.querySelector('.cm-victory-stars-video');
  if (existing) existing.remove();

  const v = document.createElement('video');
  v.src = `assets/stars_${n}.webm`;
  v.muted = true;
  v.playsInline = true;
  v.autoplay = true;
  v.className = 'cm-victory-stars-video';
  container.appendChild(v);
  return v;
}

export function playLevelBanner(type, { holdMs = 1450, assetBase = '03_banners_rgba' } = {}) {
  return new Promise((resolve) => {
    const isWin = type === 'win';
    const overlay = document.createElement('div');
    overlay.className = 'cm-banner-overlay';

    const img = document.createElement('img');
    img.src = isWin
      ? `${assetBase}/banner_level_complete_rgba.webp`
      : `${assetBase}/banner_out_of_moves_rgba.webp`;
    img.alt = isWin ? 'LEVEL COMPLETE!' : 'OUT OF MOVES!';
    img.className = `cm-banner-img ${isWin ? 'cm-banner-win' : 'cm-banner-oom'}`;

    overlay.appendChild(img);
    document.body.appendChild(overlay);

    setTimeout(() => {
      img.classList.add('cm-banner-exit');
      overlay.style.transition = 'opacity 0.28s ease-in';
      overlay.style.opacity = '0';
      setTimeout(() => {
        overlay.remove();
        resolve();
      }, 300);
    }, holdMs);
  });
}

/**
 * Reveals the REAL painted emerald crystal loading bar image from 0% to 100%
 * using CSS clip-path (never draws a synthetic CSS gradient bar).
 */
export function setEntryProgress(entryRoot, percent) {
  const clamped = Math.max(0, Math.min(100, percent));
  const fillImg = entryRoot.querySelector('.cm-entry-bar-fill-img');
  const label = entryRoot.querySelector('.cm-entry-bar-label');
  if (fillImg) fillImg.style.setProperty('--cm-pct', `${clamped}%`);
  if (label) label.textContent = clamped >= 100 ? 'READY!' : `LOADING... ${Math.round(clamped)}%`;
}
