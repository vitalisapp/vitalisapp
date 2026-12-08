// useApiError — component-facing wrapper around the central error layer.
//
//   const { toError, notify } = useApiError('dashboard');
//   catch (e) { setError(toError(e)); }      // text for an inline/section error state
//   catch (e) { notify(e); }                 // toast for a transient action failure
//
// `context` picks feature-specific copy ("Unable to load your dashboard…") from
// lib/errorMessages.js. Both helpers return null for cancellations so callers can simply
// `if (msg) setError(msg)`.
import { useCallback, useMemo } from 'react';
import { getUserFriendlyError, errorKind, isRetryable } from '../lib/errorMessages.js';
import { notifyError } from '../lib/notifyError.js';

export function useApiError(context) {
  const message = useCallback(
    (err, opts = {}) => getUserFriendlyError(err, { context, ...opts }),
    [context],
  );
  const notify = useCallback((err, opts = {}) => notifyError(err, { context, ...opts }), [context]);
  return useMemo(
    () => ({ message, toError: message, notify, kind: errorKind, retryable: isRetryable }),
    [message, notify],
  );
}

export default useApiError;
