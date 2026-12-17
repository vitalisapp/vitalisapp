import React, { useState } from 'react';
import SeasonalLogo from '../../../../seasonal/SeasonalLogo.jsx';
import { Link, useNavigate } from 'react-router-dom';
import { useRegister } from '../hooks/useRegister.js';
import { useAccessInvite } from '../hooks/useAccessInvite.js';
import { TermsOfUseModal, PrivacyPolicyModal } from '../components/LegalModals.jsx';
import NetworkNotice from '../../VerifyEmail/components/NetworkNotice.jsx';
import { SMS_SENDER_ID } from '../../../../../app/config/env.js';
import { livePhoneError } from '../../../../../lib/phone.js';
import { getPasswordStrength, MIN_LENGTH } from '../../../../../lib/passwordPolicy.js';
import PasswordChecklist from '../../../../../components/password/PasswordChecklist.jsx';
import GoogleMark from '../../components/GoogleMark.jsx';
import '../../auth.css';

const VisibilityToggle = ({ visible = undefined, onToggle = undefined, label = undefined }) => (
  <button type="button" onClick={onToggle} aria-label={label} className="auth-icon-btn">
    <span className="material-symbols-outlined">{visible ? 'visibility_off' : 'visibility'}</span>
  </button>
);

// Dark field matching Login's sign-in inputs (the auth card is always dark).
const Field = ({ id = undefined, label = undefined, icon = undefined, error = undefined, rightElement = undefined, focusedId = undefined, setFocusedId = undefined, ...props }) => {
  const isFocused = focusedId === id;
  return (
    <div className="auth-field">
      <label htmlFor={id} className={`auth-label${isFocused ? ' is-focused' : ''}`} style={{ justifyContent: 'flex-start' }}>
        {label}{props.required && <span className="req">*</span>}
      </label>
      <div className="auth-input-wrap">
        {icon && (
          <span className="material-symbols-outlined auth-input-icon" aria-hidden="true" style={error ? { color: '#f87171' } : undefined}>
            {icon}
          </span>
        )}
        <input
          id={id}
          onFocus={() => setFocusedId(id)}
          onBlur={() => setFocusedId('')}
          aria-invalid={error ? true : undefined}
          className={`auth-input${icon ? ' auth-input--icon' : ''}${rightElement ? ' auth-input--end' : ''}${error ? ' auth-input--invalid' : ''}`}
          {...props}
        />
        {rightElement && <div className="auth-input-end">{rightElement}</div>}
      </div>
      {error && <p className="auth-field-error">{error}</p>}
    </div>
  );
};

