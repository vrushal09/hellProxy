#!/usr/bin/env python3
"""Package the unpacked Chrome extension into a release ZIP."""

import argparse
import json
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EXTENSION = ROOT / "extension"
EXCLUDED_DIRS = {"_metadata", "__pycache__"}
EXCLUDED_FILES = {".DS_Store", "Thumbs.db"}


def iter_extension_files():
    for path in sorted(EXTENSION.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(EXTENSION)
        if any(part in EXCLUDED_DIRS for part in rel.parts):
            continue
        if path.name in EXCLUDED_FILES or path.suffix == ".map":
            continue
        yield path, rel


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", default="dist", help="output directory (default: dist)")
    args = parser.parse_args()

    manifest_path = EXTENSION / "manifest.json"
    if not manifest_path.is_file():
        raise SystemExit(f"Missing manifest: {manifest_path}")
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    version = str(manifest["version"]).strip()
    if not version:
        raise SystemExit("extension/manifest.json has no version")

    out_dir = Path(args.out)
    if not out_dir.is_absolute():
        out_dir = ROOT / out_dir
    out_dir.mkdir(parents=True, exist_ok=True)

    zip_path = out_dir / f"hellProxy-extension-v{version}.zip"
    count = 0
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for path, rel in iter_extension_files():
            zf.write(path, rel.as_posix())
            count += 1
        # Marks a downloaded copy, so the popup can offer newer releases.
        zf.writestr("release.json", "{}\n")

    if count == 0:
        raise SystemExit("No extension files found to package")
    print(f"Built {zip_path} ({count} files, {zip_path.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
