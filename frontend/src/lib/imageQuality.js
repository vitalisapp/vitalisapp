// Image quality measurement for Photo-to-Macro. Pure functions (no DOM, no React) so the
// same logic runs in the live camera preview, on gallery uploads, and in unit tests.
// backend/src/utils/imageQuality.js implements the SAME metrics and thresholds as the
// server-side safety net (a parity test keeps them identical).
//
// Everything here is MEASURED from pixels. Nothing is guessed or randomized, and nothing
// claims to detect food or physical distance:
//   blur       variance of the Laplacian on a fixed 320px-long-side grayscale copy
//   light      mean luminance, share of near-black pixels
//   exposure   share of near-white pixels, mean luminance
//   visibility contrast (luminance std-dev) = is there anything to see at all
//   resolution short side of the source image in pixels
//   framing    texture-coverage grid (apparent size of whatever fills the frame) — advisory only
// What a measurement cannot tell (is it food? obstructed? bad angle?) is left to the AI
// after capture, never faked here.

/** Long side, in px, of the grayscale copy every metric is computed on. */
export const ANALYSIS_LONG_SIDE = 320;

export const THRESHOLDS = Object.freeze({
  blur: { severe: 10, warn: 80 },            // Laplacian variance at ANALYSIS_LONG_SIDE
  dark: { severeMean: 35, warnMean: 70 },    // mean luminance 0..255
  bright: { severeShare: 0.6, warnShare: 0.22, severeMean: 242 }, // near-white pixel share
  contrast: { severe: 8, warn: 20 },         // luminance std-dev
  resolution: { severe: 200, warn: 480 },    // short side, px
  framing: { smallCoverage: 0.08, emptyCoverage: 0.01, croppedCoverage: 0.9, wideMinCoverage: 0.04 },
});

const NEAR_BLACK = 25;
const NEAR_WHITE = 250;
const EDGE_STRENGTH = 24; // |dx|+|dy| above this counts as texture
const GRID_COLS = 8;
const GRID_ROWS = 6;
const CELL_ACTIVE_SHARE = 0.12;

/**
 * Convert RGBA (ImageData.data) to one luminance byte per pixel (Rec. 601).
 * @param {Uint8ClampedArray|Uint8Array} rgba
 * @returns {Uint8Array}
 */
export function rgbaToGray(rgba, width, height) {
  const n = width * height;
  const g = new Uint8Array(n);
  for (let i = 0, p = 0; i < n; i++, p += 4) {
    g[i] = (rgba[p] * 299 + rgba[p + 1] * 587 + rgba[p + 2] * 114) / 1000;
  }
  return g;
}

/**
 * Measure a grayscale image (one byte per pixel).
 * @param {Uint8Array|Uint8ClampedArray} g
 * @returns {{ mean:number, std:number, darkShare:number, brightShare:number, sharpness:number,
 *   coverage:number, edgeCoverage:boolean }}
 */
export function measureGray(g, width, height) {
  const n = width * height;
  if (!n || g.length < n) {
    return { mean: 0, std: 0, darkShare: 1, brightShare: 0, sharpness: 0, coverage: 0, edgeCoverage: false };
  }
  let sum = 0;
  let dark = 0;
  let bright = 0;
  for (let i = 0; i < n; i++) {
    const v = g[i];
    sum += v;
    if (v < NEAR_BLACK) dark++;
    if (v >= NEAR_WHITE) bright++;
  }
  const mean = sum / n;
  let varSum = 0;
  for (let i = 0; i < n; i++) { const d = g[i] - mean; varSum += d * d; }
  const std = Math.sqrt(varSum / n);

  // Laplacian variance (sharpness) + per-cell texture for the framing grid, in one pass.
  let lSum = 0;
  let lSq = 0;
  let count = 0;
  const cellHits = new Float32Array(GRID_COLS * GRID_ROWS);
  const cellTotal = new Float32Array(GRID_COLS * GRID_ROWS);
  for (let y = 1; y < height - 1; y++) {
    const row = y * width;
    const cy = Math.min(GRID_ROWS - 1, Math.floor((y / height) * GRID_ROWS));
    for (let x = 1; x < width - 1; x++) {
      const i = row + x;
      const lap = g[i - 1] + g[i + 1] + g[i - width] + g[i + width] - 4 * g[i];
      lSum += lap;
      lSq += lap * lap;
      count++;
      const grad = Math.abs(g[i + 1] - g[i - 1]) + Math.abs(g[i + width] - g[i - width]);
      const cell = cy * GRID_COLS + Math.min(GRID_COLS - 1, Math.floor((x / width) * GRID_COLS));
      cellTotal[cell]++;
      if (grad > EDGE_STRENGTH) cellHits[cell]++;
    }
  }
  const lMean = count ? lSum / count : 0;
  const sharpness = count ? lSq / count - lMean * lMean : 0;

  let active = 0;
  const activeCell = new Uint8Array(GRID_COLS * GRID_ROWS);
  for (let c = 0; c < activeCell.length; c++) {
    if (cellTotal[c] > 0 && cellHits[c] / cellTotal[c] > CELL_ACTIVE_SHARE) { activeCell[c] = 1; active++; }
  }
  const coverage = active / activeCell.length;
  // Texture touches every edge of the frame = the subject runs past the frame on all sides.
  let top = 0; let bottom = 0; let left = 0; let right = 0;
  for (let x = 0; x < GRID_COLS; x++) { top += activeCell[x]; bottom += activeCell[(GRID_ROWS - 1) * GRID_COLS + x]; }
  for (let y = 0; y < GRID_ROWS; y++) { left += activeCell[y * GRID_COLS]; right += activeCell[y * GRID_COLS + GRID_COLS - 1]; }
  const edgeCoverage = top >= GRID_COLS * 0.75 && bottom >= GRID_COLS * 0.75
    && left >= GRID_ROWS * 0.75 && right >= GRID_ROWS * 0.75;

  return {
    mean,
    std,
    darkShare: dark / n,
    brightShare: bright / n,
    sharpness,
    coverage,
    edgeCoverage,
  };
}

