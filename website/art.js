// Pixel artwork in the banner's style: low-resolution canvases with ordered dithering.
(() => {
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dither = (x, y, amount) => amount * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5;
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  let colour = {};
  function readColours() {
    const css = getComputedStyle(document.documentElement);
    for (const name of ["styx", "ash", "face", "tint", "line", "flame"]) {
      const hex = parseInt(css.getPropertyValue(`--${name}`).trim().slice(1), 16);
      colour[name] = [hex >> 16, (hex >> 8) & 255, hex & 255];
    }
  }

  // --- Layer stack ---------------------------------------------------------
  // Each layer is a W x H plate seen at the 2:1 pixel angle.
  const W = 90, H = 60, LIFT = 12;
  const canvas = document.querySelector(".iso");
  const ctx = canvas.getContext("2d");
  const OX = H + 3;
  const inside = (u, v, a, b, c, d) => u >= a && v >= b && u < c && v < d;
  const box = (u, v, a, b, c, d) => inside(u, v, a, b, c, d) && !inside(u, v, a + 1, b + 1, c - 1, d - 1);

  // Tiles the solver picks, in order.
  const PICKS = [1, 4, 5];
  let picked = PICKS.length;

  function page(u, v, x, y) {
    if (v < 8) {
      if (v >= 7) return "line";
      if (v >= 2 && v < 6 && [4, 12, 20].some((a) => u >= a && u < a + 4)) return "line";
      return dither(x, y, 0.8 - u / W * 0.5) ? "tint" : "face";
    }
    if (inside(u, v, 6, 14, 30, 17)) return "line";
    if (inside(u, v, 6, 21, 38, 23) || inside(u, v, 6, 26, 34, 28) || inside(u, v, 6, 31, 37, 33)) return "tint";
    if (box(u, v, 6, 41, 39, 54)) return "line";
    if (inside(u, v, 9, 44, 16, 51)) return "line";
    if (inside(u, v, 20, 46, 34, 49)) return "tint";
    if (inside(u, v, 44, 12, 87, 55)) {
      const col = Math.floor((u - 45) / 14), row = Math.floor((v - 13) / 14);
      const a = u - 45 - col * 14, b = v - 13 - row * 14;
      if (col < 0 || row < 0 || col > 2 || row > 2 || a >= 13 || b >= 13) return null;
      const hit = PICKS.indexOf(row * 3 + col);
      const on = hit >= 0 && hit < picked;
      if (a < 1 || b < 1 || a >= 12 || b >= 12) return "line";
      if (on && inside(a, b, 4, 4, 9, 9)) return "ash";
      if (on) return "styx";
      return dither(x, y, (a + b) / 60) ? "tint" : "face";
    }
    return null;
  }

  function detection(u, v, x, y) {
    if (box(u, v, 3, 42, 28, 57) || box(u, v, 31, 42, 56, 57) || box(u, v, 59, 42, 87, 57) || box(u, v, 70, 3, 87, 39)) return "line";
    if ([6, 34, 62].some((a) => inside(u, v, a, 49, a + 5, 54))) return "line";
    if ([14, 42, 70].some((a) => inside(u, v, a, 50, a + 10, 53)) || inside(u, v, 78, 8, 83, 34)) return dither(x, y, 0.6) ? "tint" : null;
    return null;
  }

  function models(u, v, x, y) {
    const along = v >= 48 && v < 57 ? u - 3 : u >= 78 && u < 87 && v < 46 ? v - 3 : -1;
    if (along < 0) return null;
    const cell = Math.floor(along / 11), a = along - cell * 11, b = v >= 48 ? v - 48 : u - 78;
    if (a >= 9) return null;
    if (a < 1 || b < 1 || a >= 8 || b >= 8) return "line";
    if ((cell + (v >= 48 ? 0 : 1)) % 3 === 2) return dither(x, y, 0.5) ? "line" : "tint";
    return dither(x, y, b / 16) ? "tint" : "face";
  }

  function runtime(u, v) {
    if ([12, 36, 60].some((a) => inside(u, v, a, 50, a + 5, 55)) || [10, 32].some((b) => inside(u, v, 80, b, 85, b + 5))) return "tint";
    if ([11, 35, 59].some((a) => inside(u, v, a, 49, a + 7, 56)) || [9, 31].some((b) => inside(u, v, 79, b, 86, b + 7))) return "line";
    if (inside(u, v, 4, 52, 83, 53) || inside(u, v, 82, 4, 83, 53)) return "line";
    return null;
  }

  const bolts = (u, v) =>
    [[3, 53], [83, 53], [83, 3]].some(([a, b]) => inside(u, v, a, b, a + 4, b + 4)) ? "line" : null;

  // Bottom to top.
  const LAYERS = [
    { id: 5, y: 72, deep: 9, paint: bolts },
    { id: 4, y: 56, deep: 3, paint: runtime },
    { id: 3, y: 40, deep: 3, paint: models },
    { id: 2, y: 24, deep: 3, paint: detection },
    { id: 1, y: 0, deep: 3, paint: page },
  ];
  for (const layer of LAYERS) layer.up = 0;
  let selected = 0;

  function drawStack() {
    const w = canvas.width, h = canvas.height;
    const image = ctx.createImageData(w, h);
    const put = (x, y, name) => {
      const i = (y * w + x) * 4;
      [image.data[i], image.data[i + 1], image.data[i + 2]] = colour[name];
      image.data[i + 3] = 255;
    };
    for (const { id, y: offset, deep, paint, up } of LAYERS) {
      const top = offset + LIFT + 2 - up;
      for (let x = 0; x < w; x++) {
        const half = Math.floor((x - OX) / 2);
        for (let y = top; y < Math.min(h, top + (W + H) / 2 + deep + 2); y++) {
          const u = y - top + half, v = y - top - half;
          if (inside(u, v, 0, 0, W, H)) {
            const edge = !inside(u, v, 1, 1, W - 1, H - 1);
            const thick = id === selected && !inside(u, v, 2, 2, W - 2, H - 2);
            put(x, y, edge || thick ? "line" : paint(u, v, x, y) || (dither(x, y, (u + v) / 1100) ? "tint" : "face"));
            continue;
          }
          // Below the front edges: the plate's side.
          for (let k = 1; k <= deep; k++) {
            if (!inside(u - k, v - k, 0, 0, W, H)) continue;
            const right = u >= W && v - k < H && u - W >= v - H;
            if (k === deep || half <= 1 - H / 2 || half >= W / 2 - 1) put(x, y, "line");
            else if (id === 5) put(x, y, dither(x, y, right ? 0.5 : 0.2) ? "line" : "tint");
            else put(x, y, dither(x, y, right ? 1 : 0.5) ? "tint" : "face");
            break;
          }
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  // --- Flames --------------------------------------------------------------
  // The banner's dithered flames, in a quiet neutral.
  function drawFlames(target) {
    const scale = 3;
    const w = target.width = Math.ceil(target.clientWidth / scale);
    const h = target.height = Math.ceil(target.clientHeight / scale);
    if (!w || !h) return;
    const c = target.getContext("2d");
    c.fillStyle = `rgb(${colour.flame})`;
    for (let x = 0; x < w; x++) {
      const wave = Math.sin(x / 11) * 0.3 + Math.sin(x / 4.7 + 1) * 0.16 + Math.sin(x / 23 + 2) * 0.34;
      const peak = h * (0.42 - wave * 0.4);
      for (let y = Math.max(0, Math.floor(peak)); y < h; y++) {
        if (dither(x, y, (y - peak) / (h - peak) * 0.95)) c.fillRect(x, y, 1, 1);
      }
    }
  }

  const flames = [...document.querySelectorAll(".flames")];
  const resized = new ResizeObserver((entries) => entries.forEach((entry) => drawFlames(entry.target)));

  function redraw() {
    readColours();
    drawStack();
    flames.forEach(drawFlames);
  }

  // Steps the lift and the tile picks; draws only when something changed.
  let visible = true, last = 0, pickTimer = 0;
  function tick(now) {
    if (now - last > 40) {
      const passed = now - last;
      last = now;
      let changed = false;
      for (const layer of LAYERS) {
        const goal = layer.id < selected ? LIFT : 0;
        if (layer.up === goal) continue;
        layer.up += Math.sign(goal - layer.up) * 3;
        changed = true;
      }
      if (visible && !still.matches) {
        pickTimer += Math.min(passed, 100);
        const step = Math.floor(pickTimer / 500) % 12;
        const next = Math.min(step, PICKS.length);
        if (next !== picked) { picked = next; changed = true; }
      }
      if (changed) drawStack();
    }
    if (visible) requestAnimationFrame(tick);
  }

  window.hellArt = {
    redraw,
    select(id) {
      selected = id;
      if (still.matches) for (const layer of LAYERS) layer.up = layer.id < id ? LIFT : 0;
      drawStack();
    },
  };

  redraw();
  flames.forEach((el) => resized.observe(el));
  new IntersectionObserver(([entry]) => {
    const was = visible;
    visible = entry.isIntersecting;
    if (visible && !was) requestAnimationFrame(tick);
  }).observe(canvas);
  requestAnimationFrame(tick);
})();
