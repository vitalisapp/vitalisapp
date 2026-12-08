// Pure rules shared by the notification store (no React, no network): normalising API/SSE rows,
// de-duplicating by id, and deciding which view a notification belongs to.
import { dayDiff } from '../../../lib/notificationTime.js';
import { getCategory, parseDate } from './notificationPresentation.js';

export const RECENT_LIMIT = 10;
export const PAGE_SIZE = 20;

/**
 * One shape for rows from GET /history and for live SSE payloads. A live payload carries no read flag
 * (it is new, so unread) and, from older servers, no created_at (now is the best truth then).
 */
export function normalizeNotification(raw, now = new Date()) {
  if (!raw || raw.id == null) return null;
  const id = Number(raw.id);
  if (!Number.isInteger(id) || id <= 0) return null;
  return {
    ...raw,
    id,
    is_read: raw.is_read == null ? false : Boolean(raw.is_read),
    created_at: parseDate(raw.created_at) ? raw.created_at : now.toISOString(),
  };
}

/** Today or Yesterday, by calendar day in the notification timezone (the header modal's window). */
export function inRecentWindow(n, now = new Date()) {
  const d = parseDate(n?.created_at);
  if (!d) return false;
  const diff = dayDiff(d, now);
  return diff === 0 || diff === 1 || diff < 0; // a slightly-ahead clock still counts as today
}

/** Does a notification belong in a list loaded with these filters? */
export function matchesFilters(n, { status = 'all', category = 'ALL' } = {}) {
  if (status === 'unread' && n.is_read) return false;
  if (status === 'read' && !n.is_read) return false;
  if (category && category !== 'ALL' && getCategory(n) !== category) return false;
  return true;
}

/** Newest first, ties by id: the same order the server pages in. */
export const byNewest = (a, b) => {
  const ta = parseDate(a.created_at)?.getTime() ?? 0;
  const tb = parseDate(b.created_at)?.getTime() ?? 0;
  return tb - ta || b.id - a.id;
};

/**
 * Add `incoming` to `items` without ever duplicating an id. Rows already present keep their position
 * but take the newer data (e.g. is_read). New rows are appended ('append', a Load More page) or sorted in.
 */
export function mergeById(items, incoming, mode = 'append') {
  const index = new Map(items.map((n, i) => [n.id, i]));
  const next = items.slice();
  const fresh = [];
  for (const n of incoming) {
    if (index.has(n.id)) next[index.get(n.id)] = { ...next[index.get(n.id)], ...n };
    else { index.set(n.id, -1); fresh.push(n); }
  }
  if (!fresh.length) return next;
  return mode === 'append' ? next.concat(fresh) : next.concat(fresh).sort(byNewest);
}
