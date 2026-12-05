const express=require('express');
const router=express.Router();
const verifyUser=require('../middleware/verifyUser');
const { writeLimiter } = require('../middleware/rateLimits');
const { requireOwner }=require('../utils/owner');
const { validate }=require('../middleware/validate');
const schema=require('../validations/plans.schema');
const controller=require('../controllers/plans.controller');

// Spam guard for writes: one shared per-user bucket for this router.
const write = writeLimiter();

router.post('/', verifyUser, write, validate({ body: schema.createPersonalSchema }), controller.postCreate);
router.post('/auto-from-goal', verifyUser, write, validate({ body: schema.autoFromGoalSchema }), controller.postAutoFromGoal);
// 'adjust-from-goal' must sit before '/:planId' routes for the literal to win.
router.post('/adjust-from-goal', verifyUser, write, controller.postAdjust);
router.post('/:planId/activate', verifyUser, write, validate({ params: schema.planIdParams }), controller.postActivate);
router.patch('/:planId', verifyUser, write, validate({ params: schema.planIdParams, body: schema.updatePersonalSchema }), controller.patchPlanId);
router.delete('/:planId', verifyUser, write, validate({ params: schema.planIdParams }), controller.deletePlanId);
router.post('/enroll', verifyUser, write, validate({ body: schema.enrollSchema }), controller.postenroll);
router.post('/progress/complete', verifyUser, write, validate({ body: schema.progressCompleteSchema }), controller.postprogressComplete);
router.get('/goal-status/:userId', verifyUser, requireOwner('userId'), controller.getGoalStatusUserId);
router.get('/progress/:userId/:planId', verifyUser, requireOwner('userId'), validate({ params: schema.planIdParams }), controller.getprogressUserIdPlanId);
router.get('/content/:planId', verifyUser, validate({ params: schema.contentParams }), controller.getcontentPlanId);
router.get('/:planId/days/:dayNumber/routine', verifyUser, validate({ params: schema.routineParams }), controller.getDayRoutine);
router.get('/:userId', verifyUser, requireOwner('userId'), controller.getUserId);

module.exports=router;
