// settings.schema.js — user preferences. Allowed values come from the service so
// there is one list (the service also uses them for upserts).
const { z, intInRange, oneOf } = require('./common.schema');
const { ALLOWED_UNITS, ALLOWED_THEMES, SEASONAL_MODES, SEASONAL_IDS } = require('../services/settings.service');

const FIELDS = [
  'units', 'step_goal', 'theme',
  'seasonal_appearance_mode', 'seasonal_appearance_id', 'seasonal_animations_enabled',
];

const putSettingsSchema = z
  .object({
    units: oneOf(ALLOWED_UNITS, 'unit').optional(),
    step_goal: intInRange('step_goal', 1000, 30000).optional(),
    theme: oneOf(ALLOWED_THEMES, 'theme').optional(),
    seasonal_appearance_mode: oneOf(SEASONAL_MODES, 'seasonal mode').optional(),
    // null is rejected on purpose: the last manual pick is kept, never cleared by the client.
    seasonal_appearance_id: oneOf(SEASONAL_IDS, 'seasonal appearance').optional(),
    seasonal_animations_enabled: z.boolean({ invalid_type_error: 'Animations must be on or off.' }).optional(),
  })
  .refine((o) => FIELDS.some((k) => o[k] !== undefined), {
    message: `At least one of ${FIELDS.join(', ')} is required.`,
  });

module.exports = { putSettingsSchema };
