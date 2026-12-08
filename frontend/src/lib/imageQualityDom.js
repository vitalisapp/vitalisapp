// Browser glue for imageQuality.js: draws a source onto a small canvas and measures it.
// Kept separate so the metric core stays DOM-free and unit-testable.
import { ANALYSIS_LONG_SIDE, rgbaToGray, measureGray, assessQuality } from './imageQuality.js';

let scratch = null;
function scratchCanvas(w, h) {
  if (!scratch) scratch = document.createElement('canvas');
  scratch.width = w;
  scratch.height = h;
  return scratch;
}

/**
 * Measure a drawable (video / canvas / image) on a ≤320px copy.
 * @param {CanvasImageSource} source
 * @param {number} srcW source width in px
 * @param {number} srcH source height in px
 * @param {{ sx:number, sy:number, sw:number, sh:number }} [crop] measure only this region of the
 *   source (e.g. the selected camera framing); srcW/srcH are then ignored for sizing
 * @returns {ReturnType<typeof measureGray> | null} null when the source cannot be read
 */
export function measureSource(source, srcW, srcH, crop = null) {
  if (crop) { srcW = crop.sw; srcH = crop.sh; }
  if (!srcW || !srcH) return null;
  const k = Math.min(1, ANALYSIS_LONG_SIDE / Math.max(srcW, srcH));
  const w = Math.max(8, Math.round(srcW * k));
  const h = Math.max(8, Math.round(srcH * k));
  try {
    const canvas = scratchCanvas(w, h);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#fff'; // transparent images → white, like the server
    ctx.fillRect(0, 0, w, h);
    if (crop) ctx.drawImage(source, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, w, h);
    else ctx.drawImage(source, 0, 0, w, h);
    const { data } = ctx.getImageData(0, 0, w, h);
    return measureGray(rgbaToGray(data, w, h), w, h);
  } catch {
    return null;
  }
}

/**
 * Validate a gallery file before upload. Never throws: if the browser cannot decode the file
 * (e.g. HEIC in Chrome) it returns null and the server — which can decode it — decides.
 * @returns {Promise<ReturnType<typeof assessQuality> | null>}
 */
export async function assessFile(file, { mode = 'single' } = {}) {
  if (!file || typeof createImageBitmap !== 'function') return null;
  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const m = measureSource(bitmap, bitmap.width, bitmap.height);
    return m ? assessQuality(m, { width: bitmap.width, height: bitmap.height, mode }) : null;
  } catch {
    return null;
  } finally {
    bitmap?.close?.();
  }
}
