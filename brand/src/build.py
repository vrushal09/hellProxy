"""Generate every hellProxy brand asset.

    pip install -r brand/src/requirements.txt
    python brand/src/build.py

(c) 2026 Mehta Vrushal
"""
import struct
import zlib
from pathlib import Path

import numpy as np

OUT = Path(__file__).resolve().parent.parent

INK = "#10071F"
STYX = "#A584FF"
DEPTHS = "#8E68F5"
ASH = "#F7F2FF"

# --- Mark: a CAPTCHA checkbox that grew horns -------------------------------
MARK = """
X..............X
XX............XX
XX............XX
XXX..........XXX
.XXXXXXXXXXXXXX.
.XXXXXXXXXXXXXX.
.XXXXXXXXXXX..X.
.XXXXXXXXXX..XX.
.XXXXXXXXX..XXX.
.XX..XXXX..XXXX.
.XXX..XX..XXXXX.
.XXXX....XXXXXX.
.XXXXX..XXXXXXX.
.XXXXXXXXXXXXXX.
..XXXXXXXXXXXX..
"""

# --- Wordmark: 2px stroke, x-height 8, ascender 4, descender 3 --------------
UP4 = "XX......\n" * 4
O = ".XXXXXX.\nXXXXXXXX\n" + "XX....XX\n" * 4 + "XXXXXXXX\n.XXXXXX.\n"
WORD = {  # glyph: (rows above x-height, bitmap)
    "h": (4, UP4 + "XXXXXXX.\nXXXXXXXX\n" + "XX....XX\n" * 6),
    "e": (0, ".XXXXXX.\nXXXXXXXX\nXX....XX\nXXXXXXXX\nXXXXXXXX\nXX......\nXXXXXXXX\n.XXXXXXX\n"),
    "l": (4, "XX\n" * 12),
    "P": (4, "XXXXXXX.\nXXXXXXXX\n" + "XX....XX\n" * 4 + "XXXXXXXX\nXXXXXXX.\n" + "XX......\n" * 4),
    "r": (0, "XX.XXX\nXXXXXX\nXXX...\n" + "XX....\n" * 5),
    "o": (0, O),
    "x": (0, "XX....XX\nXXX..XXX\n.XXXXXX.\n..XXXX..\n..XXXX..\n.XXXXXX.\nXXX..XXX\nXX....XX\n"),
    "y": (0, "XX....XX\n" * 6 + "XXXXXXXX\n.XXXXXXX\n......XX\nXXXXXXXX\nXXXXXXX.\n"),
}

# --- Small text: 5x7, one hex row per line, bit 4 is the left pixel ---------
SMALL = {
    "a": (0, 0, 14, 1, 15, 17, 15), "b": (16, 16, 30, 17, 17, 17, 30),
    "c": (0, 0, 14, 17, 16, 17, 14), "e": (0, 0, 14, 17, 31, 16, 14),
    "h": (16, 16, 30, 17, 17, 17, 17), "l": (12, 4, 4, 4, 4, 4, 14),
    "m": (0, 0, 26, 21, 21, 21, 21), "n": (0, 0, 30, 17, 17, 17, 17),
    "o": (0, 0, 14, 17, 17, 17, 14), "p": (0, 0, 30, 17, 17, 30, 16, 16),
    "r": (0, 0, 22, 25, 16, 16, 16), "s": (0, 0, 15, 16, 14, 1, 30),
    "t": (8, 8, 30, 8, 8, 9, 6), "u": (0, 0, 17, 17, 17, 19, 13),
    "v": (0, 0, 17, 17, 17, 10, 4), "y": (0, 0, 17, 17, 17, 15, 1, 14),
    "-": (0, 0, 0, 14, 0, 0, 0), " ": (0,) * 7,
}


def rgb(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.uint8)


def bitmap(s):
    return np.array([[c == "X" for c in row] for row in s.split()])


def wordmark(text="hellProxy"):
    out = np.zeros((15, 200), bool)
    x = 0
    for ch in text:
        up, src = WORD[ch]
        g = bitmap(src)
        out[4 - up:4 - up + g.shape[0], x:x + g.shape[1]] |= g
        x += g.shape[1] + 2
    return out[:, :x - 2]


def small(text):
    out = np.zeros((8, len(text) * 6), bool)
    for i, ch in enumerate(text):
        for y, row in enumerate(SMALL[ch]):
            out[y, i * 6:i * 6 + 5] = [row >> (4 - b) & 1 for b in range(5)]
    return out[:, :-1]


def scale(a, n):
    return a.repeat(n, 0).repeat(n, 1)


def stamp(img, mask, x, y, color):
    h, w = mask.shape
    img[y:y + h, x:x + w][mask] = rgb(color)


