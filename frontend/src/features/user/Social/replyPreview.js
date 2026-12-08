// What a reply bar / quoted block shows for a message. Matches the server's `reply_to` preview.
export const REPLY_SNIPPET_MAX = 140;

export const toReplyPreview = (msg) => ({
  id: msg.id,
  sender_id: msg.sender_id,
  type: msg.message_type || 'text',
  content: msg.message_type === 'activity' ? 'Shared a run' : String(msg.content || '').slice(0, REPLY_SNIPPET_MAX),
});
