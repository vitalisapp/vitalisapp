const express=require('express');
const router=express.Router();
const verifyUser=require('../middleware/verifyUser');
const { requireMember }=require('../middleware/verifyUser');
const { requireOwner }=require('../utils/owner');
const { messageLimiter, writeLimiter }=require('../middleware/rateLimits');
const { validate }=require('../middleware/validate');
const schema=require('../validations/messenger.schema');
const controller=require('../controllers/messenger.controller');

router.get('/contacts/:userId', verifyUser, requireMember, requireOwner('userId'), validate({ params: schema.userParams }), controller.getcontactsUserId);
router.get('/messages/:userId/:contactId', verifyUser, requireMember, requireOwner('userId'), validate({ params: schema.conversationParams, query: schema.messagesQuery }), controller.getmessagesUserIdContactId);
router.post('/messages', verifyUser, requireMember, messageLimiter(), validate({ body: schema.sendMessageSchema }), controller.postmessages);
router.get('/users/search', verifyUser, requireMember, validate({ query: schema.searchQuery }), controller.getusersSearch);
router.post('/friends/add', verifyUser, requireMember, writeLimiter(), validate({ body: schema.friendAddSchema }), controller.postfriendsAdd);
router.post('/friends/request', verifyUser, requireMember, writeLimiter(), validate({ body: schema.friendRequestSchema }), controller.postfriendsRequest);
router.get('/friends/requests/:userId', verifyUser, requireMember, requireOwner('userId'), validate({ params: schema.userParams }), controller.getfriendsRequests);
router.post('/friends/accept', verifyUser, requireMember, writeLimiter(), validate({ body: schema.requesterSchema }), controller.postfriendsAccept);
router.post('/friends/decline', verifyUser, requireMember, writeLimiter(), validate({ body: schema.requesterSchema }), controller.postfriendsDecline);
router.get('/friends/status', verifyUser, requireMember, validate({ query: schema.friendStatusQuery }), controller.getfriendsStatus);

module.exports=router;
