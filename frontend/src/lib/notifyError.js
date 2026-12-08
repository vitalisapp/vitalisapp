// notifyError.js — the one way to tell a person an ACTION failed (toast level).
//
//   notifyError(err, { context, action, fallback })  → returns the message shown (or null)
//
// What it deliberately does NOT toast:
//   * cancellations (route change / unmount / superseded request)
//   * session loss — handled once, globally, by useAuth (sign-in redirect)
//   * connectivity failures while the persistent connection banner is already visible —
//     the banner is the feedback; five failed cards must not produce five toasts
// Identical messages are also collapsed by toastStore, so any remaining repeats merge.
import { useToastStore } from '../stores/toastStore.js';
import { useConnectionStore } from './connectionState.js';
import { KIND, errorKind, getUserFriendlyError, isConnectivityKind } from './errorMessages.js';

export function notifyError(err, options = {}) {
  const kind = errorKind(err);
  if (kind === KIND.CANCELLED || kind === KIND.SESSION) return null;
  const message = getUserFriendlyError(err, options);
  if (!message) return null;

  if (isConnectivityKind(kind)) {
    const { online, serverReachable } = useConnectionStore.getState();
    if (!online || !serverReachable) return message; // banner is already telling them
  }
  useToastStore.getState().addToast(message, 'error', 5000);
  return message;
}
