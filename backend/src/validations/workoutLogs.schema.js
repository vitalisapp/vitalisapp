// workoutLogs.schema.js — workout sessions.
//
// Scope note: workoutLogs.service already validates sets, feedback and manual
// sessions with their own error codes (INVALID_SETS, INVALID_FEEDBACK,
// INVALID_DURATION, ...) which the frontend understands, so those are NOT repeated
// here. This file covers what the controller used to check inline: the :id param and
// the end-of-session body.
const { z, idParam, intInRange } = require('./common.schema');
const { VALID_END_STATUS } = require('../services/workoutLogs.service');

const idParams = idParam('id', 'Invalid workout id');

const endWorkoutSchema = z.object({
  status: z
    .enum(VALID_END_STATUS, { errorMap: () => ({ message: `status must be one of: ${VALID_END_STATUS.join(', ')}` }) })
    .optional()
    .default('completed'),
  rep_count: intInRange('rep_count', 0, 100000, 'rep_count must be an integer 0–100000')
    .nullable()
    .optional()
    .transform((v) => v ?? 0),
  // Camera technique score; null / missing = no pose data.
  form_score: intInRange('form_score', 0, 100, 'form_score must be an integer 0–100').nullable().optional(),
  // Rows are validated by workoutLogs.service (INVALID_SETS); only pass them through.
  sets: z.unknown().optional(),
});

module.exports = { idParams, endWorkoutSchema };
