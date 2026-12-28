/*
 * Browser-side port of the OOCL circular rotation puzzle engine.
 *
 * Based on ciffitrack/tracker-adapter/puzzle-engine/solver.py (OpenCV/NumPy),
 * rewritten with plain canvas-ready RGBA input, a pure JS radix-2 FFT for the
 * circular correlation, and the drag-path generator from oocl-drag-path.ts.
 * No network, no server, no dependencies.
 */

export const OOCL_SAMPLES = 720;
const TWO_PI = Math.PI * 2;
const FFT_N = 2048;

const COS_T = new Float64Array(OOCL_SAMPLES);
const SIN_T = new Float64Array(OOCL_SAMPLES);
for (let t = 0; t < OOCL_SAMPLES; t++) {
  const theta = t * (TWO_PI / OOCL_SAMPLES);
  COS_T[t] = Math.cos(theta);
  SIN_T[t] = Math.sin(theta);
}

// Precompute bit-reversal and twiddle tables for the fixed 2048-point FFT.
const FFT_REV = new Uint16Array(FFT_N);
for (let i = 0; i < FFT_N; i++) {
  let r = 0;
  let v = i;
  for (let b = 0; b < 11; b++) {
    r = (r << 1) | (v & 1);
    v >>= 1;
  }
  FFT_REV[i] = r;
}
const FFT_COS = new Float64Array(FFT_N / 2);
const FFT_SIN = new Float64Array(FFT_N / 2);
for (let i = 0; i < FFT_N / 2; i++) {
  const angle = -TWO_PI * i / FFT_N;
  FFT_COS[i] = Math.cos(angle);
  FFT_SIN[i] = Math.sin(angle);
}

function fftInPlace(re, im, invert) {
  const n = FFT_N;
  for (let i = 0; i < n; i++) {
    const j = FFT_REV[i];
    if (j > i) {
      let tmp = re[i];
      re[i] = re[j];
      re[j] = tmp;
      tmp = im[i];
      im[i] = im[j];
      im[j] = tmp;
    }
  }
  for (let size = 2; size <= n; size <<= 1) {
    const half = size >> 1;
    const step = n / size;
    for (let start = 0; start < n; start += size) {
      for (let k = 0; k < half; k++) {
        const tw = k * step;
        const wr = FFT_COS[tw];
        const wi = (invert ? -FFT_SIN[tw] : FFT_SIN[tw]);
        const a = start + k;
        const b = a + half;
        const tr = re[b] * wr - im[b] * wi;
        const ti = re[b] * wi + im[b] * wr;
        re[b] = re[a] - tr;
        im[b] = im[a] - ti;
        re[a] += tr;
        im[a] += ti;
      }
    }
  }
  if (invert) {
    const inv = 1 / n;
    for (let i = 0; i < n; i++) {
      re[i] *= inv;
      im[i] *= inv;
    }
  }
}

/**
 * Circular cross-correlation of two length-720 signals:
 *   out[k] = sum_t a[t] * b[(t + k) mod 720]
 * Implemented as a linear correlation with the second sequence duplicated,
 * evaluated with a 2048-point FFT.
 */
function circularCorrelation(a, b, out) {
  const n = OOCL_SAMPLES;
  const m = FFT_N;
  const aRe = new Float64Array(m);
  const aIm = new Float64Array(m);
  const bRe = new Float64Array(m);
  const bIm = new Float64Array(m);
  for (let t = 0; t < n; t++) {
    aRe[t] = a[t];
    const bv = b[t];
    bRe[t] = bv;
    bRe[t + n] = bv;
  }
  fftInPlace(aRe, aIm, false);
  fftInPlace(bRe, bIm, false);
  const accRe = new Float64Array(m);
  const accIm = new Float64Array(m);
  for (let i = 0; i < m; i++) {
    // conj(a) * b
    accRe[i] = aRe[i] * bRe[i] + aIm[i] * bIm[i];
    accIm[i] = aRe[i] * bIm[i] - aIm[i] * bRe[i];
  }
  fftInPlace(accRe, accIm, true);
  const result = out || new Float64Array(n);
  for (let k = 0; k < n; k++) result[k] = accRe[k];
  return result;
}

function reflect101(index, size) {
  if (size <= 1) return 0;
  let i = index;
  while (i < 0 || i >= size) {
    if (i < 0) i = -i;
    if (i >= size) i = 2 * size - 2 - i;
  }
  return i;
}

function bilinearSingle(src, width, height, x, y) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const xa = reflect101(x0, width);
  const xb = reflect101(x0 + 1, width);
  const ya = reflect101(y0, height);
  const yb = reflect101(y0 + 1, height);
  const top = src[ya * width + xa] * (1 - fx) + src[ya * width + xb] * fx;
  const bot = src[yb * width + xa] * (1 - fx) + src[yb * width + xb] * fx;
  return top * (1 - fy) + bot * fy;
}

