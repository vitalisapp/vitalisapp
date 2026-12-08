// activitySharingApi.js — calls for sharing a finished run. The server owns every rule
// (ownership, friendship, privacy filtering); this file only talks HTTP.
import { apiGet, apiPost, apiDelete } from '../../../../lib/apiClient.js';
import { API_BASE_URL } from '../../../../app/config/env.js';

const hideFlag = (hide) => (hide ? '1' : '0');

/** PNG of the owner's activity (privacy filter applied server-side). Returns a Blob. */
export async function fetchShareImage(activityId, { hide = true, format = 'portrait', signal } = {}) {
  const res = await fetch(`${API_BASE_URL}/api/activity/${activityId}/share-image.png?hide=${hideFlag(hide)}&format=${format}`, {
    credentials: 'include',
    signal,
  });
  if (!res.ok) throw new Error(res.status === 404 ? 'Activity not found.' : 'Could not create the image.');
  return res.blob();
}

export const getShareLink = (id) => apiGet(`/api/activity/${id}/share-link`);
export const enableShareLink = (id, hide) => apiPost(`/api/activity/${id}/share-link`, { hide_endpoints: hide });
export const revokeShareLink = (id) => apiDelete(`/api/activity/${id}/share-link`);

/** Create the Messenger activity message. `clientToken` makes retries idempotent. */
export const shareToFriend = (id, { receiverId, hide, clientToken, replyToId }) =>
  apiPost(`/api/activity/${id}/share-message`, {
    receiver_id: receiverId,
    hide_endpoints: hide,
    client_token: clientToken,
    ...(replyToId ? { reply_to_id: replyToId } : {}),
  });

export const getSharedView = (shareId) => apiGet(`/api/activity/shared/${shareId}`);
export const getPublicActivity = (token) => apiGet(`/api/public/activity/${token}`, { skipAuthRedirect: true });

export { newClientToken } from '../../../../lib/clientToken.js';
