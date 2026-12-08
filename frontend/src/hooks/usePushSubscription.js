import { useCallback, useEffect, useState } from 'react';
import {
  disablePush, enablePush, getCurrentSubscription, getPermission, getPushConfig,
  isPushSupported, needsHomeScreenInstall,
} from '../lib/pushNotifications.js';
import { userMessage } from '../lib/errorMessages.js';

/**
 * State + actions for this device's push subscription. Reconciles three sources of
 * truth: the browser permission, the browser's own subscription, and the server config.
 */
export function usePushSubscription() {
  const supported = isPushSupported();
  const [permission, setPermission] = useState(getPermission());
  const [subscribed, setSubscribed] = useState(false);
  const [serverReady, setServerReady] = useState(null); // null = unknown yet
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setPermission(getPermission());
    if (!supported) return;
    setSubscribed(Boolean(await getCurrentSubscription()) && getPermission() === 'granted');
    try {
      setServerReady(Boolean((await getPushConfig())?.configured));
    } catch {
      setServerReady(false);
    }
  }, [supported]);

  useEffect(() => {
    // Async reconciliation on mount; refresh() only sets state after awaiting.
    refresh();
  }, [refresh]);

  const run = useCallback(async (fn) => {
    setBusy(true);
    setError('');
    try {
      await fn();
    } catch (e) {
      setError(userMessage(e, 'Something went wrong. Please try again.'));
    } finally {
      await refresh();
      setBusy(false);
    }
  }, [refresh]);

  return {
    supported,
    permission,
    subscribed,
    serverReady,
    busy,
    error,
    installRequired: needsHomeScreenInstall(),
    enable: () => run(enablePush),
    disable: () => run(disablePush),
  };
}

export default usePushSubscription;
