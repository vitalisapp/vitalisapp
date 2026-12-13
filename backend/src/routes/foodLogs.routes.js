const express=require('express');
const router=express.Router();
const verifyUser=require('../middleware/verifyUser');
const { requireOwner }=require('../utils/owner');
const { aiLimiter, writeLimiter, meLimiter }=require('../middleware/rateLimits');
const aiQuota=require('../middleware/aiQuota');
const { validate } = require('../middleware/validate');
const schema = require('../validations/foodLogs.schema');
const controller=require('../controllers/foodLogs.controller');
// Multer receives multipart uploads; sharp compresses them (see utils/upload.js).
// analyze-pic accepts multipart `image` field OR legacy JSON base64. Meal save
// accepts an optional `image` file whose compressed URL fills image_url.
const { makeUploader, normalizeMulterError }=require('../utils/upload');
const analyzeUpload=makeUploader('food');
const mealUpload=makeUploader('food');

// Named image field. analyze-pic: "image". Manual meal save: "image" (optional).
// Spam guard for writes: one shared per-user bucket for this router.
const write = writeLimiter();

router.post('/analyze-pic', verifyUser, analyzeUpload.single('image'), normalizeMulterError, aiLimiter(), aiQuota, controller.postanalyzePic);
// Module 4 — catalog autocomplete. MUST stay ABOVE GET /:userId so the path
// isn't swallowed as a userId param.
router.get('/food-catalog', verifyUser, meLimiter(), controller.getFoodCatalog);
// Reference data for the Meal Review form (prep methods, oils, extras).
router.get('/review-reference', verifyUser, meLimiter(), controller.getReviewReference);
// Recalculate the review form without saving (no AI call, no write).
router.post('/preview', verifyUser, meLimiter(), controller.postPreview);
// Per-100 g AI density for weight-based manual entry. MUST stay ABOVE
// POST /:userId for the same reason.
router.post('/estimate-density', verifyUser, aiLimiter(), aiQuota, controller.postEstimateDensity);
router.post('/:userId/suggest-plan', verifyUser, requireOwner('userId'), validate({ params: schema.userParams }), aiLimiter(), aiQuota, controller.postUserIdSuggestPlan);
// Confirmed meal from the review form (photo or manual): one parent meal +
// its items + extras, written in a single transaction.
router.post('/:userId/meal', verifyUser, requireOwner('userId'), validate({ params: schema.userParams }), writeLimiter(), controller.postUserIdMeal);
router.post('/:userId', verifyUser, mealUpload.single('image'), normalizeMulterError, requireOwner('userId'), validate({ params: schema.userParams, body: schema.createFoodLogSchema }), writeLimiter(), controller.postUserId);
router.get('/:userId', verifyUser, requireOwner('userId'), validate({ params: schema.userParams }), controller.getUserId);
router.put('/:userId/:mealId', verifyUser, write, requireOwner('userId'), validate({ params: schema.mealParams }), controller.putUserIdMealId);
router.delete('/:userId/:mealId', verifyUser, write, requireOwner('userId'), validate({ params: schema.mealParams }), controller.deleteUserIdMealId);

module.exports=router;