# --- Dithering --------------------------------------------------------------
def bayer(h, w, n=8):
    m = np.zeros((1, 1))
    while m.shape[0] < n:
        m = np.block([[4 * m, 4 * m + 2], [4 * m + 3, 4 * m + 1]])
    m = (m + 0.5) / m.size
    return np.tile(m, (h // n + 1, w // n + 1))[:h, :w]


def flames(h, w, reach):
    """Dithered fire tongues licking up from the bottom edge."""
    y, x = np.mgrid[0:h, 0:w].astype(float)
    p = x / 500 * 2 * np.pi
    top = (0.5 + 0.22 * np.sin(5 * p + 1) + 0.16 * np.sin(11 * p + 4)
           + 0.12 * np.sin(17 * p + 2))
    depth = (y - (h - reach * h * (0.45 + top))) / (h * 0.42)
    return np.clip(depth, 0, 1) > bayer(h, w)


# --- Hero: the mark modelled as a solid, ray-marched and dithered -----------
def tick(x, y):
    def stroke(a, b):
        a, b = np.array(a), np.array(b)
        ab = b - a
        t = np.clip(((x - a[0]) * ab[0] + (y - a[1]) * ab[1]) / (ab @ ab), 0, 1)
        return np.hypot(x - a[0] - t * ab[0], y - a[1] - t * ab[1]) - 0.135

    return np.minimum(stroke((-0.52, -0.34), (-0.16, -0.68)),
                      stroke((-0.16, -0.68), (0.54, 0.06)))


def sdf(p):
    x, y, z = p[..., 0], p[..., 1], p[..., 2]

    def box(px, py, pz, b, r):
        q = np.stack([abs(px) - b[0], abs(py) - b[1], abs(pz) - b[2]], -1) + r
        return (np.linalg.norm(np.maximum(q, 0), axis=-1)
                + np.minimum(q.max(-1), 0) - r)

    d = box(x, y + 0.34, z, (0.92, 0.74, 0.5), 0.14)
    ax = abs(x)
    for t in np.linspace(0, 1, 26):  # horns: spheres tapering along a curve
        cx = 0.62 + 0.52 * np.sin(t * 1.9)
        cy = 0.24 + 1.02 * t ** 1.15
        r = 0.31 * (1 - t) ** 0.75 + 0.015
        d = np.minimum(d, np.sqrt((ax - cx) ** 2 + (y - cy) ** 2 + z ** 2) - r)

    return np.maximum(d, -np.maximum(tick(x, y), 0.26 - z))


def hero(n):
    """Return an n x n luminance map in 0..1; NaN is empty space."""
    s = np.linspace(-1.34, 1.34, n)
    px, py = np.meshgrid(s, -s + 0.07)
    a, b = -0.38, 0.14
    ry = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
    rx = np.array([[1, 0, 0], [0, np.cos(b), -np.sin(b)], [0, np.sin(b), np.cos(b)]])
    rot = rx @ ry
    p = np.stack([px, py, np.full_like(px, 3.0)], -1) @ rot
    ray = np.array([0, 0, -1.0]) @ rot
    for _ in range(90):
        d = sdf(p)
        p = p + ray * np.clip(d, -1, 1)[..., None] * 0.85
    hit = sdf(p) < 0.02
    e = 0.004
    nrm = np.stack([sdf(p + e * np.eye(3)[i]) - sdf(p - e * np.eye(3)[i])
                    for i in range(3)], -1)
    nrm /= np.linalg.norm(nrm, axis=-1, keepdims=True) + 1e-9
    light = np.array([-0.55, 0.62, 0.62])
    light = (light / np.linalg.norm(light)) @ rot
    lum = 0.14 + 0.80 * np.clip(nrm @ light, 0, 1) ** 1.25
    lum += 0.16 * (p[..., 1] - p[..., 0] * 0.6)  # falloff, so flat faces shade
    lum = np.clip(lum, 0.06, 1)
    hole = (tick(p[..., 0], p[..., 1]) < 0.01) & (p[..., 2] > 0.2)
    lum = np.where(hole, 0, lum)
    return np.where(hit, lum, np.nan)


def captcha(tile=36, gap=2):
    """The hero cut into a 3x3 CAPTCHA: select all squares with horns."""
    n = tile * 3 + gap * 2
    lum = hero(n)
    b = bayer(n, n, 4)
    img = np.empty((n, n, 3), np.uint8)
    img[:] = rgb(INK)
    v = np.nan_to_num(lum, nan=0.0)
    img[(v * 2 > b) & (v > 0)] = rgb(STYX)
    img[v * 2 - 1 > b] = rgb(ASH)
    mask = np.zeros((n, n), bool)
    for r in range(3):
        for c in range(3):
            y, x = r * (tile + gap), c * (tile + gap)
            i = 3 if (r, c) in SOLVED else 0
            mask[y + i:y + tile - i, x + i:x + tile - i] = True
    return img, mask


SOLVED = {(0, 0), (0, 2)}
BADGE = bitmap("""
..XXXXXXX..
.XXXXXXXXX.
XXXXXXXXXXX
XXXXXXXX.XX
XXXXXXX..XX
XX.XXX..XXX
XX..X..XXXX
XXX...XXXXX
XXXX.XXXXXX
.XXXXXXXXX.
..XXXXXXX..
""")


def place_captcha(img, x, y, tile=36, gap=2):
    art, mask = captcha(tile, gap)
    n = art.shape[0]
    img[y:y + n, x:x + n][mask] = art[mask]
    for r, c in SOLVED:
        by, bx = y + r * (tile + gap) - 1, x + c * (tile + gap) - 1
        if c == 0:  # keep badges on the inner corners, clear of the horn tips
            bx += tile - 9
        stamp(img, np.ones((9, 9), bool), bx + 1, by + 1, INK)
        stamp(img, BADGE, bx, by, ASH)


def canvas(h, w, reach=0.5):
    img = np.empty((h, w, 3), np.uint8)
    img[:] = rgb(STYX)
    img[flames(h, w, reach)] = rgb(DEPTHS)
    return img


def save(img, path, n=1):
    """Write an indexed-colour PNG."""
    img = scale(img, n)
    h, w = img.shape[:2]
    colors, index = np.unique(img.reshape(-1, 3), axis=0, return_inverse=True)
    rows = np.zeros((h, w + 1), np.uint8)  # each row starts with filter type 0
    rows[:, 1:] = index.reshape(h, w)

    def chunk(kind, data):
        crc = zlib.crc32(kind + data)
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", crc)

    (OUT / path).write_bytes(
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 3, 0, 0, 0))
        + chunk(b"PLTE", colors.astype(np.uint8).tobytes())
        + chunk(b"IDAT", zlib.compress(rows.tobytes(), 9))
        + chunk(b"IEND", b""))


