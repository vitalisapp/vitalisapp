import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.jsx';
import { apiFetch } from '../../lib/apiClient.js';
import { fetchSettingsShared } from '../../lib/settingsFetch.js';
import { safeGet, safeSet } from '../../lib/storage.js';
import { ADMIN_PLACES, DEFAULT_PREFERENCES, SEASONAL_TIMEZONE, seasonalCacheKey } from '../../lib/seasonal/registry.js';
import {
  isPerformanceRoute, msUntilNextMidnight, normalizePreferences, resolveDynamic, resolveEffective,
} from '../../lib/seasonal/resolver.js';
import { SeasonalAppearanceContext } from './seasonalContext.js';
import { userMessage } from '../../lib/errorMessages.js';

const RESYNC_AFTER_MS = 5 * 60 * 1000; // re-read the account's preferences when the app regains focus after this long

function readCache(userId) {
  if (!userId) return { ...DEFAULT_PREFERENCES };
  try {
    const raw = safeGet(seasonalCacheKey(userId), null);
    return raw ? normalizePreferences(JSON.parse(raw)) : { ...DEFAULT_PREFERENCES };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

function writeCache(userId, prefs) {
  if (userId) safeSet(seasonalCacheKey(userId), JSON.stringify(prefs));
}

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => typeof window !== 'undefined' && window.matchMedia?.(query).matches);
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia(query);
    const on = () => setMatches(mq.matches);
    on();
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, [query]);
  return Boolean(matches);
}

/**
 * The single source of seasonal appearance state. Preferences live on the account (server is
 * authoritative); localStorage is only a per-account cache for the first paint and offline use.
 * The ACTIVE experience is derived (preferences + Manila calendar) and never persisted.
 * Mount once, inside Router + AuthProvider.
 */
export function SeasonalAppearanceProvider({ children = undefined }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const scope = user?.role === 'admin' ? 'admin' : 'user';
  const { pathname } = useLocation();

  // Per-account state. When the account changes (login / logout / switch) the previous account's
  // preferences are dropped during render, so they can never flash for or leak to the next account.
  const [store, setStore] = useState(() => ({ userId, prefs: readCache(userId) }));
  let current = store;
  if (store.userId !== userId) {
    current = { userId, prefs: readCache(userId) };
    setStore(current);
  }
  const prefs = current.prefs;

  const [now, setNow] = useState(() => new Date());
  const [hidden, setHidden] = useState(() => typeof document !== 'undefined' && document.hidden);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const userIdRef = useRef(userId);
  userIdRef.current = userId;
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;
  const syncedRef = useRef(prefs); // last server-confirmed preferences, for honest rollback
  const syncedAtRef = useRef(0);
  const seqRef = useRef(0);

  const applyServer = useCallback((forUser, settings) => {
    if (userIdRef.current !== forUser) return; // account changed meanwhile: ignore
    const next = normalizePreferences(settings);
    syncedRef.current = next;
    syncedAtRef.current = Date.now();
    writeCache(forUser, next);
    setStore({ userId: forUser, prefs: next });
  }, []);

  // Pull the account's preferences (login, reconnect, return after a while). Failure keeps the cache.
  const sync = useCallback(async () => {
    const forUser = userIdRef.current;
    if (!forUser) return;
    try {
      const data = await fetchSettingsShared();
      if (data?.settings) applyServer(forUser, data.settings);
    } catch { /* offline or session issue: the cached preferences stay in effect */ }
  }, [applyServer]);

  useEffect(() => {
    syncedRef.current = readCache(userId);
    syncedAtRef.current = 0;
    setSaveError('');
    if (userId) sync();
  }, [userId, sync]);

  useEffect(() => {
    const onVisible = () => {
      setHidden(document.hidden);
      if (document.hidden) return;
      setNow(new Date()); // re-evaluate the season after inactivity
      if (Date.now() - syncedAtRef.current > RESYNC_AFTER_MS) sync();
    };
    const onOnline = () => { setNow(new Date()); sync(); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', onOnline);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', onOnline);
    };
  }, [sync]);

  // The calendar can roll over while the app stays open: re-evaluate at the next Manila midnight.
  useEffect(() => {
    let timer;
    const arm = () => {
      timer = setTimeout(() => { setNow(new Date()); arm(); }, Math.min(msUntilNextMidnight(new Date()), 2 ** 31 - 1));
    };
    arm();
    return () => clearTimeout(timer);
  }, []);

  const update = useCallback(async (patch) => {
    const forUser = userIdRef.current;
    if (!forUser) return { ok: false };
    const cur = prefsRef.current;
    const next = normalizePreferences({ ...cur, ...patch });
    if (next.mode === 'manual' && !next.manualId) return { ok: false, error: 'Choose a seasonal appearance first.' };

    const body = {};
    if (patch.mode !== undefined) body.seasonal_appearance_mode = next.mode;
    if (patch.manualId !== undefined && next.manualId) body.seasonal_appearance_id = next.manualId;
    if (patch.animations !== undefined) body.seasonal_animations_enabled = next.animations;
    if (next.mode === 'manual' && !cur.manualId && next.manualId) body.seasonal_appearance_id = next.manualId;
    if (!Object.keys(body).length) return { ok: true };

    const seq = ++seqRef.current;
    setStore({ userId: forUser, prefs: next }); // immediate
    writeCache(forUser, next);
    setSaving(true);
    setSaveError('');
    try {
      const data = await apiFetch('/api/settings', { method: 'PUT', body: JSON.stringify(body), skipAuthRedirect: true });
      if (seq === seqRef.current && data?.settings) applyServer(forUser, data.settings);
      return { ok: true };
    } catch (err) {
      if (seq === seqRef.current && userIdRef.current === forUser) {
        // Only the latest attempt may roll back, and only to what the server last confirmed.
        const back = syncedRef.current;
        setStore({ userId: forUser, prefs: back });
        writeCache(forUser, back);
        setSaveError(err?.status === 0 || err?.code === 'TIMEOUT'
          ? 'You appear to be offline. Your change was not saved.'
          : (userMessage(err, 'Could not save your seasonal appearance.')));
      }
      return { ok: false, error: userMessage(err) };
    } finally {
      if (seq === seqRef.current) setSaving(false);
    }
  }, [applyServer]);

  const perfRoute = isPerformanceRoute(pathname);
  const effective = useMemo(() => resolveEffective(prefs, now), [prefs, now]);
  const dynamicEvent = useMemo(() => resolveDynamic(now), [now]);
  const activeEvent = effective.event;

  const placeAllowed = useCallback((place) => {
    if (!activeEvent || !activeEvent.places.includes(place)) return false;
    if (scope === 'admin' && !ADMIN_PLACES.includes(place)) return false;
    if (place === 'banner' && perfRoute) return false;
    return true;
  }, [activeEvent, scope, perfRoute]);

  const motionAllowed = Boolean(prefs.animations) && !reducedMotion && !perfRoute && !hidden && scope === 'user';

  const value = useMemo(() => ({
    prefs, activeEvent, dynamicEvent, source: effective.source, scope, perfRoute, motionAllowed,
    timezone: SEASONAL_TIMEZONE, saving, saveError, placeAllowed, update, retrySync: sync, now,
  }), [prefs, activeEvent, dynamicEvent, effective.source, scope, perfRoute, motionAllowed, saving, saveError, placeAllowed, update, sync, now]);

  return <SeasonalAppearanceContext.Provider value={value}>{children}</SeasonalAppearanceContext.Provider>;
}

export default SeasonalAppearanceProvider;
