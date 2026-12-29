/* Candy Magic Royale — UI QA polish and modal navigation.
 * UI-only: does not touch board state, physics, Firebase, or persistence.
 */
(() => {
  "use strict";
  if (window.__CMR_UI_QA_POLISH__) return;
  window.__CMR_UI_QA_POLISH__ = true;

  const history = [];
  let active = null;
  const visible = (el) => Boolean(el && !el.classList.contains("hidden") &&
    getComputedStyle(el).display !== "none" && getComputedStyle(el).visibility !== "hidden");
  const dialogRoots = () => Array.from(document.querySelectorAll(
    '.modal[role="dialog"], [role="dialog"].modal, #modalBackdrop:not(.hidden)'
  )).filter(visible);
  const panelFor = (root) => root.id === "modalBackdrop"
    ? (root.querySelector("#modalShell") || root)
    : (root.querySelector(".modal-panel,.modal-content,.modal-card,.lw-panel,.cmr-prelevel-stage,.ev-stage") ||
       root.firstElementChild || root);

  function callExistingClose(root) {
    const candidates = root.querySelectorAll(
      '[data-close-modal], [aria-label*="Close" i], [aria-label*="إغلاق"], .lw-close-btn, .ev-close-orb, .cmr-prelevel-close, #modalCloseBtn'
    );
    for (const button of candidates) {
      if (button.matches("#modalCloseBtn") || button.closest("#modalBackdrop") === root ||
          button.classList.contains("lw-close-btn") || button.classList.contains("ev-close-orb") ||
          button.classList.contains("cmr-prelevel-close") || button.hasAttribute("data-close-modal")) {
        button.click();
        return true;
      }
    }
    return false;
  }

  function closeRoot(root) {
    if (!root) return;
    if (root.id === "modalBackdrop" && window.CMRUIModalNav?.close) {
      window.CMRUIModalNav.close();
      return;
    }
    if (callExistingClose(root)) return;
    root.classList.add("hidden");
    root.setAttribute("aria-hidden", "true");
  }

  function goBack(root) {
    if (root?.id === "modalBackdrop" && window.CMRUIModalNav?.goBack) {
      window.CMRUIModalNav.goBack();
      return;
    }
    const previous = history.pop();
    if (root) {
      root.classList.add("hidden");
      root.setAttribute("aria-hidden", "true");
    }
    if (previous?.isConnected) {
      previous.classList.remove("hidden");
      previous.setAttribute("aria-hidden", "false");
      active = previous;
    } else {
      active = null;
    }
  }

  function addControl(panel, root, kind, label, glyph, handler) {
    if (panel.querySelector('[data-cmr-qa-control="' + kind + '"]')) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "cmr-qa-modal-control cmr-qa-" + kind;
    button.dataset.cmrQaControl = kind;
    button.setAttribute("aria-label", label);
    button.title = label;
    button.textContent = glyph;
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      handler(root);
    });
    panel.appendChild(button);
  }

  function decorate(root) {
    if (!root || root.dataset.cmrQaDecorated === "1") return;
    const panel = panelFor(root);
    if (!panel) return;
    root.dataset.cmrQaDecorated = "1";
    panel.classList.add("cmr-qa-modal-panel");
    if (root.id === "modalBackdrop") {
      addControl(panel, root, "back", "Back", "‹", goBack);
      // The shared modal already has its own close button; add one only if absent.
      if (!root.querySelector("#modalCloseBtn")) addControl(panel, root, "close", "Close", "×", closeRoot);
    } else {
      addControl(panel, root, "back", "Back", "‹", goBack);
      addControl(panel, root, "close", "Close", "×", closeRoot);
    }
  }

  function sync() {
    const roots = dialogRoots();
    for (const root of roots) {
      if (root !== active) {
        if (active?.isConnected && visible(active) && !history.includes(active)) history.push(active);
        active = root;
      }
      decorate(root);
    }
    while (history.length > 12) history.shift();
    // The product is intentionally English-only and left-to-right.
    document.documentElement.lang = "en";
    document.documentElement.dir = "ltr";
    document.querySelectorAll('[dir="rtl"]').forEach((el) => el.setAttribute("dir", "ltr"));
    document.querySelectorAll('button,[role="button"]').forEach((el) => {
      const text = (el.getAttribute("aria-label") || el.textContent || "").trim().toLowerCase();
      if (text === "language" || text === "اللغة" || text === "العربية") {
        el.hidden = true;
        el.setAttribute("aria-hidden", "true");
      }
    });
  }

  const observer = new MutationObserver(sync);
  observer.observe(document.documentElement, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["class", "style", "dir", "aria-hidden"]
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      const roots = dialogRoots();
      if (roots.length) closeRoot(roots[roots.length - 1]);
    }
  });
  window.CMRUIQA = Object.freeze({ goBack: () => goBack(active), close: () => closeRoot(active) });
  sync();
})();
