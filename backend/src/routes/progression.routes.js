const express = require('express');
const router = express.Router();
const verifyUser = require('../middleware/verifyUser');
const { writeLimiter } = require('../middleware/rateLimits');
const { validate } = require('../middleware/validate');
const schema = require('../validations/progression.schema');
const controller = require('../controllers/progression.controller');

const write = writeLimiter();

router.get('/', verifyUser, controller.get);
router.post('/seen', verifyUser, write, controller.postSeen);
router.post('/challenges/:key/complete', verifyUser, write, validate({ params: schema.challengeParams, body: schema.completeChallengeSchema }), controller.postCompleteChallenge);

module.exports = router;
