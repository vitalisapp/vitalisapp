// Unread count in the browser tab title: "(3) Vitalis". Pure DOM, no state of its own:
// the count comes from the Topbar's authoritative notification fetch (same value as the
// bell badge and the PWA app-icon badge). Whatever title the page currently has is kept,
// so route-specific titles survive; only the "(n) " prefix is added or removed.
import { normalizeBadgeCount } from './appBadge.js';

const PREFIX_RE = /^\(\d+\)\s+/;

/** @param {string} title @param {unknown} count @returns {string} */
export function formatTabTitle(title, count) {
  const base = String(title ?? '').replace(PREFIX_RE, '');
  const n = normalizeBadgeCount(count);
  return n > 0 ? `(${n}) ${base}` : base;
}

/** @param {unknown} count @param {{ title: string } | null} [doc] injectable for tests */
export function updateTabTitle(count, doc = typeof document === 'undefined' ? null : document) {
  if (!doc) return;
  const next = formatTabTitle(doc.title, count);
  if (next !== doc.title) doc.title = next;
}

export const clearTabTitle = (doc) => updateTabTitle(0, doc);
