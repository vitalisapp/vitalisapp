// One source of truth for notifications, shared by the header modal, the Notifications page, the bell
// badge, the tab title and the PWA icon badge.
//
//   unread        authoritative count for the whole history. Comes from the server (history first page,
//                 mark-read / mark-all responses); never recounted from whatever happens to be loaded.
//   recent        header modal: Today + Yesterday only, max 10, no paging. Two views (all / unread).
//   recentUnread  unread inside that window; (unread - recentUnread) = OLDER unread, exactly.
//   history       Notifications page: complete history, 20 per page via cursor, filters run on the server.
//
// Live events (SSE) are applied in place and de-duplicated by id: they never trigger a list refetch.
// Everything async is guarded so a slow, stale response can never overwrite a newer one.
import { create } from 'zustand';
import {
  PAGE_SIZE, RECENT_LIMIT, inRecentWindow, matchesFilters, mergeById, normalizeNotification,
} from '../features/user/Notifications/notificationModel.js';

const RECENT_TTL_MS = 5 * 60 * 1000; // the live stream keeps it current; this only bounds a missed-event gap
const SEEN_CAP = 500;

const emptyList = () => ({ items: [], status: 'idle', error: null, fetchedAt: 0 });
const initial = () => ({
  userId: null,
  unread: null,          // null until the first authoritative answer
  recentUnread: 0,
  recent: { all: emptyList(), unread: emptyList() },
  dayTick: 0,            // bumped at local midnight so date groups re-evaluate
  history: { ...emptyList(), filters: { status: 'all', category: 'ALL' }, nextCursor: null, hasMore: false, loadingMore: false, stale: false },
});

const historyPath = (filters, cursor) => {
  const p = new URLSearchParams({ limit: String(PAGE_SIZE) });
  if (filters.status !== 'all') p.set('filter', filters.status);
  if (filters.category && filters.category !== 'ALL') p.set('category', filters.category);
  if (cursor) p.set('cursor', cursor);
  return `/api/notifications/history?${p}`;
};
const recentPath = (status) => `/api/notifications/history?scope=recent&limit=${RECENT_LIMIT}${status === 'unread' ? '&filter=unread' : ''}`;
const numberOr = (v, fallback) => (Number.isFinite(Number(v)) && v != null ? Math.max(0, Number(v)) : fallback);

/**
 * @param {{ get: (path: string) => Promise<any>, put: (path: string) => Promise<any> }} api
 *   transport; injected so the store is testable without a browser or server
 */
