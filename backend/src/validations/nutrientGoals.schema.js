// nutrientGoals.schema.js — per-user nutrient targets.
const { z, positiveInt, numberInRange } = require('./common.schema');
const { ALLOWED } = require('../services/nutrientGoals.service');

const nutrientName = (message) =>
  z.preprocess((v) => String(v ?? '').trim().toUpperCase(), z.string().refine((v) => ALLOWED.includes(v), message));

const userParams = z.object({ userId: positiveInt('user id', 'Invalid user id') });
const nutrientParams = z.object({
  userId: positiveInt('user id', 'Invalid user id'),
  nutrient: nutrientName('Invalid nutrient'),
});

// null / '' / missing target_value means "use the default target" (service decides).
const upsertGoalSchema = z.object({
  nutrient: nutrientName(`nutrient must be one of: ${ALLOWED.join(', ')}`),
  target_value: z.preprocess(
    (v) => (v === '' ? null : v),
    numberInRange('target_value', 0, 10000, 'target_value must be 0-10000').nullable().optional(),
  ),
});

module.exports = { userParams, nutrientParams, upsertGoalSchema };
