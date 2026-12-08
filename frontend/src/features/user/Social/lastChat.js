// Remembers which conversation was open in Messenger, so a reload (or coming back later)
// lands in the same chat. Stored per signed-in user, so accounts on a shared browser never
// see each other's last chat. Only a friend's numeric id is stored (no names, no messages),
// and it is only ever used to look up the viewer's OWN contacts list, never to open a chat directly.
import { safeGet, safeSet, safeRemove } from '../../../lib/storage.js';

const keyFor = (userId) => `vitalis:messenger:last-chat:${userId}`;
const validId = (v) => (/^[1-9]\d{0,9}$/.test(String(v)) ? Number(v) : null);

/** @returns {number|null} the last open contact id for this user, or null */
export function readLastChat(userId) {
  if (validId(userId) === null) return null;
  return validId(safeGet(keyFor(userId)));
}

export function saveLastChat(userId, contactId) {
  const c = validId(contactId);
  if (validId(userId) === null || c === null) return;
  safeSet(keyFor(userId), String(c));
}

export function clearLastChat(userId) {
  if (validId(userId) === null) return;
  safeRemove(keyFor(userId));
}

/**
 * Legacy message notifications only know the sender's display name. Returns that contact only when
 * exactly one of the viewer's own contacts matches (case-insensitive, whole name); otherwise null,
 * so two friends with the same name never open the wrong chat.
 * @param {Array<{ id: number|string, name?: string }>} contacts
 * @param {string|null|undefined} name
 */
export function findContactBySenderName(contacts, name) {
  const wanted = String(name || '').trim().toLowerCase();
  if (!wanted || !Array.isArray(contacts)) return null;
  const hits = contacts.filter((c) => String(c?.name || '').trim().toLowerCase() === wanted);
  return hits.length === 1 ? hits[0] : null;
}
