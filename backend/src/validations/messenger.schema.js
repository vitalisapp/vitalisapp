// messenger.schema.js — messages and friend requests. Messages mirror the ones
// messenger.controller already returned, so the frontend sees no change. The controller
// keeps its own checks as defence in depth (and for the self-add rule).
const { z, positiveInt } = require('./common.schema');

const userParams = z.object({ userId: positiveInt('user id', 'Invalid user id') });
const conversationParams = z.object({
  userId: positiveInt('user id', 'Invalid user or contact id'),
  contactId: positiveInt('contact id', 'Invalid user or contact id'),
});

const messagesQuery = z.object({
  limit: z.string().max(10).optional(), // clamped 1-100 by the controller
  before: z.string().max(64).optional(),
}).passthrough();

const sendMessageSchema = z.object({
  sender_id: positiveInt('sender_id', 'Missing required fields'),
  receiver_id: positiveInt('receiver_id', 'Missing required fields'),
  content: z
    .string({ required_error: 'Missing required fields', invalid_type_error: 'Missing required fields' })
    .trim()
    .min(1, 'Missing required fields')
    .max(2000, 'Message too long (max 2000 chars)'),
});

const searchQuery = z.object({
  query: z.string().trim().max(50, 'Search too long (max 50 chars)').optional(),
}).passthrough();

const friendAddSchema = z.object({
  userId: positiveInt('userId', 'Missing userId or friendId'),
  friendId: positiveInt('friendId', 'Missing userId or friendId'),
});
const friendRequestSchema = z.object({ friendId: positiveInt('friendId', 'Missing friendId') });
const requesterSchema = z.object({ requesterId: positiveInt('requesterId', 'Missing requesterId') });
const friendStatusQuery = z.object({ friendId: positiveInt('friendId', 'Missing friendId') }).passthrough();

module.exports = {
  userParams, conversationParams, messagesQuery, sendMessageSchema, searchQuery,
  friendAddSchema, friendRequestSchema, requesterSchema, friendStatusQuery,
};
