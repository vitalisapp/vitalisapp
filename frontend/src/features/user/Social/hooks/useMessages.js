import { useState, useEffect, useCallback } from 'react';
import { apiGet, apiPost } from '../../../../lib/apiClient.js';
import { newClientToken } from '../../../../lib/clientToken.js';
import { toReplyPreview } from '../replyPreview.js';

export const useMessages = (userId, activeContact, socketRef) => {
  const [messages,    setMessages]    = useState([]);
  const [inputValue,  setInputValue]  = useState('');
  const [isSending, setIsSending] = useState(false);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  // Message being replied to (preview only). Cleared on send and when the chat changes.
  const [replyTo, setReplyTo] = useState(null);

  // ── Load message history when active contact changes ─────────────────────
  useEffect(() => {
    setReplyTo(null); // a reply never follows you into another chat
    if (!activeContact) return;

    // `silent` = background resync: no loader, and keep what we have on error.
    const fetchMessages = async ({ silent = false } = {}) => {
      if (!silent) setLoadingMsgs(true);
      try {
        const data = await apiGet(`/api/messages/${userId}/${activeContact.id}`);
        const rows = Array.isArray(data) ? data.map(m => ({ ...m, isMe: Number(m.isMe) })) : [];
        // Keep unsent/failed optimistic bubbles across a resync.
        setMessages(prev => (silent ? [...rows, ...prev.filter(m => m._temp || m.failed)] : rows));
      } catch (err) {
        if (import.meta.env.DEV) console.error('Error loading messages:', err);
        if (!silent) setMessages([]);
      } finally {
        if (!silent) setLoadingMsgs(false);
      }
    };
    fetchMessages();

    // ── Real-time socket listener ─────────────────────────────────────────
    // Remove any stale listeners before adding a fresh one to prevent stacking
    const socket = socketRef.current;
    if (!socket) return;

    socket.off('receive-chat');

    const handleNewMessage = (newMsg) => {
      const contactId = String(activeContact.id);
      if (String(newMsg.sender_id) !== contactId && String(newMsg.receiver_id) !== contactId) return;
      setMessages(prev => {
        // The same row can arrive twice (REST reply + other-tab sync): keep one.
        if (newMsg.id != null && prev.some(m => String(m.id) === String(newMsg.id))) return prev;
        return [...prev, { ...newMsg, isMe: String(newMsg.sender_id) === String(userId) ? 1 : 0 }];
      });
    };

    // Messages sent while the socket was down never reach us — resync on reconnect.
    const handleReconnect = () => { fetchMessages({ silent: true }); };

    socket.on('receive-chat', handleNewMessage);
    socket.io.on('reconnect', handleReconnect);
    return () => {
      socket.off('receive-chat', handleNewMessage);
      socket.io.off('reconnect', handleReconnect);
    };

  }, [activeContact, userId, socketRef]);

  // Save to DB first (the source of truth), then relay over the socket. A message is only shown
  // as delivered after the server confirms it; any failure keeps the bubble, flagged for retry.
  const deliver = useCallback(async (cid, { content, replyToId, receiverId }) => {
    try {
      const saved = await apiPost('/api/messages', {
        sender_id: userId,
        receiver_id: receiverId,
        content,
        client_token: cid,
        ...(replyToId != null ? { reply_to_id: replyToId } : {}),
      });

      // Replace optimistic with DB-confirmed message (has real id + timestamp)
      setMessages(prev =>
        prev.map(m => (m._cid === cid) ? { ...saved, isMe: 1 } : m)
      );

      // Broadcast to receiver's socket room
      socketRef.current?.emit('send-chat', {
        ...saved,
        sender_id:   userId,
        receiver_id: receiverId,
      });
      return true;
    } catch (err) {
      if (import.meta.env.DEV) console.error('Send message error:', err);
      setMessages(prev =>
        prev.map(m => (m._cid === cid) ? { ...m, failed: true, _temp: false } : m)
      );
      // Feedback is inline on the bubble ("Tap to retry"), not a toast.
      return false;
    }
  }, [userId, socketRef]);

  // ── Send message ──────────────────────────────────────────────────────────
  const handleSendMessage = useCallback(async () => {
    if (!inputValue.trim() || !activeContact || isSending) return;

    const content = inputValue.trim();
    const reply = replyTo;
    // One token per send attempt: the server returns the same row if this request is retried.
    const cid = newClientToken();
    setInputValue('');
    setReplyTo(null);
    setIsSending(true);

    // Optimistic UI: show message immediately before server confirms. `_retry` keeps what is
    // needed to resend it unchanged — the user's text is never lost on a failed send.
    const optimistic = {
      content,
      sent_at: new Date().toISOString(),
      isMe:  1,
      _temp: true,
      _cid: cid,
      _retry: { content, replyToId: reply?.id ?? null, receiverId: activeContact.id },
      ...(reply ? { reply_to: reply } : {}),
    };
    setMessages(prev => [...prev, optimistic]);

    try {
      await deliver(cid, optimistic._retry);
    } finally {
      setIsSending(false);
    }
  }, [inputValue, activeContact, isSending, replyTo, deliver]);

  // Resend a failed bubble. SAFE against duplicates: the server keeps one row per
  // (sender, client_token), so if the first attempt actually reached it the same row comes back.
  const retryMessage = useCallback(async (cid) => {
    const failed = messages.find((m) => m._cid === cid && m.failed);
    if (!failed?._retry) return;
    setMessages(prev => prev.map(m => (m._cid === cid ? { ...m, failed: false, _temp: true } : m)));
    await deliver(cid, failed._retry);
  }, [messages, deliver]);

  return {
    messages,
    inputValue,
    setInputValue,
    isSending,
    loadingMsgs,
    handleSendMessage,
    retryMessage,
    replyTo,
    setReplyTo,
  };
};