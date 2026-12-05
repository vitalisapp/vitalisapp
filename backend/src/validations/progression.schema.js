// progression.schema.js — challenge completion.
const { z, positiveInt } = require('./common.schema');

const challengeParams = z.object({
  key: z.string().regex(/^[a-z0-9_]{1,50}$/, 'Valid challenge and workoutLogId are required'),
});
const completeChallengeSchema = z.object({
  workoutLogId: positiveInt('workoutLogId', 'Valid challenge and workoutLogId are required'),
});

module.exports = { challengeParams, completeChallengeSchema };
