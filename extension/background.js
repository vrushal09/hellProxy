/*
 * hellProxy background service worker.
 *
 * There is no settings UI; the popup only shows solver status. Defaults are seeded
 * on install/startup and every solver runs automatically when its widget is
 * detected. This worker only provides the local compatibility RPCs required by
 * the bundled solvers:
 *  - unified settings storage + stream broadcast for the reCAPTCHA script
 *  - Raptor-compatible RPC envelope (settings, tab, phash stub, diagnostics)
 *  - hCaptcha KV_GET / KV_SET compatibility
 *  - lazy, cached downloads of the requested hCaptcha ONNX classifier from the
 *    QIN2DIM GitHub release (only model assets; no user data is sent)
 *
 * No uploader, WebSocket, SQLite database, report endpoint, remote logging, or
 * backend server calls.
 */

const DEFAULTS = Object.freeze({
  enabled: true,

  // reCAPTCHA (local ONNX models from the Raptor solver)
  recaptcha_auto_open: true,
  recaptcha_auto_solve: true,
  recaptcha_delay_between_clicks: 300,
  recaptcha_delay_dynamic_reveal: 850,
  recaptcha_delay_before_verify: 850,

  // hCaptcha (local QIN2DIM classifiers fetched on demand from GitHub Releases)
  hcaptcha_auto_open: true,
  hcaptcha_auto_solve: true,
  hcaptcha_click_delay_time: 300,
  hcaptcha_solve_delay_time: 3000,
  hcaptcha_reload_delay_time: 0,

  // OOCL / CargoSmart circular rotation puzzle (local canvas port)
  oocl_auto_solve: true,

  // Cloudflare Turnstile checkbox helper (click inside the widget frame)
  turnstile_auto_open: true,
});

async function seedDefaults() {
  const stored = await chrome.storage.local.get(null);
  const missing = {};
  for (const [key, value] of Object.entries(DEFAULTS)) {
    if (stored[key] === undefined) missing[key] = value;
  }
  if (Object.keys(missing).length) await chrome.storage.local.set(missing);
}

async function getSettings() {
  const stored = await chrome.storage.local.get(null);
  const out = { ...DEFAULTS };
  for (const key of Object.keys(DEFAULTS)) {
    if (stored[key] !== undefined) out[key] = stored[key];
  }
  return out;
}

async function updateSettings(patch) {
  const clean = {};
  for (const [key, value] of Object.entries(patch || {})) {
    if (Object.prototype.hasOwnProperty.call(DEFAULTS, key)) clean[key] = value;
  }
  if (Object.keys(clean).length) {
    await chrome.storage.local.set(clean);
    broadcastSettingsUpdate(clean);
  }
  return getSettings();
}

// ---------------------------------------------------------------------------
// Settings update stream (used by captcha/recaptcha.js)
// ---------------------------------------------------------------------------

const streams = new Set();

chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== "stream") return;
  streams.add(port);
  port.onDisconnect.addListener(() => streams.delete(port));
});

function broadcastSettingsUpdate(settings) {
  for (const port of streams) {
    try {
      port.postMessage({ event: "settingsUpdate", settings });
    } catch {
      streams.delete(port);
    }
  }
}

// ---------------------------------------------------------------------------
// Raptor content-script RPC envelope compatibility
// ---------------------------------------------------------------------------

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function rpcChecksum(token) {
  const text = "b5b38eb8f40354127a85285f82a51f8b" + String(token);
  let crc = 0xffffffff;
  for (let i = 0; i < text.length; i++) {
    crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ text.charCodeAt(i)) & 0xff];
  }
  return (crc ^ 0xffffffff) >>> 0;
}

async function handleRpc(op, args, sender) {
  switch (op) {
    case "settings::get": {
      const settings = await getSettings();
      return {
        ...settings,
        key: "",
        keys: [],
        disabled_hosts: [],
      };
    }
    case "settings::update": {
      await updateSettings(args[0] || {});
      return null;
    }
    case "tab::getURL":
      return sender?.tab?.url || "";
    case "tab::registerDetectedCaptcha":
      return true;
    case "phash::lookup":
      // The bundled SQLite hash cache from the original build is intentionally
      // omitted. An empty object means "not cached"; the ONNX model runs instead.
      return {};
    default:
      // caplog::* and capimg::* are write-only diagnostics in the original build.
      // Acknowledge them immediately so the solver never waits on telemetry.
      if (typeof op === "string" && (op.startsWith("caplog::") || op.startsWith("capimg::"))) {
        return true;
      }
      return undefined;
  }
}

// ---------------------------------------------------------------------------
// hCaptcha (hektCaptcha bundle) KV compatibility
// ---------------------------------------------------------------------------