function bilinearChannel(rgba, width, height, x, y, channel) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const xa = reflect101(x0, width);
  const xb = reflect101(x0 + 1, width);
  const ya = reflect101(y0, height);
  const yb = reflect101(y0 + 1, height);
  const i00 = (ya * width + xa) * 4 + channel;
  const i10 = (ya * width + xb) * 4 + channel;
  const i01 = (yb * width + xa) * 4 + channel;
  const i11 = (yb * width + xb) * 4 + channel;
  const top = rgba[i00] * (1 - fx) + rgba[i10] * fx;
  const bot = rgba[i01] * (1 - fx) + rgba[i11] * fx;
  return (top * (1 - fy) + bot * fy) / 255;
}

function polarSingle(src, width, height, cx, cy, radii) {
  const n = OOCL_SAMPLES;
  const out = new Float64Array(radii.length * n);
  for (let ri = 0; ri < radii.length; ri++) {
    const r = radii[ri];
    const base = ri * n;
    for (let t = 0; t < n; t++) {
      const x = cx + r * COS_T[t];
      const y = cy + r * SIN_T[t];
      out[base + t] = bilinearSingle(src, width, height, x, y);
    }
  }
  return out;
}

function polarChannels(rgba, width, height, cx, cy, radius) {
  const n = OOCL_SAMPLES;
  const channels = [new Float64Array(n), new Float64Array(n), new Float64Array(n)];
  for (let t = 0; t < n; t++) {
    const x = cx + radius * COS_T[t];
    const y = cy + radius * SIN_T[t];
    for (let c = 0; c < 3; c++) {
      channels[c][t] = bilinearChannel(rgba, width, height, x, y, c);
    }
  }
  return channels;
}

function round(value, digits) {
  const factor = Math.pow(10, digits);
  return Math.round(value * factor) / factor;
}

function normalizeTemplate(template, count) {
  if (!template || template.length < count) throw new Error("Template mask is missing or too small.");
  let max = 0;
  for (let i = 0; i < count; i++) {
    if (template[i] > max) max = template[i];
  }
  const out = new Float32Array(count);
  if (max > 1) {
    for (let i = 0; i < count; i++) out[i] = template[i] / 255;
  } else {
    for (let i = 0; i < count; i++) out[i] = template[i];
  }
  return out;
}

function buildMasks(rgba, template, width, height) {
  const count = width * height;
  const observed = new Float32Array(count);
  for (let p = 0, i = 0; p < count; p++, i += 4) {
    const r = rgba[i];
    const g = rgba[i + 1];
    const b = rgba[i + 2];
    observed[p] = r > 125 && r > g * 1.5 && r > b * 1.25 ? 1 : 0;
  }
  const tpl = normalizeTemplate(template, count);
  return { observed, template: tpl, observedSum: sum(observed), templateSum: sum(tpl) };
}

function sum(arr) {
  let total = 0;
  for (let i = 0; i < arr.length; i++) total += arr[i];
  return total;
}

