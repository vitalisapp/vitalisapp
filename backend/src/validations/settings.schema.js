// settings.schema.js — user preferences. Allowed values come from the service so
// there is one list (the service also uses them for upserts).
const { z, intInRange, oneOf } = require('./common.schema');
const { ALLOWED_UNITS, ALLOWED_THEMES } = require('../services/settings.service');

const putSettingsSchema = z
  .object({
    units: oneOf(ALLOWED_UNITS, 'unit').optional(),
    step_goal: intInRange('step_goal', 1000, 30000).optional(),
    theme: oneOf(ALLOWED_THEMES, 'theme').optional(),
  })
  .refine((o) => o.units !== undefined || o.step_goal !== undefined || o.theme !== undefined, {
    message: 'At least one of units, step_goal, theme is required.',
  });

module.exports = { putSettingsSchema };
