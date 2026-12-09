import { useCallback, useEffect, useState } from 'react';
import { safeGet, safeSet } from '../../../../lib/storage.js';
import { ORIENTATION_KEY, normalizeOrientationPref } from './orientation.js';

const query = () => (typeof window !== 'undefined' && window.matchMedia
  ? window.matchMedia('(orientation: landscape)')
  : null);

/** Live viewport orientation (true = landscape). One listener, cleaned up. */
export function useViewportLandscape() {
  const [landscape, setLandscape] = useState(() => {
    const mq = query();
    if (mq) return mq.matches;
    return typeof window !== 'undefined' ? window.innerWidth > window.innerHeight : true;
  });
  useEffect(() => {
    const mq = query();
    if (!mq) return undefined;
    const update = () => setLandscape(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);
  return landscape;
}

/** Persisted Auto / Portrait / Landscape preference. */
export function useOrientationPref() {
  const [pref, setPref] = useState(() => normalizeOrientationPref(safeGet(ORIENTATION_KEY, 'auto')));
  const update = useCallback((next) => {
    const value = normalizeOrientationPref(next);
    setPref(value);
    safeSet(ORIENTATION_KEY, value);
  }, []);
  return [pref, update];
}

/**
 * Best-effort Screen Orientation lock while `active` (fullscreen). Returns
 * whether a lock is really in force. Unsupported / rejected locks (iOS Safari,
 * desktop, CSS fullscreen) resolve to false silently; callers show a hint.
 */
export function useOrientationLock(pref, active) {
  const [locked, setLocked] = useState(false);
  useEffect(() => {
    const so = typeof screen !== 'undefined' ? screen.orientation : null;
    if (!active || pref === 'auto' || !so?.lock) return undefined;
    let cancelled = false;
    Promise.resolve()
      .then(() => so.lock(pref))
      .then(() => { if (!cancelled) setLocked(true); })
      .catch(() => { if (!cancelled) setLocked(false); });
    return () => {
      cancelled = true;
      try { so.unlock?.(); } catch { /* unsupported — nothing to release */ }
    };
  }, [pref, active]);
  // Derived: a stale `true` can never outlive fullscreen / an Auto preference.
  return locked && active && pref !== 'auto';
}
