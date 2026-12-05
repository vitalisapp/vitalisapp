// profile.schema.js — profile read/update.
// Type and size guard only. The Philippine-mobile rules (PHONE_INVALID codes) and the
// avatar byte-size limit stay in profile.controller because the frontend reacts to them.
const { z, positiveInt } = require('./common.schema');

const userParams = z.object({ userId: positiveInt('user id', 'Invalid user ID') });

const optionalText = (label, max) =>
  z.string({ invalid_type_error: `${label} must be text.` }).max(max, `${label} is too long.`).nullable().optional();

const updateProfileSchema = z.object({
  fullName: optionalText('Full name', 300),
  contact: optionalText('Contact', 2000),
  bio: optionalText('Bio', 5000),
  // Data URL or https URL; the controller enforces the 200KB limit with its own message.
  avatar_url: z.string({ invalid_type_error: 'avatar_url must be a string' }).max(500000, 'Avatar too large (max 200KB). Use a smaller image or URL.').nullable().optional(),
  // The controller accepts a string or a number here and applies the PH-mobile rules.
  phone: z.union([z.string().max(40, 'Mobile number is too long.'), z.number()]).nullable().optional(),
});

module.exports = { userParams, updateProfileSchema };
