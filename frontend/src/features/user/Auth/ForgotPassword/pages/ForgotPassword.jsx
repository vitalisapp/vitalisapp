import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiPost } from '../../../../../lib/apiClient.js';
import { checkPassword, getPasswordStrength, MIN_LENGTH } from '../../../../../lib/passwordPolicy.js';
import PasswordChecklist from '../../../../../components/password/PasswordChecklist.jsx';
import { userMessage } from '../../../../../lib/errorMessages.js';
import '../../auth.css';

const post = async (url, body) => apiPost(url, body, { skipAuthRedirect: true });

const STEPS = ['Email', 'Verify', 'Reset'];

const StepBar = ({ current = undefined }) => (
  <div className="auth-steps">
    {STEPS.map((label, i) => {
      const done   = i < current;
      const active = i === current;
      return (
        <React.Fragment key={label}>
          <div className={`auth-step${done ? ' is-done' : ''}${active ? ' is-active' : ''}`}>
            <span className="auth-step__dot">
              {done ? <span className="material-symbols-outlined" style={{ fontSize: 15 }} aria-hidden="true">check</span> : i + 1}
            </span>
            {label}
          </div>
          {i < STEPS.length - 1 && (
            <div className={`auth-step__line${i < current ? ' is-done' : ''}`} />
          )}
        </React.Fragment>
      );
    })}
  </div>
);