function scoreCircle(rgba, width, height, masks, circle) {
  const cx = circle[0];
  const cy = circle[1];
  const radius = circle[2];
  if (![cx, cy, radius].every(Number.isFinite) || radius <= 5) return null;

  const radii = [];
  for (let r = 2; r < radius - 2; r += 2) radii.push(r);
  if (!radii.length) return null;

  const n = OOCL_SAMPLES;
  const rows = radii.length;
  const observedPolar = polarSingle(masks.observed, width, height, cx, cy, radii);
  const expectedPolar = polarSingle(masks.template, width, height, cx, cy, radii);

  // Weighted polar correlation, accumulated in frequency space across radii.
  const m = FFT_N;
  const accRe = new Float64Array(m);
  const accIm = new Float64Array(m);
  const eRe = new Float64Array(m);
  const eIm = new Float64Array(m);
  const oRe = new Float64Array(m);
  const oIm = new Float64Array(m);
  let localTotal = 0;

  for (let ri = 0; ri < rows; ri++) {
    const weight = radii[ri] / radius;
    const base = ri * n;
    eRe.fill(0);
    eIm.fill(0);
    oRe.fill(0);
    oIm.fill(0);
    for (let t = 0; t < n; t++) {
      const ev = expectedPolar[base + t] * weight;
      const ov = observedPolar[base + t];
      localTotal += (expectedPolar[base + t] + ov) * weight;
      eRe[t] = ev;
      oRe[t] = ov;
      oRe[t + n] = ov;
    }
    fftInPlace(eRe, eIm, false);
    fftInPlace(oRe, oIm, false);
    for (let i = 0; i < m; i++) {
      const er = eRe[i];
      const ei = eIm[i];
      const or = oRe[i];
      const oi = oIm[i];
      accRe[i] += er * or + ei * oi;
      accIm[i] += er * oi - ei * or;
    }
  }
  if (localTotal < 50) return null;

  fftInPlace(accRe, accIm, true);
  const logoCorr = new Float64Array(n);
  for (let k = 0; k < n; k++) logoCorr[k] = accRe[k];

  // Template/observed pixels outside the candidate disk also participate in
  // the match, matching the Python engine's objective.
  const outsideLimitSq = (radius - 2) * (radius - 2);
  let outsideIntersection = 0;
  for (let y = 0; y < height; y++) {
    const dy = y - cy;
    for (let x = 0; x < width; x++) {
      const dx = x - cx;
      if (dx * dx + dy * dy > outsideLimitSq) {
        const idx = y * width + x;
        outsideIntersection += masks.template[idx] * masks.observed[idx];
      }
    }
  }

  const pixelArea = radius * 2 * (TWO_PI / n);
  const total = Math.max(masks.templateSum + masks.observedSum, 1);
  const logo = new Float64Array(n);
  for (let k = 0; k < n; k++) {
    logo[k] = (2 * (logoCorr[k] * pixelArea + outsideIntersection)) / total;
  }

  // Colour continuity across the circle seam.
  const inside = polarChannels(rgba, width, height, cx, cy, radius - 3);
  const outside = polarChannels(rgba, width, height, cx, cy, radius + 3);
  const seam = new Float64Array(n);
  for (let c = 0; c < 3; c++) {
    const a = outside[c];
    const b = inside[c];
    let sumA2 = 0;
    let sumB2 = 0;
    for (let t = 0; t < n; t++) {
      sumA2 += a[t] * a[t];
      sumB2 += b[t] * b[t];
    }
    const corr = circularCorrelation(a, b);
    for (let k = 0; k < n; k++) {
      seam[k] += (sumA2 + sumB2 - 2 * corr[k]) / n;
    }
  }

  const combined = new Float64Array(n);
  let best = 0;
  for (let k = 0; k < n; k++) {
    combined[k] = logo[k] - 0.12 * seam[k];
    if (combined[k] > combined[best]) best = k;
  }

  let alternative = -Infinity;
  for (let k = 0; k < n; k++) {
    const diff = Math.abs(k - best);
    const distance = Math.min(diff % n, n - (diff % n));
    if (distance >= 20 && combined[k] > alternative) alternative = combined[k];
  }
  if (alternative === -Infinity) alternative = combined[best];

  return {
    combined,
    best,
    overlap: logo[best],
    margin: combined[best] - alternative,
    seamError: seam[best],
  };
}

function fallbackCircles(width, height) {
  const candidates = [];
  for (const fraction of [0.4, 0.375, 0.425]) {
    const r = height * fraction;
    const step = Math.max(8, height * 0.1);
    for (let x = r; x <= width - r + 0.001; x += step) {
      candidates.push([x, height / 2, r]);
    }
  }
  return candidates;
}

function resultFromScores(scores, circle) {
  const correction = scores.best * 360 / OOCL_SAMPLES;
  const overlap = scores.overlap;
  const margin = scores.margin;
  const reliable = overlap >= 0.65 && margin >= 0.015;
  return {
    correction_degrees_ccw: round(correction, 3),
    circle: [round(circle[0], 3), round(circle[1], 3), round(circle[2], 3)],
    roi: null,
    logo_overlap: round(overlap, 4),
    alternative_margin: round(margin, 4),
    seam_error: round(scores.seamError, 4),
    status: reliable ? "estimated" : "needs_review",
    verified: false,
  };
}

/**
 * Solve an OOCL circular puzzle panel from raw RGBA pixels.
 *
 * @param {object} input
 * @param {Uint8ClampedArray|Uint8Array} input.rgba Panel RGBA pixels (width*height*4).
 * @param {number} input.width
 * @param {number} input.height
 * @param {Float32Array|Uint8Array|Uint8ClampedArray} input.template
 *        Grayscale logo mask already resized to width x height (0..1 or 0..255).
 * @param {[number, number, number]} [input.circle] Circle [cx, cy, radius] in panel pixels.
 *        In the browser this comes from the puzzle's transparent overlay canvas.
 * @returns {object} Estimate with correction_degrees_ccw, circle, logo_overlap,
 *          alternative_margin, seam_error, status ("estimated" | "needs_review").
 */
