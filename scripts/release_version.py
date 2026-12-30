#!/usr/bin/env python3
"""Decide whether this run should publish a release, and as which version.

A pushed `v*` tag releases itself and must match the manifest. A push to main
releases when the extension differs from the newest release: as the manifest's
version if that is higher, otherwise as the next patch version. The version is
written into the manifest for packaging only and is not committed.

Prints `release=` and `version=` lines for $GITHUB_OUTPUT.
"""

import json
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "extension" / "manifest.json"
# What ends up in the ZIP, apart from documentation.
SHIPPED = ["extension", "scripts/package_extension.py", ":(exclude)extension/**/*.md", ":(exclude)extension/*.md"]


def parse(version):
    return tuple(int(part) for part in version.split("."))


def next_version(manifest, latest):
    """Return the version to release after `latest` (None before the first)."""
    if latest is None or parse(manifest) > parse(latest):
        return manifest
    major, minor, patch = parse(latest)
    return f"{major}.{minor}.{patch + 1}"


def git(*args):
    return subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, check=True).stdout


def latest_release():
    versions = [t[1:] for t in git("tag", "--list", "v*").split() if re.fullmatch(r"v\d+\.\d+\.\d+", t)]
    return max(versions, key=parse, default=None)


def main():
    text = MANIFEST.read_text(encoding="utf-8")
    manifest = json.loads(text)["version"]
    ref = os.environ.get("GITHUB_REF", "")
    release, version = False, manifest

    if ref.startswith("refs/tags/v"):
        if ref != f"refs/tags/v{manifest}":
            sys.exit(f"Tag {ref[10:]} does not match extension/manifest.json version {manifest}")
        release = True
    elif ref == "refs/heads/main" and os.environ.get("GITHUB_EVENT_NAME") == "push":
        latest = latest_release()
        # Exit code 1 means the files differ.
        release = latest is None or subprocess.run(
            ["git", "diff", "--quiet", f"v{latest}", "HEAD", "--", *SHIPPED], cwd=ROOT
        ).returncode != 0
        if release:
            version = next_version(manifest, latest)
            text = re.sub(r'("version":\s*")[^"]+(")', rf"\g<1>{version}\g<2>", text, count=1)
            MANIFEST.write_text(text, encoding="utf-8", newline="")

    print(f"release={str(release).lower()}")
    print(f"version={version}")


if __name__ == "__main__":
    main()