export function createNotificationStore(api) {
  const seen = new Set();               // ids already counted from the live stream (duplicate events)
  const inflightRecent = { all: null, unread: null };
  let historySeq = 0;                   // newest history request wins

  const remember = (id) => {
    seen.add(id);
    if (seen.size > SEEN_CAP) seen.delete(seen.values().next().value);
  };

  return create((set, get) => {
    // Apply an "is read" change to every loaded copy. Returns how many UNREAD rows it flipped
    // (so the count is only ever decremented for a row that really was unread: no double decrement).
    const applyRead = (ids /* Set<number> | 'all' */) => {
      const s = get();
      const hit = (n) => ids === 'all' || ids.has(n.id);
      // The same notification can sit in several lists: count each unread id once.
      const flippedIds = new Set();
      const flippedRecentIds = new Set();
      const now = new Date();
      const mark = (list) => list.map((n) => {
        if (!hit(n) || n.is_read) return n;
        flippedIds.add(n.id);
        if (inRecentWindow(n, now)) flippedRecentIds.add(n.id);
        return { ...n, is_read: true };
      });
      const historyRows = mark(s.history.items);
      const recentAll = mark(s.recent.all.items);
      for (const n of s.recent.unread.items) if (hit(n)) { flippedIds.add(n.id); if (inRecentWindow(n, now)) flippedRecentIds.add(n.id); }
      const recentUnreadRows = s.recent.unread.items.filter((n) => !hit(n));
      const status = s.history.filters.status;
      set({
        history: { ...s.history, items: status === 'unread' ? historyRows.filter((n) => !n.is_read) : historyRows },
        recent: { all: { ...s.recent.all, items: recentAll }, unread: { ...s.recent.unread, items: recentUnreadRows } },
      });
      return { flipped: flippedIds.size, flippedRecent: flippedRecentIds.size };
    };

    const loadRecent = async ({ status = 'all', force = false } = {}) => {
      const s = get();
      if (!s.userId) return;
      const view = s.recent[status];
      const fresh = view.status === 'ready' && Date.now() - view.fetchedAt < RECENT_TTL_MS;
      if (!force && fresh) return;                       // reopening the modal costs nothing
      if (inflightRecent[status]) return inflightRecent[status]; // never two identical requests
      const uid = s.userId;
      set({ recent: { ...s.recent, [status]: { ...view, status: view.items.length ? view.status : 'loading', error: null } } });
      const job = (async () => {
        try {
          const data = await api.get(recentPath(status));
          if (get().userId !== uid) return;              // account switched meanwhile
          const items = (data.notifications || []).map((n) => normalizeNotification(n)).filter(Boolean);
          const cur = get();
          set({
            unread: numberOr(data.count, cur.unread),
            recentUnread: numberOr(data.recentUnread, cur.recentUnread),
            recent: { ...cur.recent, [status]: { items, status: 'ready', error: null, fetchedAt: Date.now() } },
          });
        } catch (error) {
          if (get().userId !== uid) return;
          const cur = get();
          set({ recent: { ...cur.recent, [status]: { ...cur.recent[status], status: 'error', error } } });
        } finally {
          if (inflightRecent[status] === job) inflightRecent[status] = null;
        }
      })();
      inflightRecent[status] = job;
      return job;
    };

    const loadHistory = async (filters = get().history.filters, { silent = false } = {}) => {
      const s = get();
      if (!s.userId) return;
      const uid = s.userId;
      const seq = ++historySeq;
      const same = s.history.filters.status === filters.status && s.history.filters.category === filters.category;
      // Changing filters starts over (cursor + rows); a silent refresh keeps what is on screen.
      set({
        history: {
          ...s.history, filters, loadingMore: false, error: null,
          items: same ? s.history.items : [], nextCursor: same ? s.history.nextCursor : null, hasMore: same ? s.history.hasMore : false,
          status: same && s.history.items.length && silent ? s.history.status : 'loading',
        },
      });
      try {
        const data = await api.get(historyPath(filters, null));
        if (seq !== historySeq || get().userId !== uid) return; // a newer request (filter change) owns the list
        const items = (data.notifications || []).map((n) => normalizeNotification(n)).filter(Boolean);
        set({
          unread: numberOr(data.count, get().unread),
          history: { ...get().history, items, status: 'ready', error: null, fetchedAt: Date.now(), nextCursor: data.nextCursor || null, hasMore: Boolean(data.hasMore), stale: false },
        });
      } catch (error) {
        if (seq !== historySeq || get().userId !== uid) return;
        set({ history: { ...get().history, status: 'error', error, loadingMore: false } });
      }
    };

    const loadMore = async () => {
      const { history: h, userId } = get();
      // Rapid clicks: one request at a time, and never past the end.
      if (!userId || h.loadingMore || h.status !== 'ready' || !h.hasMore || !h.nextCursor) return;
      const seq = historySeq; // a filter change bumps historySeq and discards this page
      const filters = h.filters;
      set({ history: { ...h, loadingMore: true, error: null } });
      try {
        const data = await api.get(historyPath(filters, h.nextCursor));
        if (seq !== historySeq || get().userId !== userId) return;
        const incoming = (data.notifications || []).map((n) => normalizeNotification(n)).filter(Boolean);
        const cur = get().history;
        set({ history: { ...cur, items: mergeById(cur.items, incoming, 'append'), nextCursor: data.nextCursor || null, hasMore: Boolean(data.hasMore), loadingMore: false } });
      } catch (error) {
        if (seq !== historySeq || get().userId !== userId) return;
        // An expired/invalid cursor is not fatal: start the list over from the newest page.
        if (error?.code === 'INVALID_CURSOR') { set({ history: { ...get().history, loadingMore: false } }); return loadHistory(filters); }
        set({ history: { ...get().history, loadingMore: false, error } });
      }
    };

    const markRead = async (id) => {
      const target = Number(id);
      if (!Number.isInteger(target) || target <= 0) return false;
      try {
        const data = await api.put(`/api/notifications/${target}/read`);
        const { flipped, flippedRecent } = applyRead(new Set([target]));
        const cur = get();
        set({
          unread: numberOr(data?.count, cur.unread == null ? null : Math.max(0, cur.unread - flipped)),
          recentUnread: Math.max(0, cur.recentUnread - flippedRecent),
        });
        return true;
      } catch { return false; }
    };

    const markAllRead = async () => {
      const uid = get().userId;
      if (!uid) return false;
      try {
        // Scope: EVERY notification of the account, including pages that were never loaded.
        const data = await api.put(`/api/notifications/read-all/${uid}`);
        applyRead('all');
        set({ unread: numberOr(data?.count, 0), recentUnread: 0 });
        return true;
      } catch { return false; }
    };

    return {
      ...initial(),
      loadRecent,
      loadHistory,
      loadMore,
      markRead,
      markAllRead,

      /** Sign-in / account switch: nothing of the previous account may remain. */
      setUser(userId) {
        if (get().userId === userId) return;
        seen.clear(); historySeq += 1;
        inflightRecent.all = null; inflightRecent.unread = null;
        set({ ...initial(), userId: userId ?? null });
      },

      /** Authoritative total only (cheap; used after reconnect / when another device changed things). */
      async refreshUnread() {
        const uid = get().userId;
        if (!uid) return;
        try {
          const data = await api.get('/api/notifications/unread-count');
          if (get().userId === uid) set({ unread: numberOr(data?.count, get().unread) });
        } catch { /* keep the last known count */ }
      },

      /**
       * A live notification from the SSE stream. Applied in place; a repeated event (same id) is ignored,
       * so neither the list nor the unread count can double up. No history request is made.
       * @returns {boolean} whether it was new
       */
      receive(payload) {
        const n = normalizeNotification({ ...payload, is_read: false });
        if (!n) return false;
        if (seen.has(n.id)) return false;
        remember(n.id);
        const s = get();
        const known = s.history.items.some((x) => x.id === n.id) || s.recent.all.items.some((x) => x.id === n.id);
        if (known) return false;                       // already arrived through a fetch
        const next = {
          unread: s.unread == null ? s.unread : s.unread + 1,
        };
        if (inRecentWindow(n)) {
          next.recentUnread = s.recentUnread + 1;
          const cap = (list) => mergeById(list, [n], 'sorted').slice(0, RECENT_LIMIT);
          next.recent = {
            all: s.recent.all.status === 'ready' ? { ...s.recent.all, items: cap(s.recent.all.items) } : s.recent.all,
            unread: s.recent.unread.status === 'ready' ? { ...s.recent.unread, items: cap(s.recent.unread.items) } : s.recent.unread,
          };
        }
        // The Notifications page: only if loaded, and only if it matches the filters being viewed.
        if (s.history.status === 'ready' && matchesFilters(n, s.history.filters)) {
          next.history = { ...s.history, items: mergeById(s.history.items, [n], 'sorted') };
        }
        set(next);
        return true;
      },

      /** Read state changed on another tab/device (SSE 'read-sync'). */
      onRemoteRead(ev) {
        if (ev?.all) {
          const already = get().unread === 0;      // our own mark-all echoing back
          applyRead('all'); set({ recentUnread: 0 });
          return already ? undefined : get().refreshUnread();
        }
        const id = Number(ev?.id);
        if (!Number.isInteger(id)) return get().refreshUnread();
        const loaded = [...get().history.items, ...get().recent.all.items].find((n) => n.id === id);
        if (loaded && loaded.is_read) return undefined; // our own echo: nothing changed, no request
        const { flippedRecent } = applyRead(new Set([id]));
        set({ recentUnread: Math.max(0, get().recentUnread - flippedRecent) });
        return get().refreshUnread();
      },

      /** The stream was down: anything may have been missed. Recover without refetching the world. */
      async resync() {
        const s = get();
        if (!s.userId) return;
        set({ history: { ...s.history, stale: true } });
        const jobs = [loadRecent({ status: 'all', force: true })];
        if (s.recent.unread.status === 'ready') jobs.push(loadRecent({ status: 'unread', force: true }));
        if (s.history.status === 'ready' || s.history.status === 'error') jobs.push(loadHistory(s.history.filters, { silent: true }));
        await Promise.allSettled(jobs);
      },

      /** Local midnight passed: the Today/Yesterday window moved. */
      async rollover() {
        set({ dayTick: get().dayTick + 1 });
        const s = get();
        if (!s.userId) return;
        await Promise.allSettled([
          loadRecent({ status: 'all', force: true }),
          s.recent.unread.status === 'ready' ? loadRecent({ status: 'unread', force: true }) : null,
        ]);
      },
    };
  });
}
