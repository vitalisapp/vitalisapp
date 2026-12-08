// activity.schema.js — GPS/manual activity logs.
// Only shape and range are checked here. The "implausible speed" check needs both
// values together and stays a business rule in activity.service.isPlausibleActivity.
const { z, positiveInt, idParam, numberInRange, emptyToUndefined } = require('./common.schema');

const idParams = idParam('id', 'Invalid activity id');

const SAVE_RANGE_MSG = 'Invalid activity values. Duration 0–86400s, distance 0–1000km, calories 0–20000, measured calories 0–3000.';
const EDIT_RANGE_MSG = 'Invalid values. Duration 0–86400s, distance 0–1000km, calories 0–3000.';

const nullableNumber = (min, max, message) => numberInRange('value', min, max, message).nullable().optional();

const saveSchema = z
  .object({
    duration: nullableNumber(0, 86400, SAVE_RANGE_MSG),
    distance: nullableNumber(0, 1000, SAVE_RANGE_MSG),
    // Browser's rough live counter: shape-checked, never stored as measured.
    calories: nullableNumber(0, 20000, SAVE_RANGE_MSG),
    measured_calories: nullableNumber(0, 3000, SAVE_RANGE_MSG),
    pace: z.union([z.string(), z.number()]).nullable().optional()
      .refine((v) => v == null || String(v).length <= 32, 'Invalid pace value (max 32 chars).'),
    // GPS track: the service downsamples long routes (never 413s them), so only the type is checked.
    route: z.union([z.array(z.unknown()), z.string()]).nullable().optional(),
    is_gps: z.union([z.boolean(), z.literal(1), z.literal('1'), z.literal(0), z.literal('0')]).nullable().optional(),
    // Client calendar day. The service ignores malformed values (falls back to the server date),
    // so older queued offline payloads keep working.
    local_date: z.string().max(10).nullable().optional(),
  })
  .refine((v) => v.duration != null || v.distance != null || v.calories != null, {
    message: 'At least one of duration, distance, calories is required',
  });

const editSchema = z.object({
  duration: emptyToUndefined(nullableNumber(0, 86400, EDIT_RANGE_MSG)),
  distance: emptyToUndefined(nullableNumber(0, 1000, EDIT_RANGE_MSG)),
  measured_calories: emptyToUndefined(nullableNumber(0, 3000, EDIT_RANGE_MSG)),
});

const { clientToken } = require('./messenger.schema');

const sharedParams = idParam('shareId', 'Invalid share id');
const linkSchema = z.object({ hide_endpoints: z.boolean().optional() });
const shareMessageSchema = z.object({
  receiver_id: positiveInt('receiver_id', 'Choose who to share with'),
  hide_endpoints: z.boolean().optional(),
  client_token: clientToken.nullable().optional(),
  reply_to_id: positiveInt('reply_to_id', 'Invalid reply target').nullable().optional(),
});
const imageQuery = z.object({ hide: z.enum(['0', '1']).optional(), format: z.enum(['og', 'portrait']).optional() }).passthrough();
const tokenParams = z.object({ token: z.string().regex(/^[A-Za-z0-9_-]{43}$/, 'Invalid link') });

module.exports = { idParams, saveSchema, editSchema, sharedParams, linkSchema, shareMessageSchema, tokenParams, imageQuery };
