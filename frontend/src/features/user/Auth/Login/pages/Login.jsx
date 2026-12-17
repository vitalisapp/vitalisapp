import React, { useState } from 'react';
import SeasonalLogo from '../../../../seasonal/SeasonalLogo.jsx';
import { Link, useNavigate } from 'react-router-dom';
import { useLogin } from '../hooks/useLogin.js';
import { GOOGLE_CLIENT_ID } from '../../../../../app/config/env.js';
import GoogleMark from '../../components/GoogleMark.jsx';
import '../../auth.css';

const Login = () => {
  const navigate = useNavigate();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPw,   setShowPw]   = useState(false);
  const [focused,  setFocused]  = useState('');

  const { error, loading, handleSubmit, loginWithGoogle, deactivated, reactivating, handleReactivate } = useLogin();
  const googleEnabled = !!GOOGLE_CLIENT_ID;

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
            Train<br />
            harder.<br />
            <em>Recover</em><br />
            smarter.
          </h1>
          <p className="auth-hero__lead">
            Manual training, nutrition, and activity logging with AI insights from your own data.
          </p>
          <div className="auth-hero__stats">
            <div className="auth-hero__stat">
              <strong>6</strong>
              <span>Modules</span>
            </div>
            <div className="auth-hero__stat">
              <strong>100%</strong>
              <span>Manual-first</span>
            </div>
          </div>
        </div>

        {/* Form card */}
        <div className="auth__panel">
          <div className="auth-card">
            <div className="auth-brand">
              <SeasonalLogo alt="Vitalis logo" className="auth-brand__logo" />
              Vitalis
            </div>

            <h2 className="auth-title">Welcome back</h2>
            <p className="auth-sub">Sign in to continue your training.</p>

            <form onSubmit={(e) => handleSubmit(e, { email, password })} className="auth-form">
              {deactivated && (
                <div className="auth-alert auth-alert--warn" style={{ flexDirection: 'column', gap: 12 }}>
                  <div>
                    <strong style={{ display: 'block', marginBottom: 2 }}>Account deactivated — your data is safe</strong>
                    <span style={{ color: '#a3a3a3' }}>Reactivating restores full access with an immediate sign-in.</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleReactivate}
                    disabled={reactivating || loading}
                    className="auth-btn auth-btn--primary"
                  >
                    {reactivating ? (
                      <><span className="auth-spinner" /> Reactivating...</>
                    ) : (
                      'Reactivate my account'
                    )}
                  </button>
                </div>
              )}
              {error && (
                <div className="auth-alert" role="alert">
                  <span className="material-symbols-outlined" aria-hidden="true">error</span>
                  <span>{error}</span>
                </div>
              )}

              <div className="auth-field">
                <label htmlFor="login-email" className={`auth-label${focused === 'email' ? ' is-focused' : ''}`}>
                  Email address
                </label>
                <div className="auth-input-wrap">
                  <span className="material-symbols-outlined auth-input-icon" aria-hidden="true">mail</span>
                  <input
                    id="login-email"
                    type="email"
                    className="auth-input auth-input--icon"
                    placeholder="you@example.com"
                    required
                    disabled={loading}
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    onFocus={() => setFocused('email')}
                    onBlur={() => setFocused('')}
                  />
                </div>
              </div>

              <div className="auth-field">
                <div className={`auth-label${focused === 'password' ? ' is-focused' : ''}`}>
                  <label htmlFor="login-password">Password</label>
                </div>
                <div className="auth-input-wrap">
                  <span className="material-symbols-outlined auth-input-icon" aria-hidden="true">lock</span>
                  <input
                    id="login-password"
                    type={showPw ? 'text' : 'password'}
                    className="auth-input auth-input--icon auth-input--end"
                    placeholder="Enter your password"
                    required
                    disabled={loading}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    onFocus={() => setFocused('password')}
                    onBlur={() => setFocused('')}
                  />
                  <div className="auth-input-end">
                    <button
                      type="button"
                      onClick={() => setShowPw(v => !v)}
                      disabled={loading}
                      aria-label={showPw ? 'Hide password' : 'Show password'}
                      className="auth-icon-btn"
                    >
                      <span className="material-symbols-outlined">{showPw ? 'visibility_off' : 'visibility'}</span>
                    </button>
                  </div>
                </div>
                <div className="auth-forgot">
                  <Link to="/reset-password" className="auth-link auth-link--sm v-touch-target">
                    Forgot password?
                  </Link>
                </div>
              </div>

              <button type="submit" disabled={loading} className="auth-btn auth-btn--primary" style={{ marginTop: 6 }}>
                {loading ? (
                  <><span className="auth-spinner" /> Signing in...</>
                ) : (
                  <>Sign in <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span></>
                )}
              </button>

              <div className="auth-divider">or</div>

              <button
                type="button"
                onClick={() => loginWithGoogle()}
                disabled={loading || !googleEnabled}
                title={!googleEnabled ? 'Google sign-in is unavailable right now' : 'Sign in with Google'}
                className="auth-btn auth-btn--ghost"
              >
                <GoogleMark />
                Continue with Google
              </button>
            </form>

            <div className="auth-footer">
              Don&apos;t have an account?
              <Link to="/register" className="auth-link v-touch-target">Create one</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
