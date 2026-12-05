// coach.schema.js — AI coach prompt.
const { z } = require('./common.schema');

const coachSchema = z
  .object({
    workoutType: z.string().trim().toLowerCase().max(32).optional().default('general'),
    context: z.string().trim().max(2000).optional().default(''),
    // Legacy compat (useAiCoach sends these today)
    prompt: z.string().trim().max(4000).optional(),
    system: z.string().max(1000).optional(), // accepted but IGNORED
  })
  .refine((v) => v.context || v.prompt, { message: 'context or prompt is required' });

module.exports = { coachSchema };
