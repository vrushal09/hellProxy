<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="brand/banner/banner.png">
    <img src="brand/banner/banner.gif" alt="hellProxy, an open-source CAPTCHA solver by Mehta Vrushal" width="100%">
  </picture>
</p>

<h1 align="center">hellProxy: open-source CAPTCHA solver extension</h1>

<p align="center">
  <b>Solves reCAPTCHA v2, hCaptcha and Turnstile checkboxes in your browser.</b><br>
  Free. Local. No API key.
</p>

<p align="center">
  Powered by <a href="#trigon"><b>trigon V4</b></a>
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

## trigon

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/logo/trigon-lockup-dark.svg">
  <img src="brand/logo/trigon-lockup-light.svg" alt="trigon" width="220">
</picture>

**trigon V4** is our own pair of models for reCAPTCHA image grids. Both run on your device.

| | 3×3 grids | 4×4 grids |
| --- | --- | --- |
| **Whole grids solved first try** | About 76%, on 300 real grids | About 56%, on 282 real grids |
| **Objects** | 16 | 11 |
| **Size** | 16 MB | 26 MB |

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
