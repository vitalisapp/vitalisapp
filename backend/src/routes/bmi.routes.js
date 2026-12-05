const express=require('express');
const router=express.Router();
const verifyUser=require('../middleware/verifyUser');
const { writeLimiter } = require('../middleware/rateLimits');
const { requireOwner }=require('../utils/owner');
const { validate }=require('../middleware/validate');
const schema=require('../validations/bmi.schema');
const controller=require('../controllers/bmi.controller');

// Spam guard for writes: one shared per-user bucket for this router.
const write = writeLimiter();

router.post('/:userId', verifyUser, write, requireOwner('userId'), validate({ params: schema.userParams, body: schema.recordSchema }), controller.postUserId);
// Yearly BMI monitoring (one row per calendar year + re-check reminder).
router.get('/:userId/yearly', verifyUser, requireOwner('userId'), validate({ params: schema.userParams }), controller.getYearly);
router.get('/:userId', verifyUser, requireOwner('userId'), validate({ params: schema.userParams, query: schema.listQuery }), controller.getUserId);

module.exports=router;
