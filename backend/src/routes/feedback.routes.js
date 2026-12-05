const express=require('express');
const { feedbackLimiter }=require('../middleware/rateLimits');
const router=express.Router();
const { validate }=require('../middleware/validate');
const { feedbackSchema }=require('../validations/feedback.schema');
const controller=require('../controllers/feedback.controller');

// Public form — spam guard: 5 submissions per hour per IP (central preset)
router.post('/', feedbackLimiter(), validate({ body: feedbackSchema }), controller.post);

module.exports=router;
