"""Fail if a committed brand asset differs from what build.py generates.

PNGs are compared by pixel, because compression varies between versions.
"""
import struct
import sys
import tempfile
import zlib
from pathlib import Path

import build


def png(path):
    """Return the PNG's chunks with the pixel data decompressed."""
    data, pos, chunks = path.read_bytes(), 8, []
    while pos < len(data):
        size, kind = struct.unpack(">I4s", data[pos:pos + 8])
        body = data[pos + 8:pos + 8 + size]
        chunks.append((kind, zlib.decompress(body) if kind == b"IDAT" else body))
        pos += size + 12
    return chunks


committed = build.OUT
with tempfile.TemporaryDirectory() as tmp:
    build.OUT = Path(tmp)
    build.main()
    stale = []
    for new in sorted(p for p in build.OUT.rglob("*") if p.is_file()):
        name = new.relative_to(build.OUT)
        old = committed / name
        if not old.exists():
            same = False
        elif new.suffix == ".png":
            same = png(old) == png(new)
        elif new.suffix == ".gif":
            same = old.read_bytes() == new.read_bytes()
        else:
            same = old.read_text("utf-8") == new.read_text("utf-8")
        print("ok   " if same else "STALE", name.as_posix())
        if not same:
            stale.append(name)

if stale:
    sys.exit("Run python brand/src/build.py and commit the result.")
