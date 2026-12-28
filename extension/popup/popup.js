/*
 * Toolbar status popup. While open, it asks the captcha frames of the active
 * tab for their status (see content/status.js) and shows the most relevant one.
 */
(() => {
  "use strict";

  const POLL_MS = 400;
  const MIN_SHOW_MS = 700;
  const SWAP_MS = 140;

  const PROVIDERS = {
    recaptcha: { name: "reCAPTCHA", logo: "logos/recaptcha.svg" },
    hcaptcha: { name: "hCaptcha", logo: "logos/hcaptcha.png" },
    turnstile: { name: "Turnstile", logo: "logos/cloudflare.svg" },
    oocl: { name: "OOCL puzzle", logo: "logos/oocl.svg" },
  };

  const COPY = {
    detected: (name) => [`${name} detected`, "Getting ready"],
    opening: (name) => ["Solving captcha", name],
    solving: (name) => ["Solving captcha", name],
    checking: (name) => ["Checking answer", name],
    retrying: (name) => ["Trying another one", name],
    solved: (name) => ["Solved", name],
    failed: (name) => ["Couldn't solve it", `${name}, try it by hand`],
  };

  // Most relevant first, when different captchas share a page.
  const PRIORITY = ["solving", "checking", "retrying", "failed", "opening", "detected", "solved"];
  const WAITING = { provider: null, state: "waiting" };

  const card = document.querySelector(".card");
  const logo = document.getElementById("logo");
  const title = document.getElementById("title");
  const note = document.getElementById("note");
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const frames = new Map();
  let round = 0;
  let tabId = null;
  let shown = WAITING;

  function currentStatus() {
    const byProvider = new Map();
    for (const { provider, state } of frames.values()) {
      const best = byProvider.get(provider);
      // One captcha spans two frames: its checkbox frame has the final say.
      if (best === "solved") continue;
      if (!best || state === "solved" || PRIORITY.indexOf(state) < PRIORITY.indexOf(best)) {
        byProvider.set(provider, state);
      }
    }
    for (const state of PRIORITY) {
      for (const [provider, value] of byProvider) {
        if (value !== state) continue;
        return { provider, state: state === "opening" ? "solving" : state };
      }
    }
    return WAITING;
  }

  async function show(next) {
    const provider = PROVIDERS[next.provider];
    const [titleText, noteText] = provider
      ? COPY[next.state](provider.name)
      : ["Waiting for captcha", "hellProxy is on"];
    const src = provider ? provider.logo : "mark-ink.svg";

    const swaps = [
      [title, title.textContent !== titleText],
      [note, note.textContent !== noteText],
      [logo, logo.getAttribute("src") !== src],
    ];
    for (const [element, changed] of swaps) element.classList.toggle("swap", changed);

    card.classList.add("leaving");
    await sleep(SWAP_MS);
    title.textContent = titleText;
    note.textContent = noteText;
    logo.src = src;
    card.dataset.state = next.state;
    card.classList.replace("leaving", "entering");
    void card.offsetWidth; // apply the start position before animating in
    card.classList.remove("entering");
    shown = next;
  }

  async function renderLoop() {
    for (;;) {
      let next = currentStatus();
      if (next.provider === shown.provider && next.state === shown.state) {
        await sleep(100);
        continue;
      }
      // Always introduce a new captcha, even if solving has already begun.
      if (next.provider && next.provider !== shown.provider && next.state !== "solved") {
        next = { provider: next.provider, state: "detected" };
      }
      await show(next);
      await sleep(MIN_SHOW_MS);
    }
  }

  chrome.runtime.onMessage.addListener((message, sender) => {
    if (message?.type !== "hellproxy:status" || sender.tab?.id !== tabId) return;
    if (!PROVIDERS[message.provider] || !COPY[message.state]) return;
    frames.set(sender.frameId, { provider: message.provider, state: message.state, round });
  });

  async function pollLoop() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab) return;
    tabId = tab.id;
    for (;;) {
      round += 1;
      // Frames that missed the last two requests are gone.
      for (const [id, frame] of frames) if (frame.round < round - 2) frames.delete(id);
      // Rejects when the tab has no captcha frame, which just means "waiting".
      chrome.tabs.sendMessage(tabId, { type: "hellproxy:statusRequest" }).catch(() => undefined);
      await sleep(POLL_MS);
    }
  }

  pollLoop();
  renderLoop();
})();
