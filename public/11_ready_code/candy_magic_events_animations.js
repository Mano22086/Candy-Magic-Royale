/**
 * Candy Magic Royale — Live Events Motion & VFX Controller
 * Lightweight vanilla JS (works directly with React, Canvas, or plain HTML).
 * Import alongside candy_magic_events_animations.css
 */

export const CandyVFX = {
  /** Spawn crisp crystal shards, coins, or golden sparkles at (x, y) */
  burst(x, y, options = {}) {
    const {
      count = 16,
      colors = ["#ffe999", "#f5b93b", "#57e6ff", "#ffffff"],
      size = 8,
      spread = 120,
      duration = 680,
      shape = "diamond", // "diamond" | "circle"
    } = options;

    for (let i = 0; i < count; i++) {
      const p = document.createElement("div");
      p.className = "cmr-particle";
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const dist = spread * (0.45 + Math.random() * 0.75);
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 22;
      const s = size * (0.65 + Math.random() * 0.85);
      const color = colors[i % colors.length];

      Object.assign(p.style, {
        left: `${x}px`,
        top: `${y}px`,
        width: `${s}px`,
        height: `${s}px`,
        background: color,
        borderRadius: shape === "circle" ? "50%" : "2px",
        boxShadow: `0 0 10px ${color}`,
        transform: shape === "diamond" ? "rotate(45deg)" : "none",
      });

      document.body.appendChild(p);
      p.animate(
        [
          { transform: `translate(-50%, -50%) scale(1) rotate(${shape === "diamond" ? 45 : 0}deg)`, opacity: 1 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 34}px)) scale(0.15) rotate(${shape === "diamond" ? 260 : 120}deg)`, opacity: 0 },
        ],
        { duration: duration + Math.random() * 180, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
      ).onfinish = () => p.remove();
    }
  },

  /** Expanding radial ring flash */
  shockwave(x, y, color = "#ffe999") {
    const ring = document.createElement("div");
    ring.className = "cmr-shockwave";
    ring.style.left = `${x}px`;
    ring.style.top = `${y}px`;
    ring.style.borderColor = color;
    document.body.appendChild(ring);
    setTimeout(() => ring.remove(), 600);
  },

  /** Micro screen shake on an element (e.g. dig grid, vault, modal) */
  shake(el) {
    if (!el) return;
    el.classList.remove("cmr-screen-shake");
    void el.offsetWidth;
    el.classList.add("cmr-screen-shake");
  },

  /** Curved bezier flight from source element -> HUD target (coins, stars, keys) */
  flyTo(fromEl, toEl, iconNode, onArrive) {
    if (!fromEl || !toEl) return onArrive?.();
    const a = fromEl.getBoundingClientRect();
    const b = toEl.getBoundingClientRect();
    const startX = a.left + a.width / 2;
    const startY = a.top + a.height / 2;
    const endX = b.left + b.width / 2;
    const endY = b.top + b.height / 2;

    const flyer = iconNode.cloneNode(true);
    flyer.className = "cmr-particle";
    Object.assign(flyer.style, {
      left: `${startX}px`,
      top: `${startY}px`,
      transform: "translate(-50%, -50%) scale(1)",
    });
    document.body.appendChild(flyer);

    const midX = (startX + endX) / 2 + (Math.random() > 0.5 ? 60 : -60);
    const midY = Math.min(startY, endY) - 90;

    flyer.animate(
      [
        { left: `${startX}px`, top: `${startY}px`, transform: "translate(-50%, -50%) scale(1)" },
        { left: `${midX}px`, top: `${midY}px`, transform: "translate(-50%, -50%) scale(1.25)", offset: 0.48 },
        { left: `${endX}px`, top: `${endY}px`, transform: "translate(-50%, -50%) scale(0.75)" },
      ],
      { duration: 640, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
    ).onfinish = () => {
      flyer.remove();
      toEl.classList.remove("cmr-rp-bar-bump");
      void toEl.offsetWidth;
      toEl.classList.add("cmr-rp-bar-bump");
      this.burst(endX, endY, { count: 8, spread: 48, size: 6 });
      onArrive?.();
    };
  },

  /* ---------- Event Sequence Helpers ---------- */

  /** 1) Open Card Pack -> Shake -> Flash Burst -> Staggered 3D Card Flips */
  async openCardPack(packEl, cardInnerEls = [], isLegendaryArr = []) {
    packEl.classList.add("cmr-pack-shaking");
    await sleep(580);
    packEl.classList.remove("cmr-pack-shaking");
    packEl.classList.add("cmr-pack-burst");
    const r = packEl.getBoundingClientRect();
    this.shockwave(r.left + r.width / 2, r.top + r.height / 2, "#ffe999");
    this.burst(r.left + r.width / 2, r.top + r.height / 2, { count: 24, spread: 160 });
    await sleep(340);

    for (let i = 0; i < cardInnerEls.length; i++) {
      await sleep(160);
      const card = cardInnerEls[i];
      card.classList.add("is-flipped");
      if (isLegendaryArr[i]) {
        const cr = card.getBoundingClientRect();
        card.classList.add("cmr-rarity-5");
        this.shockwave(cr.left + cr.width / 2, cr.top + cr.height / 2, "#57e6ff");
        this.burst(cr.left + cr.width / 2, cr.top + cr.height / 2, {
          count: 20,
          colors: ["#ffe999", "#57e6ff", "#ff6bd6", "#ffffff"],
        });
      }
    }
  },

  /** 2) Treasure Dig: Swing Shovel -> Shake -> Cyan Crystal Shatter */
  async digIceTile(shovelEl, tileEl, gridContainerEl) {
    shovelEl.classList.remove("cmr-shovel-swing");
    void shovelEl.offsetWidth;
    shovelEl.classList.add("cmr-shovel-swing");
    await sleep(210);
    const r = tileEl.getBoundingClientRect();
    this.shake(gridContainerEl);
    this.burst(r.left + r.width / 2, r.top + r.height / 2, {
      count: 14,
      colors: ["#57e6ff", "#c4f7ff", "#9b87f5", "#ffffff"],
      spread: 95,
      size: 9,
    });
  },

  /** 3) Lucky Tower: Anticipation Freeze -> Win Burst or Frost Trap */
  async openTowerBox(boxEl, isTrap = false) {
    boxEl.classList.add("cmr-box-tension");
    await sleep(360);
    const r = boxEl.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    if (isTrap) {
      this.shake(boxEl.closest(".cmr-event-modal") || boxEl);
      this.shockwave(cx, cy, "#57e6ff");
      this.burst(cx, cy, { count: 18, colors: ["#67e8f9", "#3b82f6", "#e0f2fe"], spread: 110 });
    } else {
      this.shockwave(cx, cy, "#ffe999");
      this.burst(cx, cy, { count: 22, colors: ["#ffe999", "#f5b93b", "#57e6ff"], spread: 135 });
    }
  },

  /** 4) 6-Key Royal Vault: Spin Wheel -> Split Doors -> Gold Rain */
  async unlockRoyalVault(vaultRootEl, wheelEl) {
    wheelEl?.classList.add("cmr-vault-wheel-spin");
    await sleep(980);
    this.shake(vaultRootEl);
    const r = vaultRootEl.getBoundingClientRect();
    this.shockwave(r.left + r.width / 2, r.top + r.height / 2, "#ffe999");
    vaultRootEl.classList.add("cmr-vault-open");
    this.burst(r.left + r.width / 2, r.top + r.height / 2, {
      count: 34,
      colors: ["#ffe999", "#f5b93b", "#57e6ff", "#ffffff"],
      spread: 210,
      size: 11,
      duration: 950,
    });
  },
};

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
