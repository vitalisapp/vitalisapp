const express = require('express');
const router = express.Router();
const verifyUser = require('../middleware/verifyUser');
const { writeLimiter } = require('../middleware/rateLimits');
const { requireOwner } = require('../utils/owner');
const { validate } = require('../middleware/validate');
const schema = require('../validations/activity.schema');
const controller = require('../controllers/activity.controller');
const share = require('../controllers/activityShare.controller');
const { messageLimiter } = require('../middleware/rateLimits');

// Spam guard for writes: one shared per-user bucket for this router.
const write = writeLimiter();

router.post('/save', verifyUser, write, validate({ body: schema.saveSchema }), controller.save);
router.get('/stats/:userId', verifyUser, requireOwner('userId'), controller.stats);
router.get('/detail/:id', verifyUser, validate({ params: schema.idParams }), controller.detail);
// Sharing (owner) + read-only Messenger view. Declared before '/:userId' so they never collide.
router.get('/shared/:shareId', verifyUser, validate({ params: schema.sharedParams }), share.viewShared);
router.get('/:id/share-image.png', verifyUser, validate({ params: schema.idParams, query: schema.imageQuery }), share.ownerImage);
router.get('/:id/share-link', verifyUser, validate({ params: schema.idParams }), share.linkStatus);
router.post('/:id/share-link', verifyUser, write, validate({ params: schema.idParams, body: schema.linkSchema }), share.enableLink);
router.delete('/:id/share-link', verifyUser, write, validate({ params: schema.idParams }), share.revokeLink);
router.post('/:id/share-message', verifyUser, messageLimiter(), validate({ params: schema.idParams, body: schema.shareMessageSchema }), share.shareMessage);
router.get('/:userId', verifyUser, requireOwner('userId'), controller.list);
router.post('/:id/kudos', verifyUser, write, validate({ params: schema.idParams }), controller.toggleKudos);
router.patch('/:id', verifyUser, write, validate({ params: schema.idParams, body: schema.editSchema }), controller.update);
router.delete('/:id', verifyUser, write, validate({ params: schema.idParams }), controller.remove);

module.exports = router;
