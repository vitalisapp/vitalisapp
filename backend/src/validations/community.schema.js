// community.schema.js — feed, posts and comments.
const { z, requiredString, pagination, idParam, oneOf } = require('./common.schema');

const ALLOWED_TAGS = ['General', 'Training', 'Nutrition', 'Recovery'];

const createPostSchema = z.object({
  text: requiredString('Post text', { max: 1000 }),
  tag: oneOf(ALLOWED_TAGS, 'tag').optional().default('General'),
});

const createCommentSchema = z.object({
  text: requiredString('Comment text', { max: 500 }),
});

const listQuerySchema = pagination({ defaultLimit: 20, maxLimit: 50 });
const commentsQuerySchema = pagination({ defaultLimit: 30, maxLimit: 100 });
const postIdParams = idParam('id', 'Invalid post id');

module.exports = { ALLOWED_TAGS, createPostSchema, createCommentSchema, listQuerySchema, commentsQuerySchema, postIdParams };
