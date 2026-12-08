// Camera framing math for Photo-to-Macro. Pure functions (no DOM, no React) so the preview box,
// the capture crop and the quality-check region are all derived from ONE ratio and unit-testable.
//
// Preview: the <video> keeps object-fit:cover inside a box whose aspect equals the chosen ratio,
// so what the user sees is the centred max-area crop of the camera frame at that ratio.
// Capture/validation: cropRect() computes that exact same region in video pixels.

/**
 * Selectable framings. `w`/`h` are the aspect ratio (width:height). `fill` = Fullscreen: no fixed
 * ratio, the preview takes all available space and its ratio is whatever that space is
 * (see resolveRatio). Not the browser Fullscreen API.
 */
export const ASPECT_RATIOS = Object.freeze([
  { id: 'full', w: 0, h: 0, fill: true, short: 'Full', label: 'Fullscreen', hint: 'Fill the whole screen' },
  { id: '9:16', w: 9, h: 16, label: 'Portrait', hint: 'Vertical food photos' },
  { id: '4:3', w: 4, h: 3, label: 'Standard', hint: 'Everyday meals' },
  { id: '16:9', w: 16, h: 9, label: 'Landscape', hint: 'Wide meals, several dishes' },
  { id: '1:1', w: 1, h: 1, label: 'Square', hint: 'Compact photos' },
]);

/** The fixed-ratio entries only. */
export const FIXED_RATIOS = Object.freeze(ASPECT_RATIOS.filter((r) => !r.fill));

export const DEFAULT_RATIO_ID = 'full';

/** Look up a ratio by id; unknown ids fall back to the default. */
export function getRatio(id) {
  return ASPECT_RATIOS.find((r) => r.id === id) || ASPECT_RATIOS.find((r) => r.id === DEFAULT_RATIO_ID);
}

/**
 * Largest box of aspect `w:h` that fits inside availW × availH (rounded down to whole px).
 * Returns zeros for unusable input so callers can hide the box until the container is measured.
 */
export function fitBox(availW, availH, ratio) {
  const aw = Number(availW);
  const ah = Number(availH);
  if (!(aw > 0) || !(ah > 0)) return { width: 0, height: 0 };
  if (ratio?.fill) return { width: Math.floor(aw), height: Math.floor(ah) };
  if (!ratio?.w || !ratio?.h) return { width: 0, height: 0 };
  const target = ratio.w / ratio.h;
  let width = aw;
  let height = aw / target;
  if (height > ah) { height = ah; width = ah * target; }
  return { width: Math.floor(width), height: Math.floor(height) };
}

/**
 * Centred crop of a srcW × srcH frame to the ratio, using as many source pixels as possible
 * (no stretching, no padding). This is exactly what object-fit:cover shows in a box of that ratio.
 * @returns {{ sx:number, sy:number, sw:number, sh:number }}
 */
export function cropRect(srcW, srcH, ratio) {
  const W = Math.round(Number(srcW));
  const H = Math.round(Number(srcH));
  if (!(W > 0) || !(H > 0) || !ratio?.w || !ratio?.h) return { sx: 0, sy: 0, sw: Math.max(W, 0) || 0, sh: Math.max(H, 0) || 0 };
  const target = ratio.w / ratio.h;
  let sw = W;
  let sh = Math.round(W / target);
  if (sh > H) { sh = H; sw = Math.round(H * target); }
  return { sx: Math.floor((W - sw) / 2), sy: Math.floor((H - sh) / 2), sw, sh };
}

/**
 * Output canvas size for a crop: keeps the crop's proportions, long side capped at `maxLongSide`
 * (never upscaled).
 */
export function outputSize(sw, sh, maxLongSide) {
  const long = Math.max(sw, sh);
  const k = long > maxLongSide ? maxLongSide / long : 1;
  return { width: Math.max(1, Math.round(sw * k)), height: Math.max(1, Math.round(sh * k)) };
}

/**
 * The concrete width:height a framing produces in a preview box. Fixed ratios are themselves;
 * Fullscreen is the box's own proportions, so the capture crop equals what the box shows.
 * null until the box has been measured.
 * @returns {{ id:string, w:number, h:number }|null}
 */
export function resolveRatio(entry, box) {
  if (!entry) return null;
  if (!entry.fill) return entry;
  return box?.width > 0 && box?.height > 0 ? { id: entry.id, w: box.width, h: box.height } : null;
}
