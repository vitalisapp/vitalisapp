// Server-side image quality gate for Photo-to-Macro (the safety net — never trust the client).
//
// Measures the ORIGINAL upload (before the 1600px compression discards its resolution) with
// sharp: blur, lighting, exposure, contrast, resolution. Same metrics and thresholds as the
// live camera check in frontend/src/lib/imageQuality.js (tests/unit/image-quality.test.js keeps
// the two identical). Only SEVERE problems reject an image, so valid photos are never blocked
// for being merely imperfect; milder problems come back as advisory notes.
//
// Not measured here, and never faked: whether the picture is food (the AI vision step decides
// that and returns NO_FOOD_DETECTED), obstruction, camera angle, physical distance.
const sharp = require('sharp');

const ANALYSIS_LONG_SIDE = 320;
const THRESHOLDS = Object.freeze({
  blur: { severe: 10, warn: 80 },
  dark: { severeMean: 35, warnMean: 70 },
  bright: { severeShare: 0.6, warnShare: 0.22, severeMean: 242 },
  contrast: { severe: 8, warn: 20 },
  resolution: { severe: 200, warn: 480 },
});
const NEAR_BLACK = 25;
const NEAR_WHITE = 250;

const MESSAGES = Object.freeze({
  blurry: 'Hold your camera steady.',
  dark: 'Move to a brighter area.',
  bright: 'Reduce direct lighting.',
  invisible: 'Make sure your food is clearly visible.',
  lowRes: 'Capture a clearer image.',
});

/** Mean / contrast / near-black & near-white share / Laplacian-variance sharpness of a gray image. */
function measureGray(g, width, height) {
  const n = width * height;
  if (!n || g.length < n) return { mean: 0, std: 0, darkShare: 1, brightShare: 0, sharpness: 0 };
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
  let lSum = 0;
  let lSq = 0;
  let count = 0;
  for (let y = 1; y < height - 1; y++) {
    const row = y * width;
    for (let x = 1; x < width - 1; x++) {
      const i = row + x;
      const lap = g[i - 1] + g[i + 1] + g[i - width] + g[i + width] - 4 * g[i];
      lSum += lap;
      lSq += lap * lap;
      count++;
    }
  }
  const lMean = count ? lSum / count : 0;
  return {
    mean,
    std: Math.sqrt(varSum / n),
    darkShare: dark / n,
    brightShare: bright / n,
    sharpness: count ? lSq / count - lMean * lMean : 0,
  };
}

/** Verdict for measurements + source size. Mirrors the frontend assessQuality (framing hints off). */
function assessQuality(m, { width, height } = {}) {
  const T = THRESHOLDS;
  const issues = [];
  const add = (code, severity, message) => issues.push({ code, severity, message });

  if (m.mean < T.dark.severeMean) add('dark', 'severe', MESSAGES.dark);
  else if (m.mean < T.dark.warnMean) add('dark', 'warn', MESSAGES.dark);
  if (m.brightShare > T.bright.severeShare || m.mean > T.bright.severeMean) add('bright', 'severe', MESSAGES.bright);
  else if (m.brightShare > T.bright.warnShare) add('bright', 'warn', MESSAGES.bright);

  if (!issues.some((i) => i.severity === 'severe')) {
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

  const severe = issues.find((i) => i.severity === 'severe');
  const first = severe || issues[0];
  return {
    state: severe ? 'unsuitable' : issues.length ? 'improve' : 'ready',
    issues,
    message: first ? first.message : 'Ready to capture.',
  };
}

/**
 * Decode + measure one image (file path or Buffer). Throws if sharp cannot read it, so callers
 * keep their existing "could not be read" handling for corrupted files.
 * @returns {Promise<{ state: string, issues: Array, message: string, width: number, height: number }>}
 */
async function assessImage(source) {
  const meta = await sharp(source).metadata();
  const swap = Number(meta.orientation) >= 5; // EXIF-rotated: width/height are swapped on display
  const width = (swap ? meta.height : meta.width) || 0;
  const height = (swap ? meta.width : meta.height) || 0;
  if (!width || !height) throw new Error('Image has no readable dimensions');
  const { data, info } = await sharp(source)
    .rotate()
    .resize({ width: ANALYSIS_LONG_SIDE, height: ANALYSIS_LONG_SIDE, fit: 'inside', withoutEnlargement: true })
    .flatten({ background: '#ffffff' }) // transparent PNG/WebP → white, not black
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const verdict = assessQuality(measureGray(data, info.width, info.height), { width, height });
  return { ...verdict, width, height };
}

/** Compact, client-safe summary (no metrics or internals). */
function summarize(assessment) {
  return {
    state: assessment.state,
    issues: assessment.issues.map(({ code, severity, message }) => ({ code, severity, message })),
  };
}

module.exports = { ANALYSIS_LONG_SIDE, THRESHOLDS, MESSAGES, measureGray, assessQuality, assessImage, summarize };
