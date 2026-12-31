"""Generate every hellProxy brand asset.

    pip install -r brand/src/requirements.txt
    python brand/src/build.py

(c) 2026 Mehta Vrushal
"""
import struct
import zlib
from functools import cache
from pathlib import Path

import numpy as np

OUT = Path(__file__).resolve().parent.parent

INK = "#10071F"
STYX = "#A584FF"
DEPTHS = "#8E68F5"
ASH = "#F7F2FF"

MODEL_VERSION = "V7"  # of trigon, our model, shown on the banner
FRAMES = 88  # of the animated banner

# --- Mark: a lowercase h that grew horns ------------------------------------
MARK = """
X...............
XX..............
XXX............X
XXXX..........XX
XXXX..........XX
XXXX.........XXX
XXXX.XXXXXXXXXX.
XXXXXXXXXXXXXXX.
XXXXXXXXXXXXXXX.
XXXXX......XXXX.
XXXX.......XXXX.
XXXX.......XXXX.
XXXX.......XXXX.
XXXX.......XXXX.
XXXX.......XXXX.
"""

# --- Wordmark: 2px stroke, x-height 8, ascender 4, descender 3 --------------
UP4 = "XX......\n" * 4
O = ".XXXXXX.\nXXXXXXXX\n" + "XX....XX\n" * 4 + "XXXXXXXX\n.XXXXXX.\n"
WORD = {  # glyph: (rows above x-height, bitmap)
    "g": (0, ".XXXXXXX\nXXXXXXXX\n" + "XX....XX\n" * 4 + "XXXXXXXX\n.XXXXXXX\n......XX\nXXXXXXXX\nXXXXXXX.\n"),
    "i": (4, "XX\nXX\n..\n..\n" + "XX\n" * 8),
    "n": (0, "XXXXXXX.\nXXXXXXXX\n" + "XX....XX\n" * 6),
    "t": (2, "XX....\n" * 2 + "XXXXXX\n" * 2 + "XX....\n" * 4 + "XXXXXX\n.XXXXX\n"),
    "h": (4, UP4 + "XXXXXXX.\nXXXXXXXX\n" + "XX....XX\n" * 6),
    "e": (0, ".XXXXXX.\nXXXXXXXX\nXX....XX\nXXXXXXXX\nXXXXXXXX\nXX......\nXXXXXXXX\n.XXXXXXX\n"),
    "l": (4, "XX\n" * 12),
    "P": (4, "XXXXXXX.\nXXXXXXXX\n" + "XX....XX\n" * 4 + "XXXXXXXX\nXXXXXXX.\n" + "XX......\n" * 4),
    "r": (0, "XX.XXX\nXXXXXX\nXXX...\n" + "XX....\n" * 5),
    "o": (0, O),
    "x": (0, "XX....XX\nXXX..XXX\n.XXXXXX.\n..XXXX..\n..XXXX..\n.XXXXXX.\nXXX..XXX\nXX....XX\n"),
    "y": (0, "XX....XX\n" * 6 + "XXXXXXXX\n.XXXXXXX\n......XX\nXXXXXXXX\nXXXXXXX.\n"),
}

# --- trigon, our model: a horned demon with three eyes ----------------------
TRIGON_MARK = """
X...............X
XX.............XX
XXX...........XXX
XXXX.........XXXX
.XXXX..XXX..XXXX.
..XXXXXXXXXXXXX..
..XXXXXX.XXXXXX..
..XXXXX...XXXXX..
..XXXXXX.XXXXXX..
..X..XXXXXXX..X..
..XX...XXX...XX..
..XXXXXXXXXXXXX..
...XX.......XX...
...XXX.X.X.XXX...
....XXXXXXXXX....
.....XXXXXXX.....
.......XXX.......
"""

# The demon again, small enough to sit in a line of small text
TRIGON_SMALL = """
X.........X
XX.......XX
.XX.XXX.XX.
.XXXX.XXXX.
.XXXXXXXXX.
.X..XXX..X.
.XXXXXXXXX.
..XX.X.XX..
...XXXXX...
"""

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
    "d": (1, 1, 15, 17, 17, 17, 15), "w": (0, 0, 17, 17, 21, 21, 10),
    "g": (0, 0, 15, 17, 17, 15, 1, 14), "i": (4, 0, 12, 4, 4, 4, 14),
    "V": (17, 17, 17, 17, 17, 10, 4), "4": (2, 6, 10, 18, 31, 2, 2),
    "7": (31, 1, 2, 4, 8, 8, 8),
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


