const express=require('express');
const router=express.Router();
const verifyUser=require('../middleware/verifyUser');
const { validate }=require('../middleware/validate');
const schema=require('../validations/workoutLogs.schema');
const controller=require('../controllers/workoutLogs.controller');

router.post('/start', verifyUser, controller.poststart);
// 'manual' must be registered before '/:id/...' POSTs so the literal wins.
router.post('/manual', verifyUser, controller.postManual);
router.patch('/:id/end', verifyUser, validate({ params: schema.idParams, body: schema.endWorkoutSchema }), controller.patchIdEnd);
// Module 5 — pause/resume keeps the wall clock honest on long sessions.
// Feedback + detail power post-workout self-report and history sets.
// NOTE: '/:id' routes must stay below '/start' so the literal path wins.
router.post('/:id/pause', verifyUser, validate({ params: schema.idParams }), controller.postPause);
router.post('/:id/resume', verifyUser, validate({ params: schema.idParams }), controller.postResume);
router.patch('/:id/feedback', verifyUser, validate({ params: schema.idParams }), controller.patchFeedback);
// Calendar dots for the Progress page; literal path must precede '/:id'.
router.get('/days', verifyUser, controller.getDays);
router.get('/:id', verifyUser, validate({ params: schema.idParams }), controller.getId);
router.get('/', verifyUser, controller.get);

module.exports=router;
