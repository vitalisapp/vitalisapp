// feedback.schema.js — public feedback form (unauthenticated, rate-limited).
const { z } = require('./common.schema');

const REQUIRED = 'All fields are required.';
const TOO_LONG = 'Feedback fields too long.';

const text = (max) =>
  z
    .string({ required_error: REQUIRED, invalid_type_error: REQUIRED })
    .trim()
    .min(1, REQUIRED)
    .max(max, TOO_LONG);

const feedbackSchema = z.object({
  name: text(100),
  email: text(254).regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email address.'),
  message: text(5000),
});

module.exports = { feedbackSchema };