const kv = new Map();

function kvKey(label, sender) {
  const tabSpecific = Boolean(label?.tab_specific);
  if (tabSpecific) return `${sender?.tab?.id ?? "notab"}_${label.key}`;
  return String(label?.key ?? "");
}

// ---------------------------------------------------------------------------
// hCaptcha classifier downloads
// ---------------------------------------------------------------------------

const HCAPTCHA_MODEL_URL_PREFIX =
  "https://github.com/QIN2DIM/hcaptcha-challenger/releases/download/model/";
const HCAPTCHA_MODEL_CACHE = "hellproxy-hcaptcha-models-v1";
const HCAPTCHA_MODEL_NAME = /^[a-z0-9_]{1,120}\.onnx$/;
const hcaptchaModelPromises = new Map();

function bytesToBase64(bytes) {
  const chunkSize = 0x8000;
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}

async function readCachedHcaptchaModel(url) {
  try {
    if (typeof caches === "undefined") return null;
    const cache = await caches.open(HCAPTCHA_MODEL_CACHE);
    const hit = await cache.match(url);
    if (!hit) return null;
    const bytes = new Uint8Array(await hit.arrayBuffer());
    return bytes.byteLength >= 1024 ? bytes : null;
  } catch {
    return null;
  }
}

async function writeCachedHcaptchaModel(url, bytes) {
  try {
    if (typeof caches === "undefined") return;
    const cache = await caches.open(HCAPTCHA_MODEL_CACHE);
    await cache.put(
      url,
      new Response(bytes.slice(), {
        headers: {
          "content-type": "application/octet-stream",
          "content-length": String(bytes.byteLength),
        },
      }),
    );
  } catch {
    // Caching is an optimization; a download failure still returns the model.
  }
}

async function fetchHcaptchaModelBase64(filename) {
  if (typeof filename !== "string" || !HCAPTCHA_MODEL_NAME.test(filename)) {
    throw new Error("Invalid hCaptcha model filename.");
  }
  const url = `${HCAPTCHA_MODEL_URL_PREFIX}${filename}`;
  let pending = hcaptchaModelPromises.get(filename);
  if (!pending) {
    pending = (async () => {
      let bytes = await readCachedHcaptchaModel(url);
      if (!bytes) {
        const response = await fetch(url, { credentials: "omit", cache: "no-store" });
        if (!response.ok) throw new Error(`Model download failed (HTTP ${response.status}).`);
        bytes = new Uint8Array(await response.arrayBuffer());
        if (bytes.byteLength < 1024 || bytes.byteLength > 5 * 1024 * 1024) {
          throw new Error(`Unexpected hCaptcha model size (${bytes.byteLength} bytes).`);
        }
        await writeCachedHcaptchaModel(url, bytes);
      }
      return bytesToBase64(bytes);
    })().catch((error) => {
      hcaptchaModelPromises.delete(filename);
      throw error;
    });
    hcaptchaModelPromises.set(filename, pending);
  }
  return pending;
}

// ---------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------

function errorMessage(error) {
  return error?.message ? String(error.message) : String(error);
}

async function handleRuntimeMessage(message, sender) {
  if (!message || typeof message !== "object") return undefined;

  switch (message.type) {
    case "KV_SET": {
      const label = message.label || {};
      kv.set(kvKey(label, sender), label.value);
      return { status: "success" };
    }
    case "KV_GET": {
      const label = message.label || {};
      return { status: "success", value: kv.get(kvKey(label, sender)) };
    }
    case "hellproxy:getSettings":
      return getSettings();
    case "hellproxy:updateSettings":
      return updateSettings(message.patch || {});
    case "hellproxy:getHcaptchaModel": {
      const filename = message.filename;
      const base64 = await fetchHcaptchaModelBase64(filename);
      return { ok: true, filename, base64 };
    }
    default:
      return undefined;
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (Array.isArray(message)) {
    const token = message[0];
    const op = message[1];
    const args = message.slice(2);
    Promise.resolve()
      .then(() => handleRpc(op, args, sender))
      .then((result) => sendResponse([rpcChecksum(token), result]))
      .catch((error) => sendResponse([rpcChecksum(token), errorMessage(error)]));
    return true;
  }

  Promise.resolve()
    .then(() => handleRuntimeMessage(message, sender))
    .then((result) => sendResponse(result))
    .catch((error) => {
      sendResponse({ ok: false, error: errorMessage(error) });
    });
  return true;
});

chrome.runtime.onInstalled.addListener(() => {
  seedDefaults().catch(() => undefined);
});
chrome.runtime.onStartup.addListener(() => {
  seedDefaults().catch(() => undefined);
});
seedDefaults().catch(() => undefined);
