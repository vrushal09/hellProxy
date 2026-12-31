# Third-party notices

hellProxy's own code is MIT-licensed (see the repository root `LICENSE`). The
merged extension also contains or depends on the following third-party
artifacts found in the supplied local solver collections. Keep these notices
with any redistribution.

| Component | Where it is used | Origin / notes |
| --- | --- | --- |
| Raptor reCAPTCHA solver (v0.2.4100) | `captcha/recaptcha.js`, `captcha/recaptcha_ai.js`, `captcha/phash-browser.js`, `eventhook.js`, `eventhook/loader.js` | Built from the supplied `recaptcha-solver` extension ("Free AI ReCaptcha Solver by Raptor"). MIT License, see [below](#raptor-licence). The local ONNX recognition logic is unchanged; the 3x3 and 4x4 models and their thresholds are now ours. The original uploader, WebSocket, SQLite cache, reports, and telemetry were removed. |
| hellProxy 3x3 model | `models/type.onnx` | Trained by hellProxy with [`training/tile_model.ipynb`](https://github.com/vrushal09/hellProxy-captcha-solver/blob/main/training/tile_model.ipynb). It learned from the answers of Raptor's 3x3 model (MIT License, see [below](#raptor-licence)) on openly licensed photos from Open Images, COCO and Wikimedia Commons. Each photo's author, source and licence is in [`training/PHOTO_CREDITS.csv`](https://github.com/vrushal09/hellProxy-captcha-solver/blob/main/training/PHOTO_CREDITS.csv). |
| hellProxy 4x4 model | `models/grid.onnx`, `models/grid.meta.json` | Trained by hellProxy with [`training/grid_model.ipynb`](https://github.com/vrushal09/hellProxy-captcha-solver/blob/main/training/grid_model.ipynb). It learned from labels made by Meta's SAM 3 (SAM License, see [`SAM_LICENSE.txt`](SAM_LICENSE.txt)) and from the answers of Raptor's 4x4 model (MIT License, see [below](#raptor-licence)), on the same kinds of openly licensed photos. They are credited in the same [`training/PHOTO_CREDITS.csv`](https://github.com/vrushal09/hellProxy-captcha-solver/blob/main/training/PHOTO_CREDITS.csv). SAM 3 itself is not included. |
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

## Raptor licence

This covers the Raptor files listed above, and our 3x3 and 4x4 models as far as
they are derived from Raptor's.

```text
MIT License

Copyright (c) 2026 Raptor

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
