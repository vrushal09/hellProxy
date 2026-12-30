<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="brand/banner/banner.png">
    <img src="brand/banner/banner.gif" alt="hellProxy, an open-source CAPTCHA solver by Mehta Vrushal" width="100%">
  </picture>
</p>

<h1 align="center">hellProxy: open-source CAPTCHA solver extension</h1>

<p align="center">
  <b>A free, local-first Chrome extension for automatic CAPTCHA solving: reCAPTCHA v2, hCaptcha and Cloudflare Turnstile checkboxes.</b>
</p>

<p align="center">
  <b>100% local processing. Zero recurring costs.</b>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-A584FF?style=flat-square&labelColor=10071F" alt="MIT license"></a>
  <img src="https://img.shields.io/badge/status-early%20development-A584FF?style=flat-square&labelColor=10071F" alt="Status: early development">
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/PRs-welcome-A584FF?style=flat-square&labelColor=10071F" alt="Pull requests welcome"></a>
</p>

> [!NOTE]
> hellProxy is in early development. The browser extension is available as an unpacked folder or release ZIP; the server folder is intentionally empty for now.

hellProxy is a reCAPTCHA solver and hCaptcha solver that runs ONNX image recognition models inside your browser. It needs no API key, paid solving service or backend. It also clicks visible Cloudflare Turnstile checkboxes.