export function solveOoclPanel({ rgba, width, height, template, circle }) {
  if (!rgba || !width || !height || !template) throw new Error("OOCL panel input is incomplete.");
  if (rgba.length < width * height * 4) throw new Error("OOCL panel RGBA buffer is too small.");
  if (template.length < width * height) throw new Error("OOCL template mask is too small.");

  const masks = buildMasks(rgba, template, width, height);
  if (masks.observedSum < width * height * 0.005) {
    throw new Error("Too few OOCL logo pixels; this is not a supported puzzle.");
  }

  let bestCircle = null;
  let bestScores = null;

  if (circle) {
    if (circle.length !== 3 || !circle.every(Number.isFinite)) {
      throw new Error("Circle must contain three finite numbers.");
    }
    const scores = scoreCircle(rgba, width, height, masks, circle);
    if (!scores) throw new Error("No circle contains enough logo information.");
    return resultFromScores(scores, circle);
  }

  for (const candidate of fallbackCircles(width, height)) {
    const [cx, cy, r] = candidate;
    if (r <= 5 || cx - r < -5 || cy - r < -5 || cx + r > width + 5 || cy + r > height + 5) continue;
    const scores = scoreCircle(rgba, width, height, masks, candidate);
    if (!scores) continue;
    if (!bestScores || scores.combined[scores.best] > bestScores.combined[bestScores.best]) {
      bestCircle = candidate;
      bestScores = scores;
    }
  }
  if (!bestScores || !bestCircle) throw new Error("Cannot locate circular piece.");

  // Coarse local refinement around the best fallback estimate.
  const [bx, by, br] = bestCircle;
  for (const dx of [-2, 0, 2]) {
    for (const dy of [-2, 0, 2]) {
      for (const dr of [-2, 0, 2]) {
        if (dx === 0 && dy === 0 && dr === 0) continue;
        const c = [bx + dx, by + dy, br + dr];
        const scores = scoreCircle(rgba, width, height, masks, c);
        if (scores && scores.combined[scores.best] > bestScores.combined[bestScores.best]) {
          bestCircle = c;
          bestScores = scores;
        }
      }
    }
  }
  return resultFromScores(bestScores, bestCircle);
}

/**
 * Recording-derived OOCL slider profile: dragging right rotates clockwise at
 * 360 degrees per image CSS width. Angles are counterclockwise correction.
 */
export function ooclDragDistance(correctionDegreesCcw, imageWidthCss, handleWidthCss = 50) {
  if (![correctionDegreesCcw, imageWidthCss, handleWidthCss].every(Number.isFinite)) {
    throw new Error("Dimensions must be finite.");
  }
  if (handleWidthCss <= 0 || imageWidthCss <= handleWidthCss) {
    throw new Error("Image width must exceed positive handle width.");
  }
  const normalized = (((-correctionDegreesCcw) % 360) + 360) % 360;
  const distance = normalized * imageWidthCss / 360;
  if (distance > imageWidthCss - handleWidthCss) {
    throw new Error("Estimated target exceeds available slider travel.");
  }
  return distance;
}

/**
 * Pointer offsets for a human-like OOCL slider drag (ported from
 * ciffitrack/tracker-adapter/oocl-drag-path.ts).
 */
export function buildOoclDragPath(distance, limit, random = Math.random) {
  if (!Number.isFinite(distance) || !Number.isFinite(limit) || limit <= 0 || distance < 0 || distance > limit) {
    throw new Error("Invalid OOCL drag geometry.");
  }
  const clamp = (value) => Math.max(0, Math.min(limit, value));
  const duration = 950 + random() * 650;
  const count = 48 + Math.floor(random() * 16);
  const bend = (random() < 0.5 ? -1 : 1) * (0.6 + random() * 1.6);
  const phase = random() * Math.PI * 2;
  const target = clamp(distance + (random() - 0.5) * 0.6);
  const overshoot = clamp(target + 0.35 + random() * 0.5);
  const points = [];
  for (let index = 1; index <= count; index++) {
    const t = index / count;
    const envelope = Math.sin(Math.PI * t);
    const progress = t * t * (3 - 2 * t);
    points.push({
      x: clamp(overshoot * progress + 0.12 * Math.sin(t * 8 * Math.PI + phase) * envelope),
      y: bend * envelope + (random() - 0.5) * 0.25 * envelope,
      delayMs: Math.round((duration / count) * (0.7 + random() * 0.6)),
    });
  }
  points.push({ x: clamp(target + 0.12), y: bend * 0.04, delayMs: 45 + Math.floor(random() * 55) });
  points.push({ x: target, y: 0, delayMs: 65 + Math.floor(random() * 65) });
  return points;
}

export const __test = { circularCorrelation, reflect101 };