/** Plain-language feedback. Exactly the wording of the product spec. */
export const MESSAGES = Object.freeze({
  blurry: 'Hold your camera steady.',
  dark: 'Move to a brighter area.',
  bright: 'Reduce direct lighting.',
  small: 'Move closer for better detail.',
  cropped: 'Move slightly farther away.',
  invisible: 'Make sure your food is clearly visible.',
  lowRes: 'Capture a clearer image.',
  ready: 'Ready to capture.',
});

/**
 * Turn measurements into a verdict.
 *  state: 'ready' (green) | 'improve' (yellow, still usable) | 'unsuitable' (red, severe only)
 * @param {ReturnType<typeof measureGray>} m
 * @param {{ width?: number, height?: number, mode?: 'single'|'wide', framing?: boolean }} [source]
 *   width/height = the SOURCE image size (not the analysis copy); mode = capture mode;
 *   framing=false skips the apparent-size hints (the server only gates on severe problems)
 * @returns {{ state: 'ready'|'improve'|'unsuitable', issues: Array<{ code: string, severity: 'warn'|'severe', message: string }>, message: string }}
 */
export function assessQuality(m, { width, height, mode = 'single', framing = true } = {}) {
  const T = THRESHOLDS;
  const issues = [];
  const add = (code, severity, message) => issues.push({ code, severity, message });

  // Light first: a dark or washed-out frame makes the other metrics meaningless.
  if (m.mean < T.dark.severeMean) add('dark', 'severe', MESSAGES.dark);
  else if (m.mean < T.dark.warnMean) add('dark', 'warn', MESSAGES.dark);

  if (m.brightShare > T.bright.severeShare || m.mean > T.bright.severeMean) add('bright', 'severe', MESSAGES.bright);
  else if (m.brightShare > T.bright.warnShare) add('bright', 'warn', MESSAGES.bright);

  const lightSevere = issues.some((i) => i.severity === 'severe');
  if (!lightSevere) {
    if (m.std < T.contrast.severe) add('invisible', 'severe', MESSAGES.invisible);
    else if (m.std < T.contrast.warn) add('invisible', 'warn', MESSAGES.invisible);

    if (m.sharpness < T.blur.severe) add('blurry', 'severe', MESSAGES.blurry);
    else if (m.sharpness < T.blur.warn) add('blurry', 'warn', MESSAGES.blurry);
  }

  const short = Math.min(Number(width) || Infinity, Number(height) || Infinity);
  if (Number.isFinite(short)) {
    if (short < T.resolution.severe) add('lowRes', 'severe', MESSAGES.lowRes);
    else if (short < T.resolution.warn) add('lowRes', 'warn', MESSAGES.lowRes);
  }

  // Framing is apparent size only (not physical distance, not food detection) and never severe.
  if (framing && !lightSevere && !issues.some((i) => i.code === 'invisible')) {
    const F = T.framing;
    if (mode === 'wide') {
      if (m.coverage < F.wideMinCoverage) add('invisible', 'warn', MESSAGES.invisible);
    } else if (m.coverage < F.emptyCoverage) {
      add('invisible', 'warn', MESSAGES.invisible);
    } else if (m.coverage < F.smallCoverage) {
      add('small', 'warn', MESSAGES.small);
    } else if (m.coverage >= F.croppedCoverage && m.edgeCoverage) {
      add('cropped', 'warn', MESSAGES.cropped);
    }
  }

  const severe = issues.find((i) => i.severity === 'severe');
  const first = severe || issues[0];
  return {
    state: severe ? 'unsuitable' : issues.length ? 'improve' : 'ready',
    issues,
    message: first ? first.message : MESSAGES.ready,
  };
}

/**
 * Anti-flicker for live feedback. A new verdict must repeat before it is shown:
 * getting worse needs `escalate` consecutive frames, recovering needs `recover` (slower, so
 * a lucky sharp frame doesn't flash green). Same verdict in → same object out, so React
 * doesn't re-render for repeats.
 */
export function createQualityStabilizer({ escalate = 2, recover = 3 } = {}) {
  const rank = { ready: 0, improve: 1, unsuitable: 2 };
  let shown = null;
  let candidate = null;
  let streak = 0;

  const key = (a) => `${a.state}|${a.message}`;
  return {
    push(next) {
      if (!shown) { shown = next; candidate = null; streak = 0; return shown; }
      if (key(next) === key(shown)) { candidate = null; streak = 0; return shown; }
      if (candidate && key(next) === key(candidate)) streak++;
      else { candidate = next; streak = 1; }
      const need = rank[next.state] > rank[shown.state] ? escalate : recover;
      if (streak >= need) { shown = next; candidate = null; streak = 0; }
      return shown;
    },
    reset() { shown = null; candidate = null; streak = 0; },
  };
}

/** Exponential smoothing for noisy metrics (sharpness is smoothed in log space). */
export function smoothMetrics(prev, next, alpha = 0.5) {
  if (!prev) return next;
  const mix = (a, b) => a * (1 - alpha) + b * alpha;
  return {
    ...next,
    mean: mix(prev.mean, next.mean),
    std: mix(prev.std, next.std),
    darkShare: mix(prev.darkShare, next.darkShare),
    brightShare: mix(prev.brightShare, next.brightShare),
    sharpness: Math.exp(mix(Math.log(prev.sharpness + 1), Math.log(next.sharpness + 1))) - 1,
    coverage: mix(prev.coverage, next.coverage),
  };
}
