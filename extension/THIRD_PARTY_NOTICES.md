# Third-party notices

hellProxy's own code is MIT-licensed (see the repository root `LICENSE`). The
merged extension also contains or depends on the following third-party
artifacts found in the supplied local solver collections. Keep these notices
with any redistribution.

| Component | Where it is used | Origin / notes |
| --- | --- | --- |
| Raptor reCAPTCHA solver (v0.2.4100) | `captcha/recaptcha.js`, `captcha/recaptcha_ai.js`, `captcha/phash-browser.js`, `eventhook.js`, `eventhook/loader.js`, `models/type.onnx`, `models/grid.onnx`, `models/grid.meta.json` | Built from the supplied `recaptcha-solver` extension ("Free AI ReCaptcha Solver by Raptor"). Local ONNX reCAPTCHA recognition logic and thresholds are unchanged. The original uploader, WebSocket, SQLite cache, reports, and telemetry were removed. |
| hektCaptcha (v0.3.2, credits to NopeCHA) | `hcaptcha.js.LICENSE.txt`, `models/mobileone-s0.ort`, `models/nms-yolov5-det.ort`, `models/mask-yolov5-seg.ort`, `dist/ort-wasm*.wasm` | Built from the supplied `hCaptcha&reCaptcha_extension_build`. Its content script has been replaced; these leftover assets are no longer used. The bundle's own license file is included. |
| ONNX Runtime Web | `libs/onnxruntime-web/*`, `dist/*` | Microsoft Corporation, MIT License. `ort.esm.js` + `ort-wasm-simd-threaded.jsep.*` from the Raptor build; hCaptcha WASM files from the hektCaptcha build. |
| hektCaptcha bundle libraries | None now | The replaced hCaptcha script included buffer (MIT, Feross Aboukhadijeh), Jimp (MIT), ieee754 (BSD-3-Clause). See `hcaptcha.js.LICENSE.txt`. |
| hCaptcha classifiers | Downloaded at runtime, listed in `models/hcaptcha-models.mjs` | From the `model` release of [QIN2DIM/hcaptcha-challenger](https://github.com/QIN2DIM/hcaptcha-challenger), GPL-3.0. They are not bundled. |
| Old hCaptcha model weights | `models/*.ort` | From the supplied hektCaptcha build, whose model pipeline follows the QIN2DIM/hcaptcha-challenger lineage. QIN2DIM/hcaptcha-challenger is GPL-3.0; verify source and license obligations before redistributing the weights or a packaged build. |
| OOCL puzzle engine & logo mask | `oocl/oocl-solver.mjs`, `oocl/oocl-logo-mask.png`, `content/oocl.js`, `content/oocl-bridge.js` | Browser port of the local OpenCV/NumPy engine in `ciffitrack/tracker-adapter/puzzle-engine`. The binary logo mask was extracted by the user from their solved OOCL sample (`1s.png`). |

## Local operation

All bundled solvers run inside the browser without a backend server. The
reCAPTCHA and OOCL engines run fully locally; the hCaptcha path only downloads
classifiers from the `QIN2DIM/hcaptcha-challenger` GitHub release. No telemetry or reporting
endpoint is contacted.
