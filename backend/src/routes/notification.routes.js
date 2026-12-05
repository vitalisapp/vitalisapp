const express=require('express');
const router=express.Router();
const verifyUser=require('../middleware/verifyUser');
const { requireOwner }=require('../utils/owner');
const { writeLimiter, makeLimiter }=require('../middleware/rateLimits');
const { validate }=require('../middleware/validate');
const controller=require('../controllers/notification.controller');
const pushController=require('../controllers/pushNotification.controller');
const schema=require('../validations/notification.schema');

// Spam guard for writes: one shared per-user bucket for this router.
const write = writeLimiter();

// Static paths first: '/:userId' below would otherwise swallow them. None of these take a
// user id — they always act on the authenticated user (req.user.id).
const testLimiter = makeLimiter({ windowMs: 10 * 60 * 1000, limit: 5, message: 'Too many test notifications. Try again in a few minutes.' });
router.get('/push/config', verifyUser, pushController.getConfig);
router.post('/push/subscribe', verifyUser, write, validate({ body: schema.subscribeSchema }), pushController.subscribe);
router.post('/push/unsubscribe', verifyUser, write, validate({ body: schema.unsubscribeSchema }), pushController.unsubscribe);
router.post('/push/test', verifyUser, testLimiter, pushController.sendTest);
router.get('/preferences', verifyUser, pushController.getPreferences);
router.put('/preferences', verifyUser, write, validate({ body: schema.preferencesSchema }), pushController.putPreferences);
router.get('/history', verifyUser, validate({ query: schema.historyQuerySchema }), pushController.history);
router.get('/unread-count', verifyUser, pushController.unreadCount);

router.get('/stream/:userId', verifyUser, requireOwner('userId'), controller.stream);
router.get('/:userId', verifyUser, requireOwner('userId'), controller.getUserId);
router.post('/', verifyUser, writeLimiter(), controller.post);
router.put('/:id/read', verifyUser, writeLimiter(), controller.putIdRead);
router.put('/read-all/:userId', verifyUser, write, requireOwner('userId'), controller.putreadAllUserId);

module.exports=router;
