// Pure orientation helpers (no React / DOM) so they can be unit-tested.

export const ORIENTATION_KEY = 'vitalis_orientation';
export const ORIENTATION_PREFS = ['auto', 'portrait', 'landscape'];

/** Anything unexpected (old/corrupt storage) falls back to 'auto'. */
export function normalizeOrientationPref(value) {
  return ORIENTATION_PREFS.includes(value) ? value : 'auto';
}

/**
 * Device-class check that does NOT change when the phone rotates.
 * Camera constraints key off this so rotating never renegotiates the stream.
 */
export function isCompactDevice(width, height) {
  return Math.min(width, height) < 768;
}

/**
 * Message shown when the user asked for an orientation that the device is not
 * in and the browser could not lock it for us. Never exposes API errors.
 */
export function rotateHint(pref, viewportLandscape, locked) {
  if (pref === 'auto' || locked) return '';
  if (pref === 'landscape' && !viewportLandscape) return 'Rotate your device to landscape for a wider view';
  if (pref === 'portrait' && viewportLandscape) return 'Rotate your device to portrait';
  return '';
}
