/*
 * Cloudflare Turnstile checkbox helper.
 * Runs inside the challenges.cloudflare.com frame, clicks a visible checkbox
 * once per challenge when enabled, and never fabricates a response token.
 */
(() => {
  if (globalThis.__hellproxyTurnstileLoaded) return;
  globalThis.__hellproxyTurnstileLoaded = true;

  let enabled = true;
  let enabledLoaded = false;
  let lastClicked = null;
  const clicked = new WeakSet();

  function isVisible(el) {
    if (!el || !el.isConnected) return false;
    const rect = el.getBoundingClientRect();
    if (rect.width < 8 || rect.height < 8) return false;
    const style = getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity) !== 0;
  }

  function findCheckbox() {
    const candidates = [
      "input[type='checkbox']",
      "[role='checkbox']",
      "label",
      "#challenge-stage input",
      ".cb-lb input",
      "button",
    ];
    for (const selector of candidates) {
      const nodes = Array.from(document.querySelectorAll(selector));
      for (const node of nodes) {
        if (isVisible(node)) return node;
      }
    }
    return null;
  }

  // The frame only exists when a Turnstile widget is on the page. Its result is
  // not readable from here, so the status never goes past "checking".
  hellProxyStatus.set("turnstile", "detected");

  function clickCheckbox() {
    if (!enabled || !enabledLoaded) return;
    const box = findCheckbox();
    if (!box || box === lastClicked || clicked.has(box)) return;
    if (box.checked === true || box.getAttribute("aria-checked") === "true") return;
    lastClicked = box;
    clicked.add(box);
    try {
      const rect = box.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup", "click"]) {
        const isPointer = type.startsWith("pointer");
        const init = {
          bubbles: true,
          cancelable: true,
          composed: true,
          view: window,
          clientX: x,
          clientY: y,
          button: 0,
          buttons: type.endsWith("down") ? 1 : 0,
          detail: 1,
        };
        if (isPointer) {
          init.pointerId = 1;
          init.pointerType = "mouse";
          init.isPrimary = true;
        }
        box.dispatchEvent(new (isPointer ? PointerEvent : MouseEvent)(type, init));
      }
      if (typeof box.click === "function") box.click();
      hellProxyStatus.set("turnstile", "checking");
    } catch {
      // ignore and wait for the next mutation
    }
  }

  chrome.storage.local
    .get(["enabled", "turnstile_auto_open"])
    .then((stored) => {
      enabled = stored.enabled !== false && stored.turnstile_auto_open !== false;
      enabledLoaded = true;
      clickCheckbox();
    })
    .catch(() => {
      enabledLoaded = false;
    });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    if ("enabled" in changes) enabled = changes.enabled.newValue !== false;
    if ("turnstile_auto_open" in changes) enabled = changes.turnstile_auto_open.newValue !== false;
    if (enabled) clickCheckbox();
  });

  const observer = new MutationObserver(() => {
    clickCheckbox();
  });
  if (document.documentElement) {
    observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true });
  } else {
    window.addEventListener("DOMContentLoaded", () => {
      observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true });
      clickCheckbox();
    });
  }
})();
