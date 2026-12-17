import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { apiPost, apiPatch } from '../../../../../lib/apiClient.js';
import VerificationLayout from '../components/VerificationLayout.jsx';
import { userMessage } from '../../../../../lib/errorMessages.js';

// CHECK YOUR EMAIL — shown after register or when an unverified user signs in.
// Resend link, change email, back to sign in. Unverified users cannot proceed.
const CheckEmail = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || '');
  const [devLink, setDevLink] = useState(location.state?.devLink || null);
  const [deliveryToken, setDeliveryToken] = useState(location.state?.deliveryToken || null);
  const [deliveryStatus, setDeliveryStatus] = useState(location.state?.deliveryStatus || 'idle');
  const [cooldown, setCooldown] = useState(location.state?.deliveryStatus ? 30 : 0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [changing, setChanging] = useState(false);
  const [password, setPassword] = useState('');
  const [newEmail, setNewEmail] = useState('');

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const isProd = import.meta.env.PROD;

  useEffect(() => {
    if (!cooldown) return;
    const timer = setTimeout(() => setCooldown((value) => Math.max(0, value - 1)), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    if (!deliveryToken) return;
    let cancelled = false;
    let timer;
    const deadline = Date.now() + 120000;
    const poll = async () => {
      try {
        const data = await apiPost('/api/auth/verification-delivery', { token: deliveryToken }, { skipAuthRedirect: true });
        if (cancelled) return;
        if (data.status === 'delivered' || data.status === 'failed') {
          setDeliveryStatus(data.status);
          return;
        }
        if (Date.now() >= deadline) { setDeliveryStatus('unconfirmed'); return; }
        setDeliveryStatus(data.status === 'delayed' ? 'delayed' : 'waiting');
        timer = setTimeout(poll, 5000);
      } catch {
        if (!cancelled) setDeliveryStatus('unconfirmed');
      }
    };
    poll();
    return () => { cancelled = true; clearTimeout(timer); };
  }, [deliveryToken]);

  const applyDelivery = (data) => {
    setDeliveryToken(data.deliveryToken || null);
    setDeliveryStatus(data.deliveryStatus || 'requested');
    setCooldown(30);
    setDevLink(data.devVerificationLink || null);
  };
  const waiting = busy || deliveryStatus === 'waiting' || deliveryStatus === 'delayed' || (deliveryStatus === 'accepted' && Boolean(deliveryToken));
  const deliveryMessage = busy ? 'Sending verification email…' : {
    accepted: deliveryToken ? 'Waiting for delivery confirmation…' : 'Email accepted for sending. Delivery is not confirmed. Check your inbox and spam folder.',
    waiting: 'Waiting for delivery confirmation…',
    delayed: 'Your email provider has delayed delivery. We’re still checking…',
    delivered: 'Delivered to your email provider. Check your inbox or spam folder.',
    failed: 'Couldn’t send or deliver your verification email. Check the address and try again.',
    unconfirmed: 'Delivery hasn’t been confirmed yet. Check your inbox and spam folder before requesting another email.',
    requested: 'If this account needs verification, an email was requested. Check your inbox.',
  }[deliveryStatus];

  const resend = async () => {
    if (busy || cooldown > 0) return;
    const trimmed = email.trim();
    if (!trimmed) { setError('Enter your email address first.'); return; }
    if (!EMAIL_RE.test(trimmed)) { setError('Enter a valid email address.'); return; }
    if (trimmed !== email) setEmail(trimmed);
    setDeliveryToken(null); setDeliveryStatus('idle');
    setBusy(true); setError('');
    try {
      const data = await apiPost('/api/auth/send-verification', { email: trimmed });
      applyDelivery(data);
    } catch (e) {
      setError(userMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const changeEmail = async (e) => {
    e.preventDefault();
    if (busy) return;
    const cur = email.trim();
    const next = newEmail.trim();
    if (!EMAIL_RE.test(cur)) { setError('Current email looks invalid.'); return; }
    if (!EMAIL_RE.test(next)) { setError('Enter a valid new email address.'); return; }
    if (next.toLowerCase() === cur.toLowerCase()) { setError('New email must be different.'); return; }
    if (!password) { setError('Enter your current password.'); return; }
    setDeliveryToken(null); setDeliveryStatus('idle');
    setBusy(true); setError('');
    try {
      const data = await apiPatch('/api/auth/change-email', { email: cur, password, newEmail: next });
      setEmail(data.email);
      setChanging(false); setPassword(''); setNewEmail('');
      applyDelivery(data);
    } catch (err) {
      setError(userMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <VerificationLayout>
          <div className="auth-badge-icon">
            <span className="material-symbols-outlined" aria-hidden="true">mark_email_unread</span>
          </div>
          <h1 className="auth-title">Check your email</h1>
          <p className="auth-sub" style={{ marginBottom: 4 }}>We sent a verification link to</p>
          <p className="auth-highlight" style={{ margin: '0 0 24px', fontSize: 15 }}>{email || 'your inbox'}</p>
          {!location.state?.email && (
            <input type="email" aria-label="Account email" placeholder="Enter your account email"
              value={email} onChange={(e) => setEmail(e.target.value)}
              className="auth-input" style={{ marginBottom: 16 }} />
          )}

          {error && <p className="auth-alert" style={{ marginBottom: 16, textAlign: 'left' }}>{error}</p>}
          {deliveryMessage && (
            <div role="status" aria-live="polite" className={`auth-alert ${deliveryStatus === 'failed' ? '' : 'auth-alert--info'}`} style={{ marginBottom: 16, flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              {waiting && <span aria-hidden="true" className="auth-spinner" style={{ color: 'var(--accent)' }} />}
              {!busy && deliveryStatus === 'delivered' && <span aria-hidden="true" className="material-symbols-outlined" style={{ color: 'var(--accent)' }}>check_circle</span>}
              {deliveryMessage}
            </div>
          )}

          {!isProd && devLink && (
            <a href={devLink} className="auth-alert auth-alert--info" style={{ marginBottom: 16, borderStyle: 'dashed', justifyContent: 'center' }}>
              Dev mode: open verification link →
            </a>
          )}

          <button onClick={() => navigate('/login')} className="auth-btn auth-btn--ghost">
            <span className="material-symbols-outlined" aria-hidden="true">arrow_back</span>
            Back to sign in
          </button>

          {!changing ? (
            <div style={{ marginTop: 24, display: 'grid', gap: 10, color: '#a3a3a3', fontSize: 14 }}>
              <p style={{ margin: 0 }}>Didn&apos;t receive it?{' '}
                <button onClick={resend} disabled={busy || cooldown > 0} className="auth-link">
                  {busy ? 'Sending...' : cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend verification email'}
                </button>
              </p>
              <p style={{ margin: 0 }}>Wrong email?{' '}
                <button onClick={() => setChanging(true)} className="auth-link">
                  Change email address
                </button>
              </p>
            </div>
          ) : (
            <form onSubmit={changeEmail} className="auth-form" style={{ marginTop: 20, textAlign: 'left' }}>
              <input type="password" required placeholder="Current password" value={password} onChange={(e) => setPassword(e.target.value)}
                 className="auth-input" />
              <input type="email" required placeholder="New email address" value={newEmail} onChange={(e) => setNewEmail(e.target.value)}
                 className="auth-input" />
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" onClick={() => setChanging(false)} className="auth-btn auth-btn--ghost">Cancel</button>
                <button type="submit" disabled={busy} className="auth-btn auth-btn--primary">
                  {busy ? 'Saving...' : 'Update'}
                </button>
              </div>
            </form>
          )}
    </VerificationLayout>
  );
};

export default CheckEmail;
