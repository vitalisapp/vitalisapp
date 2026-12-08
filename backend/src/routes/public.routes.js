const express = require('express');
const router = express.Router();
const controller = require('../controllers/public.controller');
const access = require('../controllers/accessGroups.controller');
const { makeLimiter } = require('../middleware/rateLimits');
const { validate } = require('../middleware/validate');
const share = require('../controllers/activityShare.controller');
const activitySchema = require('../validations/activity.schema');

// Generous but bounded: landing hammers this on every visit.
const landingLimiter = makeLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  message: 'Too many requests. Try again later.',
});

// One hit per page view; sessionStorage guard on the client keeps this low.
// Higher budget than landing-stats since every first-view fires it.
const visitLimiter = makeLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 120,
  message: 'Too many requests. Try again later.',
});

router.get('/landing-stats', landingLimiter, controller.getlandingStats);
router.post('/landing-visit', visitLimiter, controller.postVisit);
// Access QR lookup for the register page banner (no counts exposed).
router.get('/access/:code', visitLimiter, access.getPublic);

// Shared run (read-only, token-gated). Images cost CPU, so they get a tighter budget.
const shareLimiter = makeLimiter({ windowMs: 15 * 60 * 1000, limit: 120, message: 'Too many requests. Try again later.' });
const shareImageLimiter = makeLimiter({ windowMs: 15 * 60 * 1000, limit: 60, message: 'Too many requests. Try again later.' });
router.get('/activity/:token', shareLimiter, validate({ params: activitySchema.tokenParams }), share.publicActivity);
router.get('/activity/:token/image.png', shareImageLimiter, validate({ params: activitySchema.tokenParams }), share.publicImage);

module.exports = router;