const OtpInput = ({ value = undefined, onChange = undefined }) => {
  const inputs = useRef([]);
  const digits = String(value || '').split('');

  const handleKey = (e, i) => {
    if (e.key === 'Backspace') {
      const next = digits.map((d, idx) => idx === i ? '' : d);
      onChange(next.join(''));
      if (i > 0 && !digits[i]) inputs.current[i - 1]?.focus();
    }
  };

  const handleChange = (e, i) => {
    const val  = e.target.value.replace(/\D/g, '').slice(-1);
    const next = digits.map((d, idx) => idx === i ? val : d);
    while (next.length < 6) next.push('');
    onChange(next.join(''));
    if (val && i < 5) inputs.current[i + 1]?.focus();
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    onChange(pasted.padEnd(6, '').slice(0, 6));
    inputs.current[Math.min(pasted.length, 5)]?.focus();
  };


  return (
    <div className="auth-otp" role="group" aria-label="6-digit verification code">
      {Array.from({ length: 6 }).map((_, i) => (
        <input
          key={i}
          ref={(el) => { inputs.current[i] = el; }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          aria-label={`Digit ${i + 1} of 6`}
          value={digits[i] || ''}
          onChange={e => handleChange(e, i)}
          onKeyDown={e => handleKey(e, i)}
          onPaste={handlePaste}
          className={digits[i] ? 'is-filled' : undefined}
        />
      ))}
    </div>
  );
};

const ErrorBox = ({ msg = undefined }) => (
  <div className="auth-alert" role="alert">
    <span className="material-symbols-outlined" aria-hidden="true">error</span>
    <span>{msg}</span>
  </div>
);

const SubmitBtn = ({ loading = undefined, label = undefined, disabled = false }) => (
  <button type="submit" disabled={loading || disabled} className="auth-btn auth-btn--primary">
    {loading ? (
      <><span className="auth-spinner" /> Processing...</>
    ) : (
      <>{label} <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span></>
    )}
  </button>
);

const ForgotPassword = () => {
  const navigate = useNavigate();

  const [step,        setStep]        = useState(0);
  const [email,       setEmail]       = useState('');
  const [otp,         setOtp]         = useState('');
  const [resetToken,  setResetToken]  = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPw,   setConfirmPw]   = useState('');
  const [showPw,      setShowPw]      = useState(false);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  const [focused,     setFocused]     = useState('');
  const [done,        setDone]        = useState(false);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer(r => r - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  const clearError = () => setError('');

  const handleSendOtp = async (e) => {
    e.preventDefault();
    const trimmedEmail = String(email || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) { setError('Enter a valid email address.'); return; }
    setLoading(true); clearError();
    try {
      await post('/api/forgot-password/send-otp', { email: trimmedEmail });
      setStep(1);
      setResendTimer(60);
    } catch (err) {
      setError(userMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (String(otp || '').replace(/\D/g, '').length < 6) return setError('Enter the full 6-digit code.');
    setLoading(true); clearError();
    try {
      const data = await post('/api/forgot-password/verify-otp', { email: String(email || '').trim(), otp: String(otp || '').replace(/\D/g, '') });
      setResetToken(data.resetToken);
      setStep(2);
    } catch (err) {
      setError(userMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendTimer > 0) return;
    setLoading(true); clearError();
    try {
      await post('/api/forgot-password/send-otp', { email: String(email || '').trim() });
      setOtp('');
      setResendTimer(60);
    } catch (err) {
      setError(userMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPw) return setError('Passwords do not match.');
    const policy = checkPassword(newPassword);
    if (!policy.ok) return setError(policy.message);
    setLoading(true); clearError();
    try {
      await post('/api/forgot-password/reset-password', { email: String(email || '').trim(), resetToken, newPassword });
      setDone(true);
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setError(userMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const pwStrength = getPasswordStrength(newPassword);

  return (
    <div data-theme="dark" className="auth">
      <div className="auth__photo" aria-hidden="true" />
      <div className="auth__shade" aria-hidden="true" style={{ background: 'rgba(10, 10, 10, 0.84)' }} />

      <div className="auth__panel" style={{ width: '100%', padding: '40px 20px' }}>

        {done ? (
          <div className="auth-card auth-card--center">
            <div className="auth-badge-icon">
              <span className="material-symbols-outlined" aria-hidden="true">check</span>
            </div>
            <h2 className="auth-title">Password updated</h2>
            <p className="auth-sub" style={{ marginBottom: 8 }}>
              Your credentials have been updated. Redirecting to login...
            </p>
            <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginTop: 16 }}>
              {[0, 1, 2].map(i => (
                <div key={i} className="animate-pulse" style={{ width: 6, height: 6, borderRadius: 999, background: 'rgba(34,197,94,0.6)', animationDelay: `${i * 0.2}s` }} />
              ))}
            </div>
          </div>
        ) : (

        <div className="auth-card">
          <div className="auth-brand">
            <span className="auth-brand__mark">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
                <path d="M3 12h3l3-8 4 16 3-10 2 2h3" stroke="var(--text-inverse)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
            Vitalis
          </div>

          <StepBar current={step} />

          {step === 0 && (
            <>
              <h2 className="auth-title">Reset your password</h2>
              <p className="auth-sub">
                Enter the email linked to your account. We&apos;ll send you a 6-digit verification code.
              </p>
              <form onSubmit={handleSendOtp} className="auth-form">
                {error && <ErrorBox msg={error} />}
                <div className="auth-field">
                  <label htmlFor="fp-email" className={`auth-label${focused === 'email' ? ' is-focused' : ''}`}>
                    Email address
                  </label>
                  <div className="auth-input-wrap">
                    <span className="material-symbols-outlined auth-input-icon" aria-hidden="true">mail</span>
                    <input
                      id="fp-email"
                      type="email" required
                      placeholder="you@example.com"
                      value={email}
                      onChange={e => { setEmail(e.target.value); clearError(); }}
                      onFocus={() => setFocused('email')}
                      onBlur={() => setFocused('')}
                      className="auth-input auth-input--icon"
                    />
                  </div>
                </div>
                <SubmitBtn loading={loading} label="Send verification code" />
              </form>
            </>
          )}

          {step === 1 && (
            <>
              <h2 className="auth-title">Check your email</h2>
              <p className="auth-sub" style={{ marginBottom: 4 }}>A 6-digit code was sent to</p>
              <p className="auth-highlight" style={{ margin: '0 0 24px', fontSize: 14 }}>{email}</p>
              <form onSubmit={handleVerifyOtp} className="auth-form">
                {error && <ErrorBox msg={error} />}
                <div className="auth-field">
                  <span className="auth-label">Verification code</span>
                  <OtpInput value={otp} onChange={v => { setOtp(v); clearError(); }} />
                </div>
                <div className="auth-row">
                  <span>Didn&apos;t receive it?</span>
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={resendTimer > 0 || loading}
                    className="auth-link auth-link--sm"
                  >
                    {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend code'}
                  </button>
                </div>
                <SubmitBtn loading={loading} label="Verify code" disabled={otp.replace(/\D/g, '').length < 6} />
              </form>
              <button
                type="button"
                onClick={() => { setStep(0); setOtp(''); clearError(); }}
                className="auth-btn auth-btn--ghost"
                style={{ marginTop: 12 }}
              >
                Use a different email
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="auth-title">Create a new password</h2>
              <p className="auth-sub">
                Choose a strong password for your Vitalis account.
              </p>
              <form onSubmit={handleReset} className="auth-form">
                {error && <ErrorBox msg={error} />}

                <div className="auth-field">
                  <label htmlFor="fp-newpw" className={`auth-label${focused === 'newpw' ? ' is-focused' : ''}`}>
                    New password
                  </label>
                  <div className="auth-input-wrap">
                    <span className="material-symbols-outlined auth-input-icon" aria-hidden="true">lock</span>
                    <input
                      id="fp-newpw"
                      type={showPw ? 'text' : 'password'}
                      required minLength={MIN_LENGTH}
                      placeholder={`Min. ${MIN_LENGTH} characters`}
                      value={newPassword}
                      onChange={e => { setNewPassword(e.target.value); clearError(); }}
                      onFocus={() => setFocused('newpw')}
                      onBlur={() => setFocused('')}
                      className="auth-input auth-input--icon auth-input--end"
                    />
                    <div className="auth-input-end">
                      <button
                        type="button"
                        onClick={() => setShowPw(s => !s)}
                        aria-label={showPw ? 'Hide password' : 'Show password'}
                        className="auth-icon-btn"
                      >
                        <span className="material-symbols-outlined">{showPw ? 'visibility_off' : 'visibility'}</span>
                      </button>
                    </div>
                  </div>
                  {pwStrength && (
                    <div className="auth-meter">
                      <div className="auth-meter__track">
                        <div className="auth-meter__bar" style={{ width: pwStrength.pct, background: pwStrength.color }} />
                      </div>
                      <p className="auth-meter__label" style={{ color: pwStrength.color }}>{pwStrength.label}</p>
                    </div>
                  )}
                  <PasswordChecklist password={newPassword} />
                </div>

                <div className="auth-field">
                  <label htmlFor="fp-confirmpw" className={`auth-label${focused === 'confirmpw' ? ' is-focused' : ''}`}>
                    Confirm password
                  </label>
                  <div className="auth-input-wrap">
                    <span className="material-symbols-outlined auth-input-icon" aria-hidden="true">lock_reset</span>
                    <input
                      id="fp-confirmpw"
                      type="password" required
                      placeholder="Repeat your password"
                      value={confirmPw}
                      onChange={e => { setConfirmPw(e.target.value); clearError(); }}
                      onFocus={() => setFocused('confirmpw')}
                      onBlur={() => setFocused('')}
                      className={`auth-input auth-input--icon${confirmPw && newPassword !== confirmPw ? ' auth-input--invalid' : ''}`}
                    />
                  </div>
                  {confirmPw && newPassword !== confirmPw && (
                    <p className="auth-field-error">Passwords do not match</p>
                  )}
                </div>

                <SubmitBtn loading={loading} label="Update password" disabled={newPassword !== confirmPw || !newPassword} />
              </form>
            </>
          )}

          <div className="auth-footer">
            Remember it?
            <Link to="/login" className="auth-link v-touch-target">Sign in</Link>
          </div>
        </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
