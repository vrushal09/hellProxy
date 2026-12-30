// Pixel artwork in the banner's style: low-resolution canvases with ordered dithering.
(() => {
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dither = (x, y, amount) => amount * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5;
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  let colour = {};
  function readColours() {
    const css = getComputedStyle(document.documentElement);
    for (const name of ["styx", "depths", "ash", "face", "tint", "line", "flame"]) {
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

  // One loop is one solved CAPTCHA. Times are in seconds:
  // tiles appear, a signal runs down the layers and back, tiles are picked, the stack ripples.
  const LOOP = 7;
  const ACTIVE = { 2: [1.2, 1.8], 3: [1.8, 2.9], 4: [2.9, 3.7], 5: [3.7, 4.2] };
  const ROUNDS = [[1, 4, 5], [0, 3, 4], [2, 5, 7], [3, 6, 7]];
  const PICK_AT = [4.5, 4.8, 5.1];
  let t = 5.6, round = 0;
  const active = (id) => t >= ACTIVE[id][0] && t < ACTIVE[id][1];
  const progress = (id) => (t - ACTIVE[id][0]) / (ACTIVE[id][1] - ACTIVE[id][0]);

  function page(u, v, x, y) {
    if (v < 8) {
      if (v >= 7) return "line";
      if (v >= 2 && v < 6 && [4, 12, 20].some((a) => u >= a && u < a + 4)) return "line";
      return dither(x, y, 0.8 - u / W * 0.5) ? "tint" : "face";
    }
    if (inside(u, v, 6, 14, 30, 17)) return "line";
    if (inside(u, v, 6, 21, 38, 23) || inside(u, v, 6, 26, 34, 28) || inside(u, v, 6, 31, 37, 33)) return "tint";
    if (box(u, v, 6, 41, 39, 54)) return "line";
    if (inside(u, v, 9, 44, 16, 51)) return t > 0.9 || box(u, v, 9, 44, 16, 51) ? "line" : null;
    if (inside(u, v, 20, 46, 34, 49)) return "tint";
    if (inside(u, v, 44, 12, 87, 55)) {
      const col = Math.floor((u - 45) / 14), row = Math.floor((v - 13) / 14);
      const a = u - 45 - col * 14, b = v - 13 - row * 14;
      if (col < 0 || row < 0 || col > 2 || row > 2 || a >= 13 || b >= 13) return null;
      if (a < 1 || b < 1 || a >= 12 || b >= 12) return "line";
      const hit = ROUNDS[round].indexOf(row * 3 + col);
      // Picked tiles grow from the middle.
      const size = hit < 0 ? 0 : (t - PICK_AT[hit]) * 40;
      if (size > 0 && t < LOOP - 0.5 && Math.max(Math.abs(a - 6), Math.abs(b - 6)) < size) {
        return size > 5 && inside(a, b, 4, 4, 9, 9) ? "ash" : "styx";
      }
      // A bright line reads the grid before the signal leaves.
      const scan = (t - 0.7) / 0.6 * 43;
      if (t > 0.7 && t < 1.3 && Math.abs(v - 12 - scan) < 1.5) return "line";
      // Each round has its own picture, which dissolves in and out.
      const seen = Math.min(1, t / 0.6, (LOOP - t) / 0.4);
      const picture = 0.5 + 0.5 * Math.sin((row * 3 + col + round * 5) * 2.4 + a / 3 + Math.sin(b / 2.5 + round));
      return dither(x, y, picture * seen * 0.75) ? "tint" : "face";
    }
    return null;
  }

  function detection(u, v, x, y) {
    if (box(u, v, 3, 42, 28, 57) || box(u, v, 31, 42, 56, 57) || box(u, v, 59, 42, 87, 57) || box(u, v, 70, 3, 87, 39)) return "line";
    const box3 = [6, 34, 62].findIndex((a) => inside(u, v, a, 49, a + 5, 54));
    if (box3 >= 0) return active(2) && box3 === round % 3 ? "styx" : "line";
    if ([14, 42, 70].some((a) => inside(u, v, a, 50, a + 10, 53)) || inside(u, v, 78, 8, 83, 34)) return dither(x, y, 0.6) ? "tint" : null;
    return null;
  }

  function models(u, v, x, y) {
    const along = v >= 48 && v < 57 ? u - 3 : u >= 78 && u < 87 && v < 46 ? v - 3 : -1;
    if (along < 0) return null;
    const cell = Math.floor(along / 11), a = along - cell * 11, b = v >= 48 ? v - 48 : u - 78;
    if (a >= 9) return null;
    if (a < 1 || b < 1 || a >= 8 || b >= 8) return "line";
    // The signal runs along the front row, then up the side.
    const order = v >= 48 ? cell : 11 - cell;
    const behind = active(3) ? progress(3) * 14 - order : -1;
    if (behind >= 0 && behind < 1.5) return "styx";
    if (behind >= 1.5 && behind < 5) return dither(x, y, 1 - behind / 6) ? "line" : "tint";
    if ((order + round) % 3 === 2) return dither(x, y, 0.5) ? "line" : "tint";
    return dither(x, y, b / 16) ? "tint" : "face";
  }

  function runtime(u, v) {
    if (active(4)) {
      // Two packets race along the wires to the far corners.
      const go = progress(4) * 80;
      if (Math.abs(v - 52) < 2 && Math.abs(u - (82 - go)) < 3) return "styx";
      if (Math.abs(u - 82) < 2 && Math.abs(v - (52 - go * 0.62)) < 3) return "styx";
    }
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
  // The stack starts open and settles.
  for (const layer of LAYERS) layer.up = layer.lift = (5 - layer.id) * 3;
  let selected = 0, open = false;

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
            else if (id === 5) {
              const glow = active(5) ? Math.sin(progress(5) * Math.PI) * 0.4 : 0;
              put(x, y, dither(x, y, (right ? 0.5 : 0.2) + glow) ? "line" : "tint");
            }
            else put(x, y, dither(x, y, right ? 1 : 0.5) ? "tint" : "face");
            break;
          }
        }
      }
    }
    // The signal itself, dropping down the front corner and shooting back up.
    const front = (id) => {
      const { y, up } = LAYERS[5 - id];
      return y + LIFT + 2 - up + (W + H) / 2;
    };
    const drop = t < 1.2 ? -1 : t < 3.9 ? (t - 1.2) / 2.7 : t < 4.4 ? 1 - (t - 3.9) / 0.5 : -1;
    if (drop >= 0) {
      const y = Math.round(front(1) + (front(5) - front(1)) * drop);
      const trail = t < 3.9 ? -3 : 3;
      for (const [gap, name] of [[2, "tint"], [1, "line"], [0, "styx"]]) {
        const size = gap ? 1 : 2;
        for (let dy = 0; dy < size + 1; dy++) {
          for (let dx = -size; dx < size; dx++) {
            const py = y + gap * trail + dy;
            if (py >= 0 && py < h) put(OX + W - H + dx, py, name);
          }
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  // --- Flames --------------------------------------------------------------
  // The banner's dithered flames, in a quiet neutral.
  // Still in the panel; in the footer and the release strip (data-live) they drift,
  // flicker and throw embers. On a Styx background they take the banner's colours.
  function drawFlames(target, time = 0) {
    const w = Math.ceil(target.clientWidth / 3), h = Math.ceil(target.clientHeight / 3);
    if (!w || !h) return;
    if (target.width !== w || target.height !== h) {
      target.width = w;
      target.height = h;
    }
    const c = target.getContext("2d");
    const [flame, ember] = "onStyx" in target.dataset ? ["depths", "ash"] : ["flame", "tint"];
    const image = c.createImageData(w, h);
    const put = (x, y, name) => {
      const i = (y * w + x) * 4;
      [image.data[i], image.data[i + 1], image.data[i + 2]] = colour[name];
      image.data[i + 3] = 255;
    };
    for (let x = 0; x < w; x++) {
      const wave = Math.sin(x / 11 + time * 0.9) * 0.3
        + Math.sin(x / 4.7 + 1 - time * 1.7) * 0.16
        + Math.sin(x / 23 + 2 + time * 0.4) * 0.34;
      const peak = h * (0.42 - wave * 0.4);
      for (let y = Math.max(0, Math.floor(peak)); y < h; y++) {
        // Bands of heat climb through the flames.
        const heat = time ? Math.sin(y / 5 + time * 4 + Math.sin(x / 9) * 2) * 0.12 : 0;
        if (dither(x, y, (y - peak) / (h - peak) * 0.95 + heat)) put(x, y, flame);
      }
    }
    if (time) {
      for (let n = 0; n < w / 16; n++) {
        const life = (time * (0.16 + (n * 7 % 5) * 0.03) + n * 0.37) % 1;
        const x = Math.round((n * 61.8) % w + Math.sin(time * 1.5 + n) * 3);
        const y = Math.round(h * (0.85 - life * 0.85));
        // Embers fade by blinking out near the top.
        if (x >= 0 && x < w && y >= 0 && (life < 0.7 || Math.floor(time * 8 + n) % 2)) put(x, y, ember);
      }
    }
    c.putImageData(image, 0, 0);
  }

  const flames = [...document.querySelectorAll(".flames")];
  const resized = new ResizeObserver((entries) => entries.forEach((entry) => drawFlames(entry.target)));

  // Each live canvas burns only while it is on screen.
  for (const live of document.querySelectorAll(".flames[data-live]")) {
    let burning = false, lastFlame = 0;
    const burn = (now) => {
      if (!burning || still.matches) return;
      if (now - lastFlame >= 80) {
        lastFlame = now;
        drawFlames(live, now / 1000);
      }
      requestAnimationFrame(burn);
    };
    new IntersectionObserver(([entry]) => {
      const was = burning;
      burning = entry.isIntersecting;
      if (burning && !was) requestAnimationFrame(burn);
    }).observe(live);
    still.addEventListener("change", () => {
      if (still.matches) drawFlames(live);
      else if (burning) requestAnimationFrame(burn);
    });
  }

  function redraw() {
    readColours();
    drawStack();
    flames.forEach((el) => drawFlames(el));
  }

  // About 20 frames a second suits the pixels, and runs only while on screen.
  let visible = true, last = 0;
  function tick(now) {
    if (now - last >= 48) {
      const passed = Math.min(now - last, 100) / 1000;
      last = now;
      t += passed;
      if (t >= LOOP) {
        t -= LOOP;
        round = (round + 1) % ROUNDS.length;
      }
      for (const layer of LAYERS) {
        const { id } = layer;
        const goal = selected ? (id < selected ? LIFT : 0) : open ? (5 - id) * 3 : 0;
        layer.lift += (goal - layer.lift) * 0.25;
        // A slow bob, and a ripple from the base up once the CAPTCHA is solved.
        const bob = id === 5 ? 0 : 1 + Math.sin(now / 700 + id * 0.9);
        const wave = (t - 5.4 - (5 - id) * 0.09) / 0.45;
        const hop = wave > 0 && wave < 1 && id < 5 ? Math.sin(wave * Math.PI) * 5 : 0;
        layer.up = Math.round(Math.min(LIFT + 2, layer.lift + bob + hop));
      }
      drawStack();
    }
    if (visible && !still.matches) requestAnimationFrame(tick);
  }

  // With reduced motion: a still picture of a solved CAPTCHA.
  function rest() {
    t = 5.6;
    for (const layer of LAYERS) layer.up = layer.lift = layer.id < selected ? LIFT : 0;
    drawStack();
  }
  function start() {
    if (still.matches) rest();
    else requestAnimationFrame(tick);
  }
  still.addEventListener("change", start);
  canvas.addEventListener("pointerenter", () => { open = true; });
  canvas.addEventListener("pointerleave", () => { open = false; });

  window.hellArt = {
    redraw,
    select(id) {
      selected = id;
      if (still.matches) rest();
    },
  };

  redraw();
  flames.forEach((el) => resized.observe(el));
  new IntersectionObserver(([entry]) => {
    const was = visible;
    visible = entry.isIntersecting;
    if (visible && !was) start();
  }).observe(canvas);
  start();
})();
