// reminder.schema.js — admin "run the scheduler now" body. (Reminder preferences are
// validated by reminder.service.savePrefs, which owns the INVALID_REMINDER_PREF code.)
const { z, positiveInt, intInRange } = require('./common.schema');

const adminRunSchema = z.object({
  hour: intInRange('hour', 0, 23, 'hour must be 0–23').nullable().optional(),
  weekday: intInRange('weekday', 0, 6, 'weekday must be 0 (Sun) – 6 (Sat)').nullable().optional(),
  userIds: z.array(positiveInt('userIds')).max(1000, 'Too many userIds (max 1000).').optional(),
});

module.exports = { adminRunSchema };