# --- SVG --------------------------------------------------------------------
def path_of(mask, ox=0, oy=0):
    d = []
    for y, row in enumerate(mask):
        x = 0
        while x < len(row):
            if row[x]:
                s = x
                while x < len(row) and row[x]:
                    x += 1
                d.append(f"M{ox + s} {oy + y}h{x - s}v1h-{x - s}z")
            else:
                x += 1
    return "".join(d)


def svg(path, w, h, shapes, bg=None):
    body = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ""
    body += "".join(f'<path fill="{c}" d="{d}"/>' for c, d in shapes)
    (OUT / path).write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" '
        f'width="{w * 8}" height="{h * 8}" shape-rendering="crispEdges" role="img">'
        f"<title>hellProxy</title>{body}</svg>\n", encoding="utf-8", newline="\n")


def main():
    for d in ("logo", "banner", "icons"):
        (OUT / d).mkdir(exist_ok=True)
    mark, word = bitmap(MARK), wordmark()

    # Logos
    for name, color in (("ink", INK), ("styx", STYX)):
        svg(f"logo/mark-{name}.svg", 16, 15, [(color, path_of(mark))])
    svg("logo/icon.svg", 24, 24, [(INK, path_of(mark, 4, 4))], STYX)
    w = 16 + 5 + word.shape[1]
    for name, m, t in (("light", INK, INK), ("dark", STYX, ASH)):
        svg(f"logo/lockup-{name}.svg", w, 18,
            [(m, path_of(mark)), (t, path_of(word, 21, 3))])

    # Icons: the 16px one drops the padding so each pixel stays whole
    for size, n in ((16, 1), (32, 1), (48, 2), (128, 5), (512, 21)):
        img = np.empty((size, size, 3), np.uint8)
        img[:] = rgb(STYX)
        m = scale(mark, n)
        stamp(img, m, (size - m.shape[1]) // 2, (size - m.shape[0]) // 2, INK)
        save(img, f"icons/icon-{size}.png")

    # README banner, 2000 x 520
    img = canvas(130, 500)
    stamp(img, scale(word, 3), 28, 34, INK)
    stamp(img, small("open-source captcha solver"), 29, 87, INK)
    stamp(img, small("by mehta vrushal"), 29, 100, INK)
    place_captcha(img, 360, 9)
    save(img, "banner/banner.png", 4)

    # Social preview, 1280 x 640
    img = canvas(160, 320)
    stamp(img, scale(word, 2), 18, 46, INK)
    for i, line in enumerate(("open-source", "captcha solver", "by mehta vrushal")):
        stamp(img, small(line), 18, 84 + i * 12, INK)
    place_captcha(img, 190, 24)
    save(img, "banner/social-preview.png", 4)


if __name__ == "__main__":
    main()