const Register = () => {
  const [formData, setFormData] = useState({
    name:     '',
    email:    '',
    password: '',
    confirm:  '',
    agreed:   false,
    verificationMethod: 'email',
    phone:    '',
  });
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [focused, setFocused] = useState('');
  const [legalView, setLegalView] = useState(null); // 'terms' | 'privacy' | null

  const navigate = useNavigate();
  const { loading, error, clearError, handleRegister, signupWithGoogle, googleEnabled } = useRegister();
  const { invite } = useAccessInvite();

  const filledFields = [formData.name, formData.email, formData.password, formData.confirm, formData.verificationMethod === 'sms' ? formData.phone : true].filter(Boolean).length;
  const totalFields  = formData.verificationMethod === 'sms' ? 5 : 4;
  const progressPct  = Math.round((filledFields / totalFields) * 100);

  const setVerificationMethod = (method) => {
    if (error) clearError();
    setFormData((prev) => ({ ...prev, verificationMethod: method }));
  };

  const mismatch = formData.confirm.length > 0 && formData.password !== formData.confirm;
  const strength = getPasswordStrength(formData.password);

  const update = (field) => (e) => {
    if (error) clearError();
    setFormData({ ...formData, [field]: e.target.value });
  };


  return (
    <div data-theme="dark" className="auth">
      <div className="auth__photo" aria-hidden="true" />
      <div className="auth__shade" aria-hidden="true" />

      <button type="button" onClick={() => navigate('/')} className="auth__back">
        <span className="material-symbols-outlined" aria-hidden="true">arrow_back</span>
        Back to home
      </button>

      <div className="auth__grid">
        {/* Hero (desktop) */}
        <div className="auth-hero">
          <span className="auth-hero__eyebrow">AI-powered fitness &amp; nutrition</span>
          <h1 className="auth-hero__title">
            Build<br />
            your<br />
            <em>athlete</em><br />
            profile.
          </h1>
          <p className="auth-hero__lead">
            Create your account, then optionally set your goal and body profile. Log training, nutrition, and activity manually.
          </p>
        </div>

        {/* Form card */}
        <div className="auth__panel">
          <div className="auth-card">
            <div className="auth-brand">
              <SeasonalLogo alt="Vitalis logo" className="auth-brand__logo" />
              Vitalis
            </div>

            <div className="auth-progress">
              <div className="auth-progress__row">
                <span>Profile setup</span>
                <strong>{progressPct}%</strong>
              </div>
              <div className="auth-progress__track">
                <div className="auth-progress__bar" style={{ width: `${progressPct}%` }} />
              </div>
            </div>

            <h2 className="auth-title">Create your account</h2>
            <p className="auth-sub">Step 1 of onboarding — you can set your goal and body profile next (optional).</p>

            {invite?.valid && invite.kind !== 'link' && (
              <div className="auth-alert auth-alert--accent" role="status" style={{ marginBottom: 18 }}>
                <span className="material-symbols-outlined" aria-hidden="true">qr_code_2</span>
                <span>
                  You&apos;re joining through <strong>{invite.label}</strong>.
                  {invite.description ? <span style={{ display: 'block', color: '#a3a3a3' }}>{invite.description}</span> : null}
                </span>
              </div>
            )}
            {invite && !invite.valid && (invite.reason === 'expired' || invite.reason === 'disabled') && (
              <div className="auth-alert auth-alert--info" role="status" style={{ marginBottom: 18 }}>
                <span className="material-symbols-outlined" aria-hidden="true">info</span>
                <span>
                  This invite QR{invite.label ? ` for ${invite.label}` : ''} is {invite.reason === 'expired' ? 'no longer valid (expired)' : 'turned off'}. You can still create an account normally.
                </span>
              </div>
            )}

            <form onSubmit={(e) => handleRegister(e, formData)} noValidate={false} className="auth-form">
              {error && (
                <div role="alert" className="auth-alert">
                  <span className="material-symbols-outlined" aria-hidden="true">error</span>
                  <span>{error}</span>
                </div>
              )}

              <Field
                id="register-name"
                label="Full name"
                icon="person"
                type="text"
                placeholder="Your name"
                required
                disabled={loading}
                value={formData.name}
                onChange={update('name')}
                autoComplete="name"
                focusedId={focused}
                setFocusedId={setFocused}
              />

              {/* Verification method */}
              <div className="auth-field">
                <p className="auth-label" style={{ margin: 0 }}>Verify with</p>
                <div role="group" aria-label="Verification method" className="auth-segment">
                  {[
                    { value: 'email', label: 'Email', icon: 'mail' },
                    { value: 'sms', label: 'SMS', icon: 'smartphone' },
                  ].map((option) => {
                    const active = formData.verificationMethod === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={active}
                        disabled={loading}
                        onClick={() => setVerificationMethod(option.value)}
                      >
                        <span aria-hidden="true" className="material-symbols-outlined">
                          {active ? 'check_circle' : option.icon}
                        </span>
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <Field
                id="register-email"
                label="Email address"
                icon="mail"
                type="email"
                placeholder="you@example.com"
                required
                disabled={loading}
                value={formData.email}
                onChange={update('email')}
                autoComplete="email"
                focusedId={focused}
                setFocusedId={setFocused}
              />

              {/* Phone (SMS verification) */}
              {formData.verificationMethod === 'sms' && (
                <div>
                  <Field
                    id="register-phone"
                    label="Mobile number"
                    icon="smartphone"
                    type="tel"
                    inputMode="tel"
                    placeholder="09XXXXXXXXX"
                    required
                    disabled={loading}
                    value={formData.phone}
                    onChange={update('phone')}
                    error={livePhoneError(formData.phone) || undefined}
                    autoComplete="tel"
                    focusedId={focused}
                    setFocusedId={setFocused}
                  />
                  <NetworkNotice senderId={SMS_SENDER_ID} className="mt-2.5" />
                </div>
              )}

              {/* Password */}
              <div className="auth-field">
                <Field
                  id="register-password"
                  label="Password"
                  icon="lock"
                  type={showPw ? 'text' : 'password'}
                  placeholder={`Min. ${MIN_LENGTH} characters`}
                  required
                  minLength={MIN_LENGTH}
                  disabled={loading}
                  value={formData.password}
                  onChange={update('password')}
                  autoComplete="new-password"
                  focusedId={focused}
                  setFocusedId={setFocused}
                  rightElement={<VisibilityToggle visible={showPw} onToggle={() => setShowPw((v) => !v)} label={showPw ? 'Hide password' : 'Show password'} />}
                />
                {strength && (
                  <div className="auth-meter">
                    <div className="auth-meter__track">
                      <div className="auth-meter__bar" style={{ width: strength.pct, background: strength.color }} />
                    </div>
                    <p className="auth-meter__label" style={{ color: strength.color }}>{strength.label}</p>
                  </div>
                )}
                <PasswordChecklist password={formData.password} id="register-password-rules" />
              </div>

              <Field
                id="register-confirm"
                label="Confirm password"
                icon="lock_reset"
                type={showConfirm ? 'text' : 'password'}
                placeholder="Repeat your password"
                required
                disabled={loading}
                value={formData.confirm}
                onChange={update('confirm')}
                autoComplete="new-password"
                error={mismatch ? 'Passwords do not match' : undefined}
                focusedId={focused}
                setFocusedId={setFocused}
                rightElement={<VisibilityToggle visible={showConfirm} onToggle={() => setShowConfirm((v) => !v)} label={showConfirm ? 'Hide password' : 'Show password'} />}
              />

              {/* Terms */}
              <div className="auth-check">
                <input
                  id="register-agree"
                  type="checkbox"
                  required
                  disabled={loading}
                  checked={formData.agreed}
                  onChange={(e) => { if (error) clearError(); setFormData({ ...formData, agreed: e.target.checked }); }}
                />
                <label htmlFor="register-agree">
                  I agree to the{' '}
                  <button type="button" onClick={() => setLegalView('terms')} className="auth-link">
                    Terms of Use
                  </button>
                  {' '}and{' '}
                  <button type="button" onClick={() => setLegalView('privacy')} className="auth-link">
                    Privacy Policy
                  </button>
                </label>
              </div>

              <button className="auth-btn auth-btn--primary" type="submit" disabled={loading || mismatch} style={{ marginTop: 4 }}>
                {loading ? (
                  <><span className="auth-spinner" /> Creating account...</>
                ) : (
                  <>Create account <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span></>
                )}
              </button>
            </form>

            <div className="auth-divider" style={{ margin: '18px 0' }}>or</div>

            <button
              type="button"
              onClick={() => signupWithGoogle()}
              disabled={loading || !googleEnabled}
              title={!googleEnabled ? 'Google sign-up is unavailable right now' : 'Sign up with Google'}
              className="auth-btn auth-btn--ghost"
            >
              <GoogleMark />
              {loading ? 'Working...' : 'Sign up with Google'}
            </button>

            <div className="auth-footer">
              Already have an account?
              <Link className="auth-link v-touch-target" to="/login">Sign in</Link>
            </div>
          </div>
        </div>
      </div>

      <TermsOfUseModal isOpen={legalView === 'terms'} onClose={() => setLegalView(null)} />
      <PrivacyPolicyModal isOpen={legalView === 'privacy'} onClose={() => setLegalView(null)} />
    </div>
  );
};

export default Register;
