// plans.schema.js — workout plans: enrolment, progress, personal plans.
const { z, requiredString, optionalString, positiveInt, intInRange, idParam, oneOf } = require('./common.schema');

const TAG_OPTIONS = ['Strength', 'Cardio', 'Fat Loss', 'Mobility', 'Flexibility', 'Performance', 'General'];
const INTENSITY_OPTIONS = ['Low', 'Moderate', 'High'];
const FOCUS_OPTIONS = ['Strength', 'Cardio', 'Fat Loss', 'Mobility', 'Recovery', 'General'];

// ── route params (merged over req.params; userId is guarded by requireOwner) ──
const planIdParams = idParam('planId', 'Invalid plan id');
const contentParams = idParam('planId', 'Invalid plan id');
const routineParams = z.object({
  planId: positiveInt('planId', 'Valid planId and dayNumber are required'),
  dayNumber: intInRange('dayNumber', 1, 366).refine((n) => n >= 1, 'Valid planId and dayNumber are required'),
});

// ── bodies ──────────────────────────────────────────────────────────────────
const enrollSchema = z.object({
  planId: positiveInt('planId', 'Valid planId is required'),
});

const progressCompleteSchema = z.object({
  planId: positiveInt('planId', 'Valid planId is required'),
  dayNumber: intInRange('dayNumber', 1, 365),
});

const createPersonalSchema = z.object({
  title: requiredString('Title', { max: 100 }),
  tag: oneOf(TAG_OPTIONS, 'tag').optional().default('General'),
  intensity: oneOf(INTENSITY_OPTIONS, 'intensity').optional().default('Moderate'),
  targetFocus: oneOf(FOCUS_OPTIONS, 'focus').optional().default('General'),
  durationDays: intInRange('durationDays', 1, 84).optional().default(7),
  description: optionalString('Description', { max: 2000 }).default(''),
});

const updatePersonalSchema = z
  .object({
    title: requiredString('Title', { max: 100 }).optional(),
    tag: oneOf(TAG_OPTIONS, 'tag').optional(),
    intensity: oneOf(INTENSITY_OPTIONS, 'intensity').optional(),
    targetFocus: oneOf(FOCUS_OPTIONS, 'focus').optional(),
    durationDays: intInRange('durationDays', 1, 84).optional(),
    description: optionalString('Description', { max: 2000 }),
  })
  .refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });

// Optional body of POST /auto-from-goal. Fields are read leniently by the service,
// so this only guards types and size.
const autoFromGoalSchema = z.object({
  goalType: z.string().trim().max(40).optional(),
  regenerate: z.boolean().optional(),
  all: z.boolean().optional(),
  makeActive: z.boolean().optional(),
});

// adjust-from-goal keeps its own check in plans.service (code INVALID_ADJUST_MODE),
// which the frontend already understands — intentionally not duplicated here.

module.exports = {
  planIdParams,
  contentParams,
  routineParams,
  enrollSchema,
  progressCompleteSchema,
  createPersonalSchema,
  updatePersonalSchema,
  autoFromGoalSchema,
};