**Jump to:** [Why hellProxy](#why-hellproxy) · [Website](https://vrushal09.github.io/hellProxy-captcha-solver/) · [reCAPTCHA v2 solver](https://vrushal09.github.io/hellProxy-captcha-solver/recaptcha-solver/) · [hCaptcha solver](https://vrushal09.github.io/hellProxy-captcha-solver/hcaptcha-solver/) · [Turnstile auto clicker](https://vrushal09.github.io/hellProxy-captcha-solver/turnstile-solver/) · [Compare solvers](https://vrushal09.github.io/hellProxy-captcha-solver/open-source-captcha-solvers/) · [Supported CAPTCHAs](#supported-captchas) · [Accuracy](#accuracy) · [Install](#install) · [FAQ](#faq) · [Contributing](#contributing)

## Why hellProxy

- **100% local processing.** All solving happens in your browser, on your own device. Your CAPTCHA images are never sent to a solving service.
- **Zero recurring costs.** No subscription, credits or fee per CAPTCHA, however many you solve. There is no API key to buy and no server to run.

The reCAPTCHA models come with the extension. The hCaptcha solver downloads each model from GitHub the first time it needs it, for free, then runs it on your device.

## Structure

```
hellProxy/
├── extension/   Manifest V3 extension (runs automatically)
├── server/      Intentionally empty for now
├── scripts/     Release packaging script
├── website/     Project website, deployed to GitHub Pages
├── training/    Notebook that trains our reCAPTCHA model, and the plan for the next one
├── docs/        Provider logos used in this README
├── .github/     CI and automatic extension release workflows
└── brand/       Logo, banner, icons and guidelines
```

## Browser extension

The Manifest V3 extension lives in [`extension/`](extension/README.md). It has no settings. Click the toolbar icon for a small popup that shows the current status. Every solver is on by default and starts when its CAPTCHA appears. There is no backend, API key or `.env` file to set up.

## Supported CAPTCHAs

| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; | CAPTCHA | Types | Where it runs | Status |
| :---: | --- | --- | --- | --- |
| <img src="docs/logos/recaptcha.svg" alt="reCAPTCHA logo" width="37" align="absmiddle"> | **reCAPTCHA v2** | Checkbox, 3×3 grid, 3×3 grid with replacing tiles, 4×4 grid | On your device | Included |
| <img src="docs/logos/hcaptcha.png" alt="hCaptcha logo" width="37" align="absmiddle"> | **hCaptcha** | Checkbox, image grid, multiple choice | On your device, with models downloaded per task | Fully supported |
| <img src="docs/logos/cloudflare.svg" alt="Cloudflare logo" width="37" align="absmiddle"> | **Cloudflare Turnstile** | Visible checkbox | On your device | Fully supported |

### reCAPTCHA v2

Two bundled ONNX models read the tiles, and no image leaves your browser.

- **3×3 grids:** our own model, trained on openly licensed photos to give the same answers as [Raptor's](extension/THIRD_PARTY_NOTICES.md) model. At 16 MB, it is about 40% smaller than the one it replaces.
- **4×4 grids:** Raptor's model. Ours isn't as good yet, so [it's next](training/PLAN.md).

| Grid | Objects it recognises |
| --- | --- |
| 3×3 and replacing tiles | Bicycles, boats, bridges, buses, cars, chimneys, crosswalks, fire hydrants, motorcycles, mountains, palm trees, parking meters, stairs, taxis, tractors, traffic lights |
| 4×4 | Bicycles, buses, chimneys, crosswalks, fire hydrants, motorcycles, parking meters, stairs, taxis, tractors, traffic lights |

### hCaptcha

Picks a small model for each prompt from a list of 487, such as cats, airplanes or bridges, and runs it on your device. Models are downloaded from the [hcaptcha-challenger](https://github.com/QIN2DIM/hcaptcha-challenger) release on GitHub when first needed, then cached. If no model matches the prompt, or the challenge asks you to click a spot on an image, it refreshes for a new one.

### Cloudflare Turnstile

Tries to click the checkbox if it can find one in the widget. It doesn't solve challenges or create tokens.

### Not supported

reCAPTCHA v3 and invisible scoring, audio challenges, and typed-text CAPTCHAs.

<sub>Logos belong to their owners and only identify each service. hellProxy is not affiliated with or endorsed by them.</sub>

## Accuracy

Measured on 582 real reCAPTCHA grids from the public [recaptcha-67k](https://huggingface.co/datasets/bxding/recaptcha-67k) set. A grid counts only if every square is right.

| Grid | Model in hellProxy | Whole grids right | Compared with |
| --- | --- | --- | --- |
| 3×3 (300 grids) | Ours | **about 76%** | 79% for Raptor's model, which it replaces |
| 4×4 (282 grids) | Raptor's | **52%** | 45% for ours, so we kept Raptor's |

When an answer is wrong, reCAPTCHA usually shows another challenge and hellProxy tries again.

The 3×3 test covers buses, fire hydrants, bicycles, crosswalks and cars, plus one motorcycle grid. The other 10 objects haven't been tested on real grids. [How we trained and tested the model](training/README.md).

## Install

**From a release (recommended):**

1. Download `hellProxy-extension-v<version>.zip` from [GitHub Releases](https://github.com/vrushal09/hellProxy-captcha-solver/releases).
2. Unzip it to a permanent folder.
3. Open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, and select the unzipped folder.

**From source:**

```sh
git clone https://github.com/vrushal09/hellProxy-captcha-solver.git
```

Open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, and select the `extension/` folder. No further configuration is needed.

## FAQ

**Is this CAPTCHA solver free?** Yes. It is MIT licensed, with no API key, account or per-solve fee.

**Are my CAPTCHA images uploaded?** No. Images are classified on your device. The hCaptcha solver downloads models from GitHub, but does not upload images.

**How accurate is it?** On real test grids, it gets about 76% of 3×3 grids and 52% of 4×4 grids fully right on the first try. See [Accuracy](#accuracy).

**Does it solve reCAPTCHA v3?** No. It supports reCAPTCHA v2 checkbox and image challenges only. See [Not supported](#not-supported).

**Which browsers does it work in?** Chrome 111 or newer. Other Chromium browsers that can load unpacked Manifest V3 extensions may work, but are not tested.

## Build and release

```sh
python scripts/package_extension.py --out dist
```

This produces `dist/hellProxy-extension-v<version>.zip` without Chrome's local `_metadata` folder. Pushing a `v*` tag runs the **Build extension release** GitHub Actions workflow, verifies the tag matches `extension/manifest.json`'s `version`, builds the ZIP, and attaches it to a GitHub Release automatically. The workflow can also be run manually from the Actions tab to download the ZIP as an artifact.

To publish on the Chrome Web Store, with automatic updates, follow [`docs/CHROME_WEB_STORE.md`](docs/CHROME_WEB_STORE.md).

See [`extension/README.md`](extension/README.md) for default settings, permissions, limitations and third-party notices.

## Contributing

Ideas, issues and pull requests are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md).

## Security

Found a vulnerability? Report it privately, not as a public issue. See [SECURITY.md](SECURITY.md).

## Responsible use

Use hellProxy on sites you own or have permission to automate, such as for testing, research and accessibility. You are responsible for following the law and the terms of the sites you use it on.

## License

[MIT](LICENSE) © 2026 [Mehta Vrushal](https://github.com/vrushal09)

<br>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/logo/mark-styx.svg">
    <img src="brand/logo/mark-ink.svg" alt="hellProxy logo" width="40">
  </picture>
  <br>
  <sub>Created and maintained by <a href="https://github.com/vrushal09">Mehta Vrushal</a></sub>
</p>
