const messengerService = require('../services/messenger.service');
const notificationController = require('./notification.controller');
const { validId } = require('../utils/ids');

async function getcontactsUserId(req, res, next) {
  try {
    const userId = validId(req.params.userId);
    if (!userId) return res.status(400).json({ error: 'Invalid user id' });
    if (userId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    try {
      const rows = await messengerService.getContacts(userId);
      res.json(rows);
    } catch (err) {
      console.error('Contacts Error:', err);
      next(err);
    }
  } catch (e) {
    next(e);
  }
}

async function getmessagesUserIdContactId(req, res, next) {
  try {
    const userId = validId(req.params.userId);
    const contactId = validId(req.params.contactId);
    if (!userId || !contactId) return res.status(400).json({ error: 'Invalid user or contact id' });
    if (userId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const limit = Math.min(100, Math.max(1, Number(req.query.limit ?? 50) || 50));
    const beforeRaw = req.query.before;
    let before = null;
    let beforeValid = false;
    if (beforeRaw !== undefined && beforeRaw !== null && beforeRaw !== '') {
      before = new Date(beforeRaw);
      beforeValid = before instanceof Date && !Number.isNaN(before.getTime());
      if (!beforeValid)
        return res.status(400).json({ error: 'Invalid before date (must be ISO datetime)' });
    }
    try {
      const rows = await messengerService.getMessagesBetween(userId, contactId, {
        limit,
        before,
        beforeValid,
      });
      res.json(rows);
    } catch (err) {
      console.error('History Error:', err);
      next(err);
    }
  } catch (e) {
    next(e);
  }
}

async function postmessages(req, res, next) {
  try {
    const sender_id = validId(req.body?.sender_id);
    const receiver_id = validId(req.body?.receiver_id);
    const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';
    if (!sender_id || !receiver_id || !content) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    if (content.length > 2000) {
      return res.status(400).json({ error: 'Message too long (max 2000 chars)' });
    }
    // Sender must be the logged-in user — prevents impersonation
    if (sender_id !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    try {
      // Same rule as the chat list and the typing indicator: friends only (self-notes allowed).
      // Checked before the recipient lookup so it doesn't reveal which user ids exist.
      if (receiver_id !== sender_id
        && (await messengerService.getFriendStatus(sender_id, receiver_id)) !== 'friends') {
        return res.status(403).json({ error: 'You can only message your friends' });
      }
      const row = await messengerService.createMessage(sender_id, receiver_id, content, {
        replyToId: validId(req.body?.reply_to_id),
        clientToken: typeof req.body?.client_token === 'string' ? req.body.client_token : null,
      });
      if (!row) return res.status(404).json({ error: 'Recipient not found' });
      // A retried send returns the original row: no second notification, same 200 shape.
      if (row.duplicate) return res.status(200).json(row);

      // Message notification — same pattern as friend requests (SOCIAL, SSE fan-out).
      // Fail-soft: a notification hiccup must never fail the send itself.
      if (receiver_id !== sender_id) {
        try {
          const senderName = await messengerService.getDisplayName(sender_id);
          const preview = content.length > 60 ? `${content.slice(0, 60).trimEnd()}…` : content;
          await notificationController.notifyUser(receiver_id, {
            message: `${senderName}: ${preview}`,
            type: 'info',
            category: 'SOCIAL',
            source: 'message',
            // Opens this sender's chat. The client only honours ids found in the
            // viewer's own contacts, so the id grants no access by itself.
            url: `/community/messages?with=${Number(sender_id)}`,
            relatedType: 'user',
            relatedId: Number(sender_id),
            // Messenger-style alert: who it is from + a short preview. One tag per sender,
            // so a burst of messages updates one notification instead of stacking many.
            title: `New chat from ${senderName}`,
            pushBody: content.length > 80 ? `${content.slice(0, 80).trimEnd()}…` : content,
            pushTag: `chat-${sender_id}`,
          });
        } catch (notifErr) {
          console.error('Message notification Error:', notifErr.message);
        }
      }

      res.status(201).json(row);
    } catch (err) {
      console.error('Send Message Error:', err);
      next(err);
    }
  } catch (e) {
    next(e);
  }
}

async function getusersSearch(req, res, next) {
  try {
    const rawQuery = typeof req.query?.query === 'string' ? req.query.query.trim() : '';
    if (!rawQuery) return res.json([]);
    if (rawQuery.length > 50)
      return res.status(400).json({ error: 'Search too long (max 50 chars)' });
    try {
      const rows = await messengerService.searchUsers(rawQuery, req.user.id);
      res.json(rows);
    } catch (err) {
      console.error('Search Error:', err);
      next(err);
    }
  } catch (e) {
    next(e);
  }
}

async function postfriendsAdd(req, res, next) {
  try {
    const userId = validId(req.body?.userId);
    const friendId = validId(req.body?.friendId);
    if (!userId || !friendId) {
      return res.status(400).json({ error: 'Missing userId or friendId' });
    }
    if (userId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    if (userId === friendId) {
      return res.status(400).json({ error: 'Cannot add yourself' });
    }
    try {
      const added = await messengerService.addFriend(userId, friendId);
      if (!added) return res.status(404).json({ error: 'User not found' });
      res.json({ success: true, message: 'Added to Close Friends' });
    } catch (err) {
      console.error('Add Friend Error:', err);
      next(err);
    }
  } catch (e) {
    next(e);
  }
}

// ─── FRIENDSHIPS ───────────────────────────────────────────────────────────
// Send a friend request and notify the recipient (like Facebook/Messenger).
async function postfriendsRequest(req, res, next) {
  try {
    const friendId = validId(req.body?.friendId);
    if (!friendId) return res.status(400).json({ error: 'Missing friendId' });
    if (friendId === req.user.id) return res.status(400).json({ error: 'Cannot add yourself' });
    try {
      const result = await messengerService.sendFriendRequest(req.user.id, friendId);
      if (!result.ok) return res.status(404).json({ error: 'User not found' });

      if (result.status === 'pending') {
        await notificationController.notifyUser(friendId, {
          message: `${result.requesterName || 'Someone'} sent you a friend request`,
          type: 'info',
          category: 'SOCIAL',
          source: 'friend',
          url: '/community/messages?panel=requests',
          title: 'Friend request',
          pushBody: `${result.requesterName || 'Someone'} sent you a friend request.`,
          // One alert per requester per day: re-sending a request can't spam the recipient.
          dedupeKey: `friend-req:${req.user.id}:${new Date().toISOString().slice(0, 10)}`,
          relatedType: 'user',
          relatedId: Number(req.user.id),
        });
      } else if (result.status === 'accepted') {
        // Mutual request → auto-accepted. Let the other person know.
        await notificationController.notifyUser(friendId, {
          message: `You are now friends with ${result.requesterName || 'someone'}`,
          type: 'success',
          category: 'SOCIAL',
          source: 'friend',
          url: `/community/messages?with=${Number(req.user.id)}`,
          relatedType: 'user',
          relatedId: Number(req.user.id),
          title: 'New friend',
          pushBody: `You are now friends with ${result.requesterName || 'someone'}.`,
        });
      }
      res.json({ success: true, status: result.status });
    } catch (err) {
      console.error('Friend Request Error:', err);
      next(err);
    }
  } catch (e) {
    next(e);
  }
}

async function getfriendsRequests(req, res, next) {
  try {
    const userId = validId(req.params.userId);
    if (!userId) return res.status(400).json({ error: 'Invalid user id' });
    if (userId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    try {
      const rows = await messengerService.getIncomingRequests(userId);
      res.json(rows);
    } catch (err) {
      console.error('Friend Requests Error:', err);
      next(err);
    }
  } catch (e) {
    next(e);
  }
}

async function postfriendsAccept(req, res, next) {
  try {
    const requesterId = validId(req.body?.requesterId);
    if (!requesterId) return res.status(400).json({ error: 'Missing requesterId' });
    try {
      const ok = await messengerService.acceptFriendRequest(req.user.id, requesterId);
      if (!ok) return res.status(404).json({ error: 'Request not found' });
      const [[me]] = await (require('../config/db')).execute(
        'SELECT name FROM users WHERE id = ? LIMIT 1', [req.user.id]
      );
      await notificationController.notifyUser(requesterId, {
        message: `${me?.name || 'Someone'} accepted your friend request`,
        type: 'success',
        category: 'SOCIAL',
        source: 'friend',
        url: `/community/messages?with=${Number(req.user.id)}`,
        relatedType: 'user',
        relatedId: Number(req.user.id),
        title: 'Friend request accepted',
        pushBody: `${me?.name || 'Someone'} accepted your friend request.`,
      });
      res.json({ success: true });
    } catch (err) {
      console.error('Accept Friend Error:', err);
      next(err);
    }
  } catch (e) {
    next(e);
  }
}

async function postfriendsDecline(req, res, next) {
  try {
    const requesterId = validId(req.body?.requesterId);
    if (!requesterId) return res.status(400).json({ error: 'Missing requesterId' });
    try {
      const ok = await messengerService.declineFriendRequest(req.user.id, requesterId);
      res.json({ success: true, removed: ok });
    } catch (err) {
      console.error('Decline Friend Error:', err);
      next(err);
    }
  } catch (e) {
    next(e);
  }
}

async function getfriendsStatus(req, res, next) {
  try {
    const friendId = validId(req.query?.friendId);
    if (!friendId) return res.status(400).json({ error: 'Missing friendId' });
    try {
      const status = await messengerService.getFriendStatus(req.user.id, friendId);
      res.json({ status });
    } catch (err) {
      next(err);
    }
  } catch (e) {
    next(e);
  }
}

module.exports = {
  getcontactsUserId,
  getmessagesUserIdContactId,
  postmessages,
  getusersSearch,
  postfriendsAdd,
  postfriendsRequest,
  getfriendsRequests,
  postfriendsAccept,
  postfriendsDecline,
  getfriendsStatus,
};
