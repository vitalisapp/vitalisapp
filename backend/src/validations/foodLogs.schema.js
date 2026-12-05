// foodLogs.schema.js — food log routes. The create route is multipart (multer runs first,
// so text fields arrive as strings). Only identity and the two always-required text
// fields are checked here; nutrient ranges stay in foodLogs.controller with their
// per-field messages, so the body is passed through (not stripped).
const { z, positiveInt } = require('./common.schema');
const { MEAL_TYPES } = require('../services/foodLogs.service');

const userParams = z.object({ userId: positiveInt('user id', 'Invalid user id') });
const mealParams = z.object({
  userId: positiveInt('user id', 'Invalid user id'),
  mealId: positiveInt('meal id', 'Invalid meal id'),
});

const createFoodLogSchema = z
  .object({
    food_name: z
      .string({ required_error: 'food_name is required', invalid_type_error: 'food_name is required' })
      .trim()
      .min(1, 'food_name is required')
      .max(255, 'food_name must be 255 characters or less.'),
    meal_type: z
      .union([z.literal(''), z.null(), z.enum(MEAL_TYPES)], {
        errorMap: () => ({ message: 'meal_type must be one of: ' + MEAL_TYPES.join(', ') }),
      })
      .optional(),
  })
  .passthrough();

module.exports = { userParams, mealParams, createFoodLogSchema };
