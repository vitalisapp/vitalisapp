// notification.schema.js — history queries, push subscriptions and preferences.
const { z, requiredString, positiveInt, intInRange, oneOf } = require('./common.schema');
const { CATEGORIES } = require('../services/notification.service');

// Browser PushSubscription.toJSON(): the endpoint host allowlist (SSRF guard) is
// enforced again by push.service.isAllowedEndpoint, which owns that rule.
const subscribeSchema = z.object({
  endpoint: requiredString('Push endpoint', { max: 1024 }).url('Push endpoint must be a URL.'),
  keys: z.object({
    p256dh: requiredString('Push key', { max: 255 }),
    auth: requiredString('Push auth secret', { max: 255 }),
  }),
});

const unsubscribeSchema = z.object({
  endpoint: requiredString('Push endpoint', { max: 1024 }),
});

const minuteOfDay = z.union([z.null(), intInRange('Quiet hours time', 0, 1439)]);

const preferencesSchema = z
  .object({
    push_enabled: z.boolean(),
    push_messages: z.boolean(),
    push_friends: z.boolean(),
    push_reminders: z.boolean(),
    push_goals: z.boolean(),
    push_system: z.boolean(),
    quiet_start: minuteOfDay,
    quiet_end: minuteOfDay,
    timezone: z.union([z.null(), requiredString('Time zone', { max: 64 })]),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update.' });

// GET /api/notifications/history
//   scope=recent        header modal: Today + Yesterday, max 10, no paging
//   (default)           full history, `limit` per page (default 20, max 50)
//   cursor              opaque (created_at,id) marker from the previous page's nextCursor
//   before              legacy id cursor (kept for older callers; ignored when `cursor` is given)
// Defaults for limit are applied by the service because they depend on the scope.
const historyQuerySchema = z
  .object({
    limit: intInRange('limit', 1, 50).optional(),
    scope: oneOf(['recent', 'all'], 'scope').optional().default('all'),
    cursor: z.string().trim().min(1).max(120).optional(),
    before: positiveInt('before').optional(),
    filter: oneOf(['all', 'unread', 'read'], 'filter').optional().default('all'),
    category: z.string().trim().toUpperCase().pipe(z.enum(CATEGORIES)).optional(),
  })
  .refine((q) => !(q.scope === 'recent' && (q.cursor || q.before)), { message: 'The recent view is not paginated.' });

module.exports = { subscribeSchema, unsubscribeSchema, preferencesSchema, historyQuerySchema };
