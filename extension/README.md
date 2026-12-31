# hellProxy browser extension

The merged Chrome extension (Manifest V3) for the solvers created in the local
`cifficap` collections.

It has no settings panel. Clicking the toolbar icon opens a small status popup
(see [Status popup](#status-popup)). Once
installed, every solver is enabled by default and runs automatically when its
widget/frame is detected. A future backend is not required; the `server/`
folder is intentionally empty for now.

| Solver | Files | What it does |
| --- | --- | --- |
| **reCAPTCHA** (local ONNX) | `captcha/recaptcha.js`, `captcha/recaptcha_ai.js`, `captcha/phash-browser.js`, `eventhook*`, `models/type.onnx`, `models/grid.onnx`, `models/grid.meta.json`, `libs/onnxruntime-web/*` | Auto-opens the checkbox and solves 3x3, 4x4, and 1x1 image challenges with WASM ONNX inference. Uses English challenge text via the `rules.json` DNR rule. No upload, SQLite cache, report endpoint, or telemetry. |
| **hCaptcha** | `hcaptcha.js`, `models/hcaptcha-models.mjs`, `background.js`, `libs/onnxruntime-web/*` | Auto-opens the checkbox and solves image grid and multiple choice challenges with WASM ONNX inference. The background worker downloads the classifier for each prompt from the `QIN2DIM/hcaptcha-challenger` GitHub release and caches it. A copy in `models/hcaptcha-local/` takes precedence. |
| **OOCL / CargoSmart rotation puzzle** | `oocl/oocl-solver.mjs`, `oocl/oocl-logo-mask.png`, `content/oocl.js`, `content/oocl-bridge.js` | Browser port of the local OpenCV/NumPy engine from `ciffitrack`. Composites the widget canvases, reads the disk geometry from the overlay canvas alpha, estimates the rotation by polar FFT correlation against the logo mask, and drags the slider along a human-like path. Refuses to drag when `status` is `needs_review`. |
| **Cloudflare Turnstile helper** | `content/turnstile.js` | Clicks a visible Turnstile checkbox inside `challenges.cloudflare.com` frames. It waits for the site's own token and never fabricates one. |

## Status popup

`popup/` shows what the solver is doing on the active tab: waiting for a
captcha, captcha detected (with its name and logo), solving, checking the
answer, trying another one, solved, or couldn't solve it. It only displays
status and has no controls.

Each captcha frame keeps its own status in memory (`content/status.js`) and
answers only while the popup is open. Nothing is stored, and no extra permission
is needed. Turnstile and invisible captchas don't expose their result to the
extension, so they stop at "Checking answer" (or "detected" if no checkbox is
found).

## Challenge types

| Solver | Challenge | How it is answered |
| --- | --- | --- |
| reCAPTCHA | 3x3 and dynamic 1x1 tiles | `type.onnx` (trigon V7, our EfficientNet-B0, see [`training/`](../training/README.md)), 100 px tiles, 16 object classes, one threshold per class |
| reCAPTCHA | 4x4 | `grid.onnx` (trigon V7, our EfficientNet-B1, see [`training/`](../training/README.md)), 450 px image, 11 object classes, one threshold per class and cell |
| hCaptcha | `CLASSIFY` (image grid) | Downloaded classifier for the prompt, 64 px tiles |
| hCaptcha | `MULTI_CHOICE` | Scores every answer with its own classifier and picks the best |
| hCaptcha | `BOUNDING_BOX` (click the object) | Not supported; refreshes the challenge |
| OOCL | Rotation slider | Logo correlation; drags only at overlap >= 0.65 and margin >= 0.015 |
| Turnstile | Visible checkbox | One simulated click per checkbox element |

The 4x4 model has no class for boats, bridges, cars, mountains or palm trees.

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

Merging a change to the extension into `main` publishes a GitHub release
automatically, through the **Build extension release** workflow. It uses
`manifest.json`'s `version` if that is higher than the newest release, and the
next patch version otherwise. That version is set in the ZIP only, so the one in
the repository can be behind. To start a new minor or major version, raise
`version` in `manifest.json`. Pushing a `v*` tag that matches it also releases.
The workflow can be run manually from the Actions tab to download the ZIP as a
workflow artifact.

## Update notice

A copy installed from a release ZIP asks GitHub for the newest release when you
open the popup, at most once every 15 minutes, and links to it if it is newer.
GitHub sees your IP address. Chrome Web Store and source installs don't check.

## Environment

The extension reads no environment variables and needs no `.env` file or API
key. Its settings are the defaults below. The release workflow uses only the
`GITHUB_TOKEN` that GitHub Actions provides.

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
- Removed the settings popup and its Gemini OCR/slider helpers so the extension
  is purely automatic. The current popup only shows status.
- Replaced hektCaptcha's hCaptcha script, whose model host went offline, with
  our own. Its separate reCAPTCHA bundle (`recaptcha.js` / `recaptcha-visibility.js`) is omitted so
  it cannot compete with the local Raptor reCAPTCHA solver.
- OOCL solving is done entirely in the page/browser with the bundled mask
  template; no Python process or local server is required.

## File layout

```
extension/
  manifest.json           MV3 manifest, permissions, DNR rules
  background.js           defaults, RPC/KV compatibility, hCaptcha model downloads
  rules.json              forces hl=en-US on reCAPTCHA sub-frames
  captcha/                Raptor reCAPTCHA content scripts + local AI module
  eventhook/              MAIN-world click/input hook for reCAPTCHA frames
  hcaptcha.js             hCaptcha content script
  models/                 reCAPTCHA models + hCaptcha model index
  libs/onnxruntime-web/   ONNX Runtime Web for reCAPTCHA and hCaptcha
  dist/                   ONNX Runtime WASM from the old hCaptcha build (unused)
  oocl/                   JS puzzle engine + logo mask
  content/                OOCL and Turnstile content scripts, shared solver status
  popup/                  toolbar status popup
```

## Permissions

- `storage`: local defaults for the bundled solvers.
- `declarativeNetRequest`: adds `hl=en-US` to reCAPTCHA sub-frame requests so
  the English task labels match the bundled models.
- Host access: reCAPTCHA frames, hCaptcha frames, `github.com` and its
  release download hosts (hCaptcha models), Cloudflare Turnstile frames, and OOCL/CargoSmart
  pages for the rotation puzzle content script.

## Limitations

- hCaptcha models are remote. If GitHub is unavailable or no model matches a
  prompt, the challenge is refreshed instead of solved.
- reCAPTCHA support covers v2 image grids (3x3, 4x4, dynamic 1x1); it does not
  solve invisible/v3 score challenges.
- OOCL geometry uses the overlay canvas alpha; if the widget changes its DOM
  or canvas layout, the fallback circle search is approximate. Confidence
  scores are heuristics, not calibrated probabilities. The website's own
  response remains the only verification.
- The Turnstile helper searches the frame's regular DOM,
  not shadow roots, so it may not find the checkbox. It only clicks;
  challenges that require an interactive puzzle or site-specific token are not
  bypassed.
- Use on sites you own or are authorized to automate. See
  [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) for bundled solver/model
  provenance and license notes (including GPL-3.0 hCaptcha weight lineage).
