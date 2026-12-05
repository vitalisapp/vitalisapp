// auth.schema.js — registration, login, session and password flows.
// Auth bodies are STRICT: an unexpected field is a 400, not a silent drop, because
// these endpoints take credentials and the frontend payloads are fixed and small.
const { z, email, personName, phone, newPassword, currentPassword, requiredString } = require('./common.schema');

const accessCode = z.string().trim().max(16);

const register = z
  .object({
    name: personName,
    email,
    password: newPassword,
    // Module 1 — explicit consent flag must survive schema validation.
    agreed: z.boolean().optional().default(false),
    // Registration verification channel. 'email' keeps the existing link flow.
    verificationMethod: z.enum(['email', 'sms']).optional().default('email'),
    // Only required when verificationMethod === 'sms'; the service validates the
    // PH formats (09XXXXXXXXX / +639XXXXXXXXX).
    phone: phone.optional(),
    // Optional admin access-QR code (?g=CODE). Unknown/expired codes are ignored.
    accessCode: accessCode.optional(),
  })
  .strict();

const smsOtp = z
  .object({
    email,
    // Optional: the code is sent to the number already stored on the account.
    phone: phone.optional(),
  })
  .strict();

const smsVerify = z
  .object({
    email,
    code: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit code'),
  })
  .strict();

const login = z
  .object({
    email,
    password: currentPassword('Password'),
  })
  .strict();

const googleLogin = z
  .object({
    code: requiredString('Google auth code', { max: 4096 }),
    accessCode: accessCode.optional(),
  })
  .strict();

const changePassword = z
  .object({
    currentPassword: currentPassword('Current password'),
    newPassword,
  })
  .strict();

const changeEmail = z
  .object({
    email,
    password: currentPassword('Password'),
    newEmail: z.string().trim().toLowerCase().email('Invalid new email address'),
  })
  .strict();

// ── forgot-password (public, unauthenticated) ───────────────────────────────
const sendOtp = z.object({ email }).strict();

const verifyOtp = z
  .object({
    email,
    otp: z.string().trim().min(4).max(10),
  })
  .strict();

// The reset minimum stays at 8 here (historical contract); the controller applies
// the full password policy on top (see forgotpassword.controller).
const resetPassword = z
  .object({
    email,
    resetToken: z.string().trim().min(4).max(512),
    newPassword: z.string().min(8, 'Password must be at least 8 characters').max(128),
  })
  .strict();

module.exports = {
  registerSchema: register,
  smsOtpSchema: smsOtp,
  smsVerifySchema: smsVerify,
  loginSchema: login,
  googleLoginSchema: googleLogin,
  changePasswordSchema: changePassword,
  changeEmailSchema: changeEmail,
  sendOtpSchema: sendOtp,
  verifyOtpSchema: verifyOtp,
  resetPasswordSchema: resetPassword,
};
