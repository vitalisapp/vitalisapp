// Unread-count badge on the installed PWA's app icon (Badging API).
// Progressive enhancement: unsupported browsers, plain tabs and denied
// permissions are silently ignored — notifications never depend on it.

/** @param {unknown} count @returns {number} whole number >= 0 */
export function normalizeBadgeCount(count) {
  const n = Math.floor(Number(count));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/**
 * Show `count` on the app icon (0 clears it).
 * @param {unknown} count
 * @param {{ setAppBadge?: (n?: number) => Promise<void>, clearAppBadge?: () => Promise<void> } | null} [nav]
 *   injectable for tests; defaults to the browser's navigator
 * @returns {Promise<'set' | 'cleared' | 'unsupported' | 'failed'>}
 */
export async function updateAppBadge(count, nav = typeof navigator === 'undefined' ? null : navigator) {
  try {
    const n = normalizeBadgeCount(count);
    if (!nav) return 'unsupported';
    if (n > 0) {
      if (typeof nav.setAppBadge !== 'function') return 'unsupported';
      await nav.setAppBadge(n);
      return 'set';
    }
    if (typeof nav.clearAppBadge === 'function') { await nav.clearAppBadge(); return 'cleared'; }
    if (typeof nav.setAppBadge === 'function') { await nav.setAppBadge(0); return 'cleared'; } // 0 clears per spec
    return 'unsupported';
  } catch {
    return 'failed';
  }
}

export const clearAppBadge = () => updateAppBadge(0);
