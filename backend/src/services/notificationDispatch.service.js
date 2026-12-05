// Decides whether a stored notification also becomes a Web Push, then hands it to
// push.service. Business rules live here; delivery mechanics live in push.service.
//
//   notifyUser() ──► dispatch(): pushable? → push configured? → user prefs → quiet hours → send
//
// In-app delivery (DB row + SSE) always happens first and never depends on this file.
// Everything here is best-effort and swallows errors: a failed push must never fail
// the business operation that triggered the notification.
const push = require('./push.service');
const prefsService = require('./notificationPrefs.service');
const { describePush } = require('../utils/notificationTemplates');

/**
 * @param {number} userId
 * @param {{ id?: number|null, category?: string, source?: string|null, title?: string|null, pushBody?: string|null, url?: string|null, priority?: string|null }} n
 * @param {{ now?: Date }} [opts]
 * @returns {Promise<{ pushed: boolean, reason: string, summary?: object }>}
 */
async function dispatch(userId, n, { now = new Date() } = {}) {
  try {
    const d = describePush(n);
    if (!d.pushable) return { pushed: false, reason: 'in-app-only' };
    if (!push.isConfigured()) return { pushed: false, reason: 'push-not-configured' };

    const prefs = await prefsService.getPrefs(userId);
    if (!d.force) {
      if (!prefs.push_enabled) return { pushed: false, reason: 'push-disabled' };
      if (prefs[`push_${d.group}`] === false) return { pushed: false, reason: 'category-disabled' };
      // High priority (security) is allowed through quiet hours; everything else waits in-app.
      if (d.priority !== 'high' && prefsService.isQuietNow(prefs, now)) return { pushed: false, reason: 'quiet-hours' };
    }

    const summary = await push.sendToUser(
      userId,
      { id: n.id ?? null, title: d.title, body: d.body, url: d.url, tag: d.tag, category: n.category, always: d.force },
      { ttl: d.ttl, urgency: d.priority === 'high' ? 'high' : d.priority === 'low' ? 'low' : 'normal' }
    );
    return { pushed: summary.sent > 0, reason: summary.attempted ? 'sent' : 'no-devices', summary };
  } catch (e) {
    console.warn('[push] dispatch skipped:', e.message);
    return { pushed: false, reason: 'error' };
  }
}

module.exports = { dispatch };
