<p align="center">
  <img src="brand/banner/banner.png" alt="hellProxy, an open-source CAPTCHA solver by Mehta Vrushal" width="100%">
</p>

<p align="center">
  <b>An open-source, local-first CAPTCHA solver browser extension that runs automatically.</b>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-A584FF?style=flat-square&labelColor=10071F" alt="MIT license"></a>
  <img src="https://img.shields.io/badge/status-early%20development-A584FF?style=flat-square&labelColor=10071F" alt="Status: early development">
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/PRs-welcome-A584FF?style=flat-square&labelColor=10071F" alt="Pull requests welcome"></a>
</p>

> [!NOTE]
> hellProxy is in early development. The browser extension is available as an unpacked folder or release ZIP; the server folder is intentionally empty for now.

## Structure

```
hellProxy/
├── extension/   Icon-only Manifest V3 extension (runs automatically)
├── server/      Intentionally empty for now
├── scripts/     Release packaging script
├── .github/     CI and automatic extension release workflows
└── brand/       Logo, banner, icons and guidelines
```

## Browser extension

The unpacked Manifest V3 extension lives in [`extension/`](extension/README.md) and merges the solvers from the local collections:

- **reCAPTCHA** — local ONNX models (`type.onnx` / `grid.onnx`) running in WASM; auto-opens and solves 3×3, 4×4 and dynamic 1×1 image grids without uploading tiles.
- **hCaptcha** — bundled hektCaptcha hCaptcha solver (local MobileOne/YOLO graphs plus class-specific models from `hekt-static.akmal.dev`).
- **OOCL / CargoSmart rotation puzzle** — browser port of the local OpenCV/NumPy engine: polar FFT logo correlation, overlay-canvas circle geometry, and a path-shaped slider drag.
- **Cloudflare Turnstile helper** — clicks a visible Turnstile checkbox inside its frame.

The extension has no popup or settings UI — just the toolbar logo. Everything is enabled by default and starts automatically when a supported widget is detected. No backend server is needed for now.

### Install

**From a release (recommended):**

1. Download `hellProxy-extension-v<version>.zip` from [GitHub Releases](https://github.com/vrushal09/hellProxy/releases).
2. Unzip it to a permanent folder.
3. Open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, and select the unzipped folder.

**From source:**

```sh
git clone https://github.com/vrushal09/hellProxy.git
```

Open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, and select the `extension/` folder. No further configuration is needed.

### Build and release

```sh
python scripts/package_extension.py --out dist
```

This produces `dist/hellProxy-extension-v<version>.zip` without Chrome's local `_metadata` folder. Pushing a `v*` tag runs the **Build extension release** GitHub Actions workflow, verifies the tag matches `extension/manifest.json`'s `version`, builds the ZIP, and attaches it to a GitHub Release automatically. The workflow can also be run manually from the Actions tab to download the ZIP as an artifact.

See [`extension/README.md`](extension/README.md) for settings defaults, permissions, cleanups, limitations and third-party notices.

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