def flames(h, w, reach, turn=None):
    """Dithered fire tongues licking up from the bottom edge.

    `turn` is the position in the animation loop, 0..1. Every part moves by whole
    cycles per loop, so the last frame runs into the first.
    """
    a = 2 * np.pi * (turn or 0)
    y, x = np.mgrid[0:h, 0:w].astype(float)
    p = x / 500 * 2 * np.pi
    top = (0.5 + 0.22 * np.sin(5 * p + 1 + a) + 0.16 * np.sin(11 * p + 4 + a)
           + 0.12 * np.sin(17 * p + 2 - 2 * a))
    depth = (y - (h - reach * h * (0.45 + top))) / (h * 0.42)
    if turn is not None:  # bands of heat climb through the flames
        heat = 0.12 * np.sin(y / 5 + 4 * a + 2 * np.sin(x / 9))
        depth += heat * np.clip(depth * 4, 0, 1)
    return np.clip(depth, 0, 1) > bayer(h, w)


def embers(h, w, frame, frames):
    """Sparks that rise, sway and blink out, as in the website's footer."""
    out = np.zeros((h, w), bool)
    turn = frame / frames
    for n in range(w // 16):
        life = (turn * (1 + n % 2) + n * 0.37) % 1
        x = round(n * 61.8 % w + 3 * np.sin(4 * np.pi * turn + n))
        y = round(h * 0.85 * (1 - life))
        if 0 <= x < w and (life < 0.7 or (frame // 2 + n) % 2):
            out[y, x] = True
    return out


# --- Hero: the mark modelled as a solid, ray-marched and dithered -----------
def sdf(p):
    x, y, z = p[..., 0], p[..., 1], p[..., 2]

    def box(x0, x1, y0, y1, r=0.1):
        q = np.stack([abs(x - (x0 + x1) / 2) - (x1 - x0) / 2,
                      abs(y - (y0 + y1) / 2) - (y1 - y0) / 2, abs(z) - 0.42], -1) + r
        return (np.linalg.norm(np.maximum(q, 0), axis=-1)
                + np.minimum(q.max(-1), 0) - r)

    d = box(-0.92, -0.36, -1.08, 0.5)  # ascender
    d = np.minimum(d, box(-0.92, 0.86, -0.3, 0.24))  # shoulder
    d = np.minimum(d, box(0.3, 0.86, -1.08, 0.24))  # right leg
    for x0, y0, lean, rise in ((-0.64, 0.36, -0.42, 0.94), (0.58, 0.1, 0.46, 0.96)):
        for t in np.linspace(0, 1, 26):  # horns: spheres tapering along a curve
            cx = x0 + lean * np.sin(t * 1.6)
            cy = y0 + rise * t ** 1.15
            r = 0.29 * (1 - t) ** 0.75 + 0.015
            d = np.minimum(d, np.sqrt((x - cx) ** 2 + (y - cy) ** 2 + z ** 2) - r)
    return d


@cache
def hero(n, yaw=-0.38):
    """Return an n x n luminance map in 0..1; NaN is empty space."""
    s = np.linspace(-1.34, 1.34, n)
    px, py = np.meshgrid(s, -s + 0.07)
    a, b = yaw, 0.14
    ry = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
    rx = np.array([[1, 0, 0], [0, np.cos(b), -np.sin(b)], [0, np.sin(b), np.cos(b)]])
    rot = rx @ ry
    p = (np.stack([px, py, np.full_like(px, 3.0)], -1) @ rot).reshape(-1, 3)
    ray = np.array([0, 0, -1.0]) @ rot
    going = np.arange(len(p))
    for _ in range(90):
        d = sdf(p[going])
        p[going] += ray * np.clip(d, -1, 1)[:, None] * 0.85
        # Drop the rays that have landed, or passed the mark and missed.
        going = going[(abs(d) > 1e-7) & (p[going] @ ray < 3)]
    hit = np.flatnonzero(sdf(p) < 0.02)
    p = p[hit]
    e = 0.004
    nrm = np.stack([sdf(p + e * np.eye(3)[i]) - sdf(p - e * np.eye(3)[i])
                    for i in range(3)], -1)
    nrm /= np.linalg.norm(nrm, axis=-1, keepdims=True) + 1e-9
    light = np.array([-0.55, 0.62, 0.62])
    light = (light / np.linalg.norm(light)) @ rot
    lum = 0.14 + 0.80 * np.clip(nrm @ light, 0, 1) ** 1.25
    lum += 0.16 * (p[..., 1] - p[..., 0] * 0.6)  # falloff, so flat faces shade
    lum = np.clip(lum, 0.06, 1)
    out = np.full(n * n, np.nan)
    out[hit] = lum
    return out.reshape(n, n)


def captcha(tile, gap, insets, yaw):
    """The hero cut into a 3x3 CAPTCHA: select all squares with horns."""
    n = tile * 3 + gap * 2
    lum = hero(n, yaw)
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
            i = insets.get((r, c), 0)
            mask[y + i:y + tile - i, x + i:x + tile - i] = True
    return img, mask


SOLVED = ((0, 0), (0, 2))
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


# A tile's inset and its badge's radius while it is being picked, frame by frame.
PICK = ((0, 0), (1, 0), (3, 2), (5, 4), (4, 7), (3, 8))


def picked(frame, on):
    """How far a tile is through PICK. It is let go at frame 30 and picked again at `on`."""
    if frame < on:
        return max(0, min(5, 35 - frame))
    return min(5, frame - on)


def place_captcha(img, x, y, tile=36, gap=2, steps=(5, 5), yaw=-0.38):
    state = {at: PICK[step] for at, step in zip(SOLVED, steps)}
    art, mask = captcha(tile, gap, {at: inset for at, (inset, _) in state.items()}, yaw)
    n = art.shape[0]
    img[y:y + n, x:x + n][mask] = art[mask]
    away = np.hypot(*(np.mgrid[0:11, 0:11] - 5))
    for (r, c), (_, radius) in state.items():
        by, bx = y + r * (tile + gap) - 1, x + c * (tile + gap) - 1
        if c == 0:  # keep badges on the inner corners, clear of the horn tips
            bx += tile - 9
        disc = (away < radius) & (BADGE | (away < 5))
        stamp(img, disc, bx, by, INK)
        stamp(img, disc & BADGE, bx, by, ASH)


def canvas(h, w, reach=0.5, turn=None):
    img = np.empty((h, w, 3), np.uint8)
    img[:] = rgb(STYX)
    img[flames(h, w, reach, turn)] = rgb(DEPTHS)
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


def lzw(pixels, bits):
    """GIF's variable-width LZW, returned as length-prefixed blocks."""
    clear = 1 << bits
    out, acc, used = bytearray(), clear, bits + 1
    table, code, width = {}, clear + 2, bits + 1
    prev = pixels[0]
    for px in pixels[1:]:
        key = prev << 8 | px
        if key in table:
            prev = table[key]
            continue
        acc |= prev << used
        used += width
        if code < 4096:
            table[key] = code
            if code == 1 << width:
                width += 1
            code += 1
        else:
            acc |= clear << used
            used += width
            table, code, width = {}, clear + 2, bits + 1
        while used >= 8:
            out.append(acc & 255)
            acc >>= 8
            used -= 8
        prev = px
    acc |= prev << used
    used += width
    if code == 1 << width and width < 12:
        width += 1
    acc |= (clear + 1) << used
    used += width
    out += acc.to_bytes((used + 7) // 8, "little")
    blocks = (out[i:i + 255] for i in range(0, len(out), 255))
    return b"".join(bytes([len(b)]) + b for b in blocks) + b"\0"


def save_gif(frames, path, n, delay):
    """Write a looping GIF. `delay` is in hundredths of a second."""
    h, w = (size * n for size in frames[0].shape[:2])
    palette = [rgb(c) for c in (STYX, DEPTHS, INK, ASH)]
    bits, clear = 3, len(palette)  # the index after the colours is transparent
    table = b"".join(c.tobytes() for c in palette).ljust(3 << bits, b"\0")
    data = [b"GIF89a", struct.pack("<HHBBB", w, h, 0xF0 | bits - 1, 0, 0), table,
            b"!\xff\x0bNETSCAPE2.0\x03\x01\0\0\0"]
    last = None
    for img in frames:
        index = np.zeros(img.shape[:2], np.uint8)
        for i, c in enumerate(palette):
            index[(img == c).all(-1)] = i
        part, x, y = index, 0, 0
        if last is not None:  # keep only what changed since the last frame
            ys, xs = np.nonzero(index != last)
            y, x = ys.min(), xs.min()
            area = np.s_[y:ys.max() + 1, x:xs.max() + 1]
            part = np.where(index == last, clear, index)[area]
        last = index
        part = scale(part.astype(np.uint8), n)
        data += [struct.pack("<BBBBHBB", 0x21, 0xF9, 4, 5, delay, clear, 0),
                 struct.pack("<BHHHHBB", 0x2C, x * n, y * n, part.shape[1], part.shape[0], 0, bits),
                 lzw(part.tobytes(), bits)]
    (OUT / path).write_bytes(b"".join(data) + b";")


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


def svg(path, w, h, shapes, bg=None, title="hellProxy"):
    body = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ""
    body += "".join(f'<path fill="{c}" d="{d}"/>' for c, d in shapes)
    (OUT / path).write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" '
        f'width="{w * 8}" height="{h * 8}" shape-rendering="crispEdges" role="img">'
        f"<title>{title}</title>{body}</svg>\n", encoding="utf-8", newline="\n")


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

    # trigon, the model. The version is left out so the logo outlives it.
    trigon, name_ = bitmap(TRIGON_MARK), wordmark("trigon")
    svg("logo/trigon-icon.svg", 24, 24, [(INK, path_of(trigon, 3, 3))], STYX, "trigon")
    w = 17 + 5 + name_.shape[1]
    for name, m, t in (("light", INK, INK), ("dark", STYX, ASH)):
        svg(f"logo/trigon-lockup-{name}.svg", w, 17,
            [(m, path_of(trigon)), (t, path_of(name_, 22, 1))], title="trigon")

    # Icons: the 16px one drops the padding so each pixel stays whole
    for size, n in ((16, 1), (32, 1), (48, 2), (128, 5), (512, 21)):
        img = np.empty((size, size, 3), np.uint8)
        img[:] = rgb(STYX)
        m = scale(mark, n)
        stamp(img, m, (size - m.shape[1]) // 2, (size - m.shape[0]) // 2, INK)
        save(img, f"icons/icon-{size}.png")

    # README banner, 2000 x 520
    front = np.zeros((130, 500, 3), np.uint8)
    stamp(front, scale(word, 3), 28, 26, INK)
    stamp(front, small("open-source captcha solver"), 29, 80, INK)
    stamp(front, small("by mehta vrushal"), 29, 92, INK)
    # Set apart from the two lines above: our model, with its mark in the line
    stamp(front, small("powered by"), 29, 108, INK)
    stamp(front, bitmap(TRIGON_SMALL), 95, 106, INK)
    stamp(front, small(f"trigon {MODEL_VERSION}"), 110, 108, INK)
    img = canvas(130, 500)
    solid = front.any(-1, keepdims=True)
    img = np.where(solid, front, img)
    place_captcha(img, 360, 9)
    save(img, "banner/banner.png", 4)

    # The same banner in motion, a 7 second loop: the flames burn, the mark sways
    # and the CAPTCHA is solved again
    frames = []
    for i in range(FRAMES):
        img = canvas(130, 500, turn=i / FRAMES)
        img[embers(130, 500, i, FRAMES)] = rgb(ASH)
        img = np.where(solid, front, img)
        sway = round(0.3 * np.sin(2 * np.pi * i / FRAMES), 6)
        place_captcha(img, 360, 9, steps=(picked(i, 46), picked(i, 58)), yaw=sway - 0.38)
        frames.append(img)
    save_gif(frames, "banner/banner.gif", 4, 8)

    # Social preview, 1280 x 640
    img = canvas(160, 320)
    stamp(img, scale(word, 2), 18, 46, INK)
    for i, line in enumerate(("open-source", "captcha solver", "by mehta vrushal")):
        stamp(img, small(line), 18, 84 + i * 12, INK)
    place_captcha(img, 190, 24)
    save(img, "banner/social-preview.png", 4)


if __name__ == "__main__":
    main()
