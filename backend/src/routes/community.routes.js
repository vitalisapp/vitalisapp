const express = require('express');
const { makeLimiter, writeLimiter } = require('../middleware/rateLimits');
const router = express.Router();
const verifyUser = require('../middleware/verifyUser');
const { validate } = require('../middleware/validate');
const schema = require('../validations/community.schema');
const c = require('../controllers/community.controller');

// Abuse guards: public feed writes are the easiest spam vector
const createPostLimiter = makeLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  message: 'Too many posts. Try again later.',
});

const commentLimiter = makeLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 50,
  message: 'Too many comments. Try again later.',
});

const likeLimiter = makeLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  message: 'Too many likes. Try again later.',
});

// Spam guard for writes: one shared per-user bucket for this router.
const write = writeLimiter();

router.get('/', verifyUser, validate({ query: schema.listQuerySchema }), c.list);
router.post('/', verifyUser, createPostLimiter, validate({ body: schema.createPostSchema }), c.create);
router.post('/:id/like', verifyUser, likeLimiter, validate({ params: schema.postIdParams }), c.toggleLike);
router.delete('/:id/like', verifyUser, likeLimiter, validate({ params: schema.postIdParams }), c.unlike);
router.get('/:id/comments', verifyUser, validate({ params: schema.postIdParams, query: schema.commentsQuerySchema }), c.listComments);
router.post('/:id/comments', verifyUser, commentLimiter, validate({ params: schema.postIdParams, body: schema.createCommentSchema }), c.addComment);
router.delete('/:id', verifyUser, write, validate({ params: schema.postIdParams }), c.remove);

module.exports = router;
