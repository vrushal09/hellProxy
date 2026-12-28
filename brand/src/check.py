"""Fail if a committed brand asset differs from what build.py generates.

PNGs are compared by pixel, because compression varies between versions.
"""
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

import build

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
            a, b = (np.array(Image.open(p).convert("RGB")) for p in (old, new))
            same = a.shape == b.shape and (a == b).all()
        else:
            same = old.read_text("utf-8") == new.read_text("utf-8")
        print("ok   " if same else "STALE", name.as_posix())
        if not same:
            stale.append(name)

if stale:
    sys.exit("Run python brand/src/build.py and commit the result.")
