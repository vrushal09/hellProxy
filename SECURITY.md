# Security policy

## Reporting a vulnerability

> [!CAUTION]
> Do not open a public issue.

[Report it privately on GitHub](https://github.com/vrushal09/hellProxy-captcha-solver/security/advisories/new). Include the steps to reproduce, the part affected (extension, server or CI) and the impact. We aim to reply within 3 business days.

## Supported versions

Only the latest `main` and the latest release receive fixes.

## How the project is protected

- `main` changes only through pull requests that pass the `check` and `audit` jobs. This applies to the owner too. Force pushes and deletion are blocked.
- Changes to CI, dependencies, the extension manifest and other files in [CODEOWNERS](.github/CODEOWNERS) need the owner's approval.
- Dependencies are audited in CI, and GitHub alerts the owner to vulnerable ones.
- CI uses only GitHub's own actions, pinned to exact commits, with a read-only token. Runs from outside contributors wait for approval.
- GitHub scans for secrets and blocks pushes that contain known ones.
- Published releases can't be altered.

Maintainer: [Mehta Vrushal](https://github.com/vrushal09)
