# hellProxy browser extension

The merged Chrome extension (Manifest V3) for the solvers created in the local
`cifficap` collections.

It is intentionally **icon-only**: there is no popup or settings panel. Once
installed, every solver is enabled by default and runs automatically when its
widget/frame is detected. A future backend is not required; the `server/`
folder is intentionally empty for now.

| Solver | Files | What it does |
| --- | --- | --- |
| **reCAPTCHA** (local ONNX) | `captcha/recaptcha.js`, `captcha/recaptcha_ai.js`, `captcha/phash-browser.js`, `eventhook*`, `models/type.onnx`, `models/grid.onnx`, `models/grid.meta.json`, `libs/onnxruntime-web/*` | Auto-opens the checkbox and solves 3x3, 4x4, and 1x1 image challenges with WASM ONNX inference. Uses English challenge text via the `rules.json` DNR rule. No upload, SQLite cache, report endpoint, or telemetry. |
| **hCaptcha** | `hcaptcha.js`, `models/*.ort`, `dist/ort-wasm*.wasm` | Bundled hektCaptcha hCaptcha solver (auto-open + auto-solve). Local MobileOne classifier and YOLO graphs; per-class models are fetched from `hekt-static.akmal.dev` as in the original build. |
| **OOCL / CargoSmart rotation puzzle** | `oocl/oocl-solver.mjs`, `oocl/oocl-logo-mask.png`, `content/oocl.js`, `content/oocl-bridge.js` | Browser port of the local OpenCV/NumPy engine from `ciffitrack`. Composites the widget canvases, reads the disk geometry from the overlay canvas alpha, estimates the rotation by polar FFT correlation against the logo mask, and drags the slider along a human-like path. Refuses to drag when `status` is `needs_review`. |
| **Cloudflare Turnstile helper** | `content/turnstile.js` | Clicks a visible Turnstile checkbox inside `challenges.cloudflare.com` frames. It waits for the site's own token and never fabricates one. |

## Install (unpacked)

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Choose **Load unpacked** and select this `extension/` folder.
4. Nothing else to configure. Visit a supported page/CAPTCHA and the matching
   solver starts automatically.

`minimum_chrome_version` is 111 (`wasm-unsafe-eval` CSP and MAIN-world content
scripts). After editing extension files, press **Reload** on the extensions page.

## Release builds

Build the release ZIP locally with:

```sh
python scripts/package_extension.py --out dist
```

It writes `dist/hellProxy-extension-v<version>.zip` with `manifest.json` at the
ZIP root and excludes Chrome's generated `_metadata/` folder.

Pushing a `v*` tag builds the same ZIP in the **Build extension release** GitHub
Actions workflow and attaches it to a GitHub release automatically (the tag
must match `manifest.json`'s `version`). The workflow can also be run manually
from the Actions tab to download the ZIP as a workflow artifact.

## Defaults

All defaults are stored in `chrome.storage.local` and seeded by the background
worker on install/startup:

- Master **enabled** toggle is on.
- reCAPTCHA auto-open + auto-solve on; delays 300 ms between clicks, 850 ms
  dynamic reveal, 850 ms before Verify.
- hCaptcha auto-open + auto-solve on; click delay 300 ms, solve delay 3000 ms,
  reload delay 0 ms.
- OOCL auto-solve on (only drags when the estimate passes the overlap/margin
  thresholds).
- Turnstile checkbox click on.

## Cleanups compared with the supplied builds

- Removed Raptor's `uploader.js`, `background_ws.js`, `background_sqlite.js`,
  `db/captcha.sqlite`, reporting UI/RPCs, and generated reporting key.
- Removed the hash-cache dependency (`phash::lookup` returns `{}` and the local
  ONNX model answers instead); diagnostic `caplog::*` / `capimg::*` RPCs are
  acknowledged without storing images or logs.
- Removed the popup UI and popup-only Gemini OCR/slider helpers so the extension
  is purely automatic and icon-only.
- Kept only hektCaptcha's hCaptcha content script and assets. Its separate
  reCAPTCHA bundle (`recaptcha.js` / `recaptcha-visibility.js`) is omitted so
  it cannot compete with the local Raptor reCAPTCHA solver.
- OOCL solving is done entirely in the page/browser with the bundled mask
  template; no Python process or local server is required.

## File layout

```
extension/
  manifest.json           MV3 manifest, permissions, DNR rules
  background.js           defaults, RPC/KV compatibility (no network/server)
  rules.json              forces hl=en-US on reCAPTCHA sub-frames
  captcha/                Raptor reCAPTCHA content scripts + local AI module
  eventhook/              MAIN-world click/input hook for reCAPTCHA frames
  hcaptcha.js             hektCaptcha hCaptcha content script
  models/                 reCAPTCHA ONNX + hCaptcha ORT models
  libs/onnxruntime-web/   ONNX Runtime Web for reCAPTCHA
  dist/                   ONNX Runtime WASM for hCaptcha
  oocl/                   JS puzzle engine + logo mask
  content/                OOCL and Turnstile content scripts
```

## Permissions

- `storage`: local defaults for the bundled solvers.
- `declarativeNetRequest`: adds `hl=en-US` to reCAPTCHA sub-frame requests so
  the English task labels match the bundled models.
- Host access: reCAPTCHA frames, hCaptcha frames, `hekt-static.akmal.dev`
  (class model downloads), Cloudflare Turnstile frames, and OOCL/CargoSmart
  pages for the rotation puzzle content script.

## Limitations

- hCaptcha class models are remote; if `hekt-static.akmal.dev` is unavailable
  or lacks a prompt model, the bundled hCaptcha path cannot solve that prompt.
- reCAPTCHA support covers v2 image grids (3x3, 4x4, dynamic 1x1); it does not
  solve invisible/v3 score challenges.
- OOCL geometry uses the overlay canvas alpha; if the widget changes its DOM
  or canvas layout, the fallback circle search is approximate. Confidence
  scores are heuristics, not calibrated probabilities. The website's own
  response remains the only verification.
- The Turnstile helper only clicks the checkbox; challenges that require an
  interactive puzzle or site-specific token are not bypassed.
- Use on sites you own or are authorized to automate. See
  [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) for bundled solver/model
  provenance and license notes (including GPL-3.0 hCaptcha weight lineage).
