<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="brand/banner/banner.png">
    <img src="brand/banner/banner.gif" alt="hellProxy, an open-source CAPTCHA solver by Mehta Vrushal, powered by trigon V7" width="100%">
  </picture>
</p>

<h1 align="center">hellProxy: open-source CAPTCHA solver extension</h1>

<p align="center">
  <b>Solves reCAPTCHA v2, hCaptcha and Turnstile checkboxes in your browser.</b><br>
  Free. Local. No API key.
</p>

<p align="center">
  Powered by <a href="#trigon"><b>trigon V7</b></a>
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#supported-captchas">Supported CAPTCHAs</a> ·
  <a href="#trigon">trigon</a> ·
  <a href="https://vrushal09.github.io/hellProxy-captcha-solver/">Website</a>
</p>

## Install

1. Download the ZIP from [Releases](https://github.com/vrushal09/hellProxy-captcha-solver/releases) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and pick the unzipped folder.

Needs Chrome 111 or newer. There is nothing to configure.

## Supported CAPTCHAs

| | CAPTCHA | Challenge | Status |
| :---: | --- | --- | --- |
| <img src="docs/logos/recaptcha.svg" alt="" width="24"> | **reCAPTCHA v2** | Checkbox, 3×3 and 4×4 grids | ✅ Supported |
| <img src="docs/logos/hcaptcha.png" alt="" width="24"> | **hCaptcha** | Checkbox, image grid, multiple choice | ✅ Supported |
| <img src="docs/logos/cloudflare.svg" alt="" width="24"> | **Cloudflare Turnstile** | Visible checkbox | ✅ Supported |
| <img src="docs/logos/hcaptcha.png" alt="" width="24"> | **hCaptcha** | Click on the image | ⏳ Coming soon |
| <img src="docs/logos/recaptcha.svg" alt="" width="24"> | **reCAPTCHA v3** | Invisible scoring | ⏳ Coming soon |
| <img src="docs/logos/recaptcha.svg" alt="" width="24"> | **reCAPTCHA audio** | Audio challenge | ⏳ Coming soon |
| | **Text CAPTCHAs** | Typed characters | ⏳ Coming soon |

| reCAPTCHA v2, 3×3 grid | hCaptcha, checkbox |
| :---: | :---: |
| <img src="docs/demos/recaptcha-3x3.gif" alt="hellProxy picks the fire hydrants in a reCAPTCHA 3×3 grid until the green tick appears" width="380"> | <img src="docs/demos/hcaptcha.gif" alt="hellProxy ticks the hCaptcha checkbox and passes" width="380"> |
| Shown at 2× speed. This is the second grid of the solve; reCAPTCHA rejected the first. | Shown at normal speed. No image challenge appeared. |

Recorded on our own test page.

## trigon

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/logo/trigon-lockup-dark.svg">
  <img src="brand/logo/trigon-lockup-light.svg" alt="trigon" width="220">
</picture>

**trigon V7** is our own pair of models for reCAPTCHA image grids. Both run on your device.

| Whole grids solved first try | trigon V7 | Raptor |
| --- | --- | --- |
| **4×4 grids** | **59%** | 52% |
| Motorcycles | **45%** | 28% |
| Bicycles | **67%** | 57% |
| Buses | 65% | **71%** |
| Traffic lights | **58%** | 56% |
| Stairs | 44% | **61%** |
| Crosswalks | **75%** | 58% |
| **3×3 grids** | About 76% | **79%** |

Tested on 282 real 4×4 grids and 300 real 3×3 grids. Only 18 of the 4×4 grids show stairs and 12 show crosswalks. Raptor is the MIT-licensed solver hellProxy builds on, and our models learned partly from its answers.

trigon knows 16 objects in 3×3 grids and 11 in 4×4 grids. The two models take 44 MB together.

[How they were trained and tested](training/README.md) · [Licences](extension/THIRD_PARTY_NOTICES.md)

## Privacy

| | |
| --- | --- |
| **Your CAPTCHA images** | Never leave your device |
| **hCaptcha models** | Downloaded from GitHub when first needed, then cached |
| **Updates** | A downloaded copy asks GitHub for new versions when you open it |
| **Cost** | Free, with no account or per-solve fee |

## More

[Extension details](extension/README.md) · [Contributing](CONTRIBUTING.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md)

Use hellProxy only on sites you own or have permission to automate. Logos belong to their owners; hellProxy is not affiliated with them.

[MIT](LICENSE) © 2026 [Mehta Vrushal](https://github.com/vrushal09)
