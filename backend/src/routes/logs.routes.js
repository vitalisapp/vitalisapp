const express=require('express');
const router=express.Router();
const verifyUser=require('../middleware/verifyUser');
const { writeLimiter } = require('../middleware/rateLimits');
const { requireOwner }=require('../utils/owner');
const { validate }=require('../middleware/validate');
const schema=require('../validations/logs.schema');
const controller=require('../controllers/logs.controller');

// Spam guard for writes: one shared per-user bucket for this router.
const write = writeLimiter();

router.post('/:userId', verifyUser, write, requireOwner('userId'), validate({ params: schema.userParams, body: schema.logSchema }), controller.postUserId);
router.get('/history/:userId', verifyUser, requireOwner('userId'), validate({ params: schema.userParams }), controller.gethistoryUserId);

module.exports=router;
