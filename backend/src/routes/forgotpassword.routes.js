const express=require('express');
const router=express.Router();
const { makeLimiter }=require('../middleware/rateLimits');
const { validate }=require('../middleware/validate');
const schema=require('../validations/auth.schema');
const controller=require('../controllers/forgotpassword.controller');

// OTP/email spam guard: 5 sends per 10 min per IP
const otpSendLimiter = makeLimiter({
  windowMs: 10 * 60 * 1000,
  limit: 5,
  message: 'Too many OTP requests. Try again later.',
});

// Brute-force guard: 6-digit OTP is only 1M combos — throttle verify + reset
const otpVerifyLimiter = makeLimiter({
  windowMs: 10 * 60 * 1000,
  limit: 10,
  message: 'Too many code attempts. Try again later.',
});

const passwordResetLimiter = makeLimiter({
  windowMs: 10 * 60 * 1000,
  limit: 10,
  message: 'Too many reset attempts. Try again later.',
});

router.post('/send-otp', otpSendLimiter, validate(schema.sendOtpSchema), controller.postsendOtp);
router.post('/verify-otp', otpVerifyLimiter, validate(schema.verifyOtpSchema), controller.postverifyOtp);
router.post('/reset-password', passwordResetLimiter, validate(schema.resetPasswordSchema), controller.postresetPassword);

module.exports=router;
