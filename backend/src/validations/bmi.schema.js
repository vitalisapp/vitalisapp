// bmi.schema.js — BMI records. Shape and the hard physical ranges live here; the
// age policy (AGE_TOO_YOUNG / AGE_TOO_OLD codes) stays in bmi.controller because the
// frontend reacts to those codes.
const { z, positiveInt, emptyToUndefined, pagination } = require('./common.schema');

const userParams = z.object({ userId: positiveInt('user id', 'Invalid user id') });

const NOT_NUMBER = 'Please enter your weight (kg) and height (cm) as numbers.';

// A reading must be a positive number (NOT_NUMBER) and then inside the physical range.
const measure = (min, max, rangeMessage) =>
  z
    .union([z.number(), z.string().trim().regex(/^\d+(\.\d+)?$/, NOT_NUMBER)], { errorMap: () => ({ message: NOT_NUMBER }) })
    .transform(Number)
    .pipe(z.number().finite(NOT_NUMBER).positive(NOT_NUMBER).min(min, rangeMessage).max(max, rangeMessage));

const recordSchema = z.object({
  weight_kg: measure(10, 1000, 'Weight must be between 10 and 1000 kg. Check that you entered kilograms, not pounds.'),
  height_cm: measure(50, 300, 'Height must be between 50 and 300 cm. Check that you entered centimetres, not feet or metres.'),
  // Whole-number check only; MIN_AGE/MAX_AGE are enforced in the controller with their codes.
  age: emptyToUndefined(
    z.union([z.number(), z.string().trim().regex(/^-?\d+$/, 'Please enter your age as a whole number of years.')], {
      errorMap: () => ({ message: 'Please enter your age as a whole number of years.' }),
    })
      .transform(Number)
      .refine(Number.isInteger, 'Please enter your age as a whole number of years.')
      .nullable()
      .optional(),
  ),
  gender: emptyToUndefined(
    z.string().trim().toLowerCase()
      .refine((g) => ['male', 'female', 'other'].includes(g), 'Please choose Male, Female or Other for sex.')
      .nullable()
      .optional(),
  ),
}, { required_error: NOT_NUMBER, invalid_type_error: NOT_NUMBER });

const listQuery = pagination({ defaultLimit: 10, maxLimit: 100 });

module.exports = { userParams, recordSchema, listQuery };
