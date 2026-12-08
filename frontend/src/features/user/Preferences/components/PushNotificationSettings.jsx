import { useEffect, useState } from 'react';
import Icon from '../../../../components/Icon.jsx';
import { apiFetch, apiGet, apiPost } from '../../../../lib/apiClient.js';
import { usePushSubscription } from '../../../../hooks/usePushSubscription.js';
import { userMessage } from '../../../../lib/errorMessages.js';

// Push notification controls: enable/disable on this device, per-category switches,
// quiet hours and a real test push. Reuses the Preferences design system classes.
const ROWS = [
  { key: 'push_messages', title: 'Messages', desc: 'When a friend sends you a message.' },
  { key: 'push_friends', title: 'Friend requests', desc: 'New requests and accepted requests.' },
  { key: 'push_reminders', title: 'Reminders', desc: 'Your smart reminders (logging, workouts, weekly progress).' },
  { key: 'push_goals', title: 'Goals and progress', desc: 'Updates on your goals.' },
  { key: 'push_system', title: 'Account and security', desc: 'Sign-in alerts and important notices. Security alerts always come through quiet hours.' },
];

const toTime = (m) => (m == null ? '' : `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
const toMinutes = (t) => {
  const [h, m] = String(t || '').split(':').map(Number);
  return Number.isInteger(h) && Number.isInteger(m) ? h * 60 + m : null;
};

function statusText({ supported, permission, subscribed, installRequired, serverReady }) {
  if (!supported) return installRequired
    ? 'On iPhone/iPad, add Vitalis to your Home Screen to receive push notifications.'
    : 'This browser does not support push notifications. In-app notifications still work.';
  if (serverReady === false) return 'Push notifications are not available on the server yet. In-app notifications still work.';
  if (permission === 'denied') return 'Blocked in your browser. Click the lock icon next to the address bar, allow Notifications for this site, then reload.';
  if (subscribed) return 'On for this device.';
  return 'Get alerts for messages, friend requests and reminders even when Vitalis is closed.';
}

export default function PushNotificationSettings() {
  const push = usePushSubscription();
  const [prefs, setPrefs] = useState(null);
  const [defaultTz, setDefaultTz] = useState('');
  const [busyKey, setBusyKey] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    apiGet('/api/notifications/preferences')
      .then((d) => { if (alive) { setPrefs(d?.prefs || null); setDefaultTz(d?.defaultTimeZone || ''); } })
      .catch((e) => { if (alive) setError(userMessage(e, 'Could not load notification settings.')); });
    return () => { alive = false; };
  }, []);

  const save = async (patch, key) => {
    if (!prefs) return;
    const before = prefs;
    setPrefs({ ...prefs, ...patch });
    setBusyKey(key); setError(''); setNote('');
    try {
      const d = await apiFetch('/api/notifications/preferences', { method: 'PUT', body: JSON.stringify(patch) });
      setPrefs(d?.prefs || { ...before, ...patch });
    } catch (e) {
      setPrefs(before);
      setError(userMessage(e, 'Could not save that setting.'));
    } finally {
      setBusyKey('');
    }
  };

  const quietOn = prefs?.quiet_start != null && prefs?.quiet_end != null;
  const browserTz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return ''; } })();
  const zone = prefs?.timezone || browserTz || defaultTz;

  const toggleQuiet = () => save(quietOn
    ? { quiet_start: null, quiet_end: null }
    : { quiet_start: 22 * 60, quiet_end: 7 * 60, timezone: prefs?.timezone || browserTz || null }, 'quiet');

  const sendTest = async () => {
    setBusyKey('test'); setError(''); setNote('');
    try {
      const r = await apiPost('/api/notifications/push/test', {});
      setNote(r?.pushed
        ? 'Test sent. If this tab is open you will see it in the app; otherwise check your device notifications.'
        : r?.reason === 'no-devices'
          ? 'Saved in your notifications, but no device is registered yet. Turn push on first.'
          : 'Saved in your notifications. Push was not delivered (check the switches above).');
    } catch (e) {
      setError(userMessage(e, 'Could not send a test notification.'));
    } finally {
      setBusyKey('');
    }
  };

  const canToggle = push.supported && push.serverReady !== false && !push.installRequired;
  const masterOn = push.subscribed && prefs?.push_enabled !== false;

  return (
    <section className="pref-section" aria-labelledby="pref-push-title">
      <div className="pref-section-head">
        <span className="pref-section-icon" aria-hidden="true"><Icon name="notifications" /></span>
        <div className="pref-section-copy">
          <h2 id="pref-push-title">Push notifications</h2>
          <p>{statusText(push)}</p>
        </div>
      </div>

      <div className="pref-section-body">
        <ul className="pref-reminder-list">
          <li className="pref-action-row">
            <div className="pref-action-copy">
              <span className="pref-action-title" id="push-device">Notifications on this device</span>
              <span className="pref-action-desc">Your browser asks for permission only after you turn this on.</span>
            </div>
            <div className="pref-reminder-controls">
              <button type="button" role="switch" aria-checked={push.subscribed} aria-labelledby="push-device"
                disabled={!canToggle || push.busy || (push.permission === 'denied' && !push.subscribed)}
                className={`pref-switch${push.subscribed ? ' is-on' : ''}`}
                onClick={push.subscribed ? push.disable : push.enable}>
                <span className="pref-switch-thumb" />
              </button>
            </div>
          </li>
        </ul>
        {push.error && <p className="pref-field-help pref-reminder-error" role="alert">{push.error}</p>}

        {prefs && (
          <>
            <ul className="pref-reminder-list">
              {ROWS.map((row) => {
                const on = Boolean(prefs[row.key]);
                return (
                  <li key={row.key} className="pref-action-row">
                    <div className="pref-action-copy">
                      <span className="pref-action-title" id={`push-${row.key}`}>{row.title}</span>
                      <span className="pref-action-desc">{row.desc}</span>
                    </div>
                    <div className="pref-reminder-controls">
                      <button type="button" role="switch" aria-checked={on} aria-labelledby={`push-${row.key}`}
                        disabled={busyKey === row.key}
                        className={`pref-switch${on ? ' is-on' : ''}`} onClick={() => save({ [row.key]: !on }, row.key)}>
                        <span className="pref-switch-thumb" />
                      </button>
                    </div>
                  </li>
                );
              })}
              <li className="pref-action-row">
                <div className="pref-action-copy">
                  <span className="pref-action-title" id="push-quiet">Quiet hours</span>
                  <span className="pref-action-desc">
                    No push alerts in this window{zone ? ` (${zone.replace('_', ' ')})` : ''}. They still appear in your notifications.
                  </span>
                </div>
                <div className="pref-reminder-controls">
                  <button type="button" role="switch" aria-checked={quietOn} aria-labelledby="push-quiet"
                    disabled={busyKey === 'quiet'}
                    className={`pref-switch${quietOn ? ' is-on' : ''}`} onClick={toggleQuiet}>
                    <span className="pref-switch-thumb" />
                  </button>
                </div>
              </li>
            </ul>

            {quietOn && (
              <div className="pref-inline-row">
                <label className="pref-field">
                  <span className="pref-field-label">From</span>
                  <input type="time" value={toTime(prefs.quiet_start)} disabled={busyKey === 'quiet_start'}
                    onChange={(e) => { const m = toMinutes(e.target.value); if (m != null) save({ quiet_start: m }, 'quiet_start'); }} />
                </label>
                <label className="pref-field">
                  <span className="pref-field-label">Until</span>
                  <input type="time" value={toTime(prefs.quiet_end)} disabled={busyKey === 'quiet_end'}
                    onChange={(e) => { const m = toMinutes(e.target.value); if (m != null) save({ quiet_end: m }, 'quiet_end'); }} />
                </label>
              </div>
            )}

            <div className="pref-reminder-controls">
              <button type="button" className="pref-reminder-test" onClick={sendTest}
                disabled={busyKey === 'test' || !masterOn}>
                Send a test notification
              </button>
            </div>
          </>
        )}

        {note && <p className="pref-field-help" role="status">{note}</p>}
        {error && <p className="pref-field-help pref-reminder-error" role="alert">{error}</p>}
        <p className="pref-field-help">Push text is kept generic (for example “You have a new reminder”) so nothing about your health appears on a lock screen.</p>
      </div>
    </section>
  );
}
