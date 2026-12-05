// logs.schema.js — daily activity log (calories / steps / minutes).
const { z, positiveInt } = require('./common.schema');

const userParams = z.object({ userId: positiveInt('user id', 'Invalid user id') });

const OUT_OF_RANGE = 'Log values out of range (cal 1–20000, steps 0–200k, mins 0–1440)';

// Missing / null / '' count as 0; numbers and numeric strings are truncated to whole
// units (the forms send whole numbers); anything else, or out of range, is rejected.
const count = (max) =>
  z
    .preprocess(
      (v) => (v === undefined || v === null || v === '' ? 0 : v),
      z.union([z.number(), z.string().trim().regex(/^\d+(\.\d+)?$/, OUT_OF_RANGE)], {
        errorMap: () => ({ message: OUT_OF_RANGE }),
      }),
    )
    .transform((v) => Math.trunc(Number(v)))
    .pipe(z.number().int().min(0, OUT_OF_RANGE).max(max, OUT_OF_RANGE));

const logSchema = z
  .object({
    calories: count(20000),
    steps: count(200000),
    minutes: count(1440),
    // Client calendar day; the service ignores malformed values (server date fallback).
    local_date: z.string().max(10).nullable().optional(),
  })
  // Reject junk 0,0,0 rows — at least one metric must be > 0.
  .refine((v) => v.calories > 0 || v.steps > 0 || v.minutes > 0, {
    message: 'At least one value (calories, steps, minutes) must be greater than 0',
  });

module.exports = { userParams, logSchema };
