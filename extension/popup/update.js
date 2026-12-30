/*
 * Tells people who installed from a release ZIP that a newer one is out. They
 * don't update by themselves; Chrome Web Store installs do, and source installs
 * use git.
 */
(() => {
  "use strict";

  const LATEST = "https://api.github.com/repos/vrushal09/hellProxy-captcha-solver/releases/latest";
  const PAGE = "https://github.com/vrushal09/hellProxy-captcha-solver/releases/tag/";
  const CHECK_EVERY_MS = 6 * 60 * 60 * 1000;

  function isNewer(latest, current) {
    const a = latest.split(".").map(Number);
    const b = current.split(".").map(Number);
    for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
      if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
    }
    return false;
  }

  async function latestVersion() {
    const { update_check: last } = await chrome.storage.local.get("update_check");
    if (last && Date.now() - last.at < CHECK_EVERY_MS) return last.version;
    let version = last?.version ?? null;
    try {
      const response = await fetch(LATEST, { credentials: "omit" });
      const tag = response.ok ? (await response.json()).tag_name : "";
      if (/^v\d+(\.\d+)*$/.test(tag)) version = tag.slice(1);
    } catch {
      // Offline: keep the last answer and try again after the same wait.
    }
    await chrome.storage.local.set({ update_check: { at: Date.now(), version } });
    return version;
  }

  async function check() {
    const { version: current, update_url: fromStore } = chrome.runtime.getManifest();
    if (fromStore) return;
    // Only release ZIPs carry this file (see scripts/package_extension.py).
    try {
      await fetch(chrome.runtime.getURL("release.json"));
    } catch {
      return;
    }
    const latest = await latestVersion();
    if (!latest || !isNewer(latest, current)) return;
    const link = document.getElementById("update");
    link.textContent = `Version ${latest} is out. Download it`;
    link.href = `${PAGE}v${latest}`;
    link.hidden = false;
  }

  check();
})();
