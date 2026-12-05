// goals.schema.js — goal routes. Only the :userId param is validated here: goal bodies
// carry many legacy aliases (heightCm/height_cm, _carried, ...) and goals.service owns
// the field rules with codes the onboarding UI reacts to (GOAL_REQUIRED, field: ...).
const { z, positiveInt } = require('./common.schema');

const userParams = z.object({ userId: positiveInt('user id', 'Invalid user id') });

module.exports = { userParams };
