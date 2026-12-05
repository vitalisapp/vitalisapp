const express = require('express');
const router = express.Router();
const verifyUser = require('../middleware/verifyUser');
const { writeLimiter } = require('../middleware/rateLimits');
const { requireOwner } = require('../utils/owner');
const { validate } = require('../middleware/validate');
const schema = require('../validations/goals.schema');
const controller = require('../controllers/goals.controller');

// Spam guard for writes: one shared per-user bucket for this router.
const write = writeLimiter();

router.post('/:userId', verifyUser, write, requireOwner('userId'), validate({ params: schema.userParams }), controller.postUserId);
router.patch('/active/:userId', verifyUser, write, requireOwner('userId'), validate({ params: schema.userParams }), controller.patchActiveUserId);
router.get('/active/:userId', verifyUser, requireOwner('userId'), validate({ params: schema.userParams }), controller.getactiveUserId);
router.post('/active/:userId/recalibrate', verifyUser, write, requireOwner('userId'), validate({ params: schema.userParams }), controller.postActiveRecalibrate);
router.patch('/:userId/change', verifyUser, write, requireOwner('userId'), validate({ params: schema.userParams }), controller.patchchangeUserId);

module.exports = router;
