import { ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Icon } from '../components/Icons';
import { Logo } from '../components/Logo';
import { OfflineBanner } from '../components/OfflineBanner';
import { useAuth } from '../hooks/useAuth';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useToast } from '../hooks/useToast';
import { loginUser, registerUser } from '../services/authService';
import { getFriendlyAuthError } from '../utils/errorMessages';

export function AuthPage() {
  const { user, authLoading, isFirebaseConfigured, refreshUser } = useAuth();
  const isOnline = useOnlineStatus();
  const { showToast } = useToast();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  useEffect(() => {
    setFormError('');
    setErrors({});
    setTouched({});
  }, [mode]);

  if (!authLoading && user) {
    return <Navigate to={from} replace />;
  }

  const validateFields = (currentMode = mode) => {
    const next = {};
    if (currentMode === 'register' && !fullName.trim()) {
      next.fullName = 'Please enter your full name so we can show your first name on posts.';
    }
    if (!email.trim()) {
      next.email = 'Please enter your university or personal email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address (for example, ama@campus.edu).';
    }
    if (!password) {
      next.password = 'Please enter your password.';
    } else if (currentMode === 'register' && password.length < 6) {
      next.password = 'Use at least 6 characters for your password.';
    }
    return next;
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validateFields());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const nextErrors = validateFields();
    setErrors(nextErrors);
    setTouched({ fullName: true, email: true, password: true });

    if (Object.keys(nextErrors).length > 0) {
      if (nextErrors.fullName) nameRef.current?.focus();
      else if (nextErrors.email) emailRef.current?.focus();
      else if (nextErrors.password) passwordRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        await registerUser({ fullName, email, password });
        await refreshUser();
        showToast('Welcome to Campus Lost & Found! Your account is ready.');
      } else {
        await loginUser({ email, password });
        showToast('Signed in successfully.');
      }
    } catch (err) {
      setFormError(getFriendlyAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <main id="main-content" className="auth-container page-enter">
        <OfflineBanner
          isOffline={!isOnline}
          onRetry={() => window.location.reload()}
        />

        <section className="card card--lg auth-card" aria-label="Account access">
          <div className="auth-header">
            <Logo to={null} size="lg" />
            <p className="eyebrow auth-eyebrow">
              {mode === 'login' ? 'STUDENT PORTAL · SIGN IN' : 'STUDENT PORTAL · REGISTER'}
            </p>
            <h1 className="auth-title">Campus Lost &amp; Found</h1>
            <p className="auth-subtitle">
              Reconnecting students and staff with misplaced campus belongings.
            </p>
          </div>

          {!isFirebaseConfigured && (
            <div className="alert-banner alert-banner--error" role="alert">
              <Icon name="alert-circle" size={18} />
              <span>
                Firebase is using placeholder credentials in <code>.env</code>. Paste your
                Firebase Web App config into <code>.env</code> (and enable Email/Password sign-in),
                or run the local emulators with <code>VITE_USE_FIREBASE_EMULATOR=true</code>.
              </span>
            </div>
          )}

          <div className="segmented-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`segmented-tab ${mode === 'login' ? 'is-active' : ''}`}
              onClick={() => setMode('login')}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`segmented-tab ${mode === 'register' ? 'is-active' : ''}`}
              onClick={() => setMode('register')}
            >
              Create account
            </button>
          </div>

          {formError && (
            <div className="alert-banner alert-banner--error" role="alert">
              <Icon name="alert-circle" size={18} />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {mode === 'register' && (
              <div className="field">
                <label htmlFor="auth-fullname">
                  Full name <span aria-hidden="true">*</span>
                </label>
                <p id="fullname-hint" className="field-hint">
                  Only your first name is ever shown on posts and messages.
                </p>
                <input
                  ref={nameRef}
                  id="auth-fullname"
                  name="fullName"
                  type="text"
                  className="input"
                  autoComplete="name"
                  enterKeyHint="next"
                  required
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) {
                      setErrors((prev) => ({ ...prev, fullName: '' }));
                    }
                  }}
                  onBlur={() => handleBlur('fullName')}
                  aria-invalid={touched.fullName && Boolean(errors.fullName)}
                  aria-describedby={
                    touched.fullName && errors.fullName
                      ? 'fullname-hint fullname-error'
                      : 'fullname-hint'
                  }
                  placeholder="e.g. Kwame Mensah"
                />
                {touched.fullName && errors.fullName && (
                  <p id="fullname-error" className="field-error">
                    <Icon name="alert-circle" size={15} />
                    <span>{errors.fullName}</span>
                  </p>
                )}
              </div>
            )}

            <div className="field">
              <label htmlFor="auth-email">
                Email address <span aria-hidden="true">*</span>
              </label>
              <input
                ref={emailRef}
                id="auth-email"
                name="email"
                type="email"
                className="input"
                autoComplete="username"
                spellCheck={false}
                autoCapitalize="none"
                enterKeyHint="next"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) {
                    setErrors((prev) => ({ ...prev, email: '' }));
                  }
                }}
                onBlur={() => handleBlur('email')}
                aria-invalid={touched.email && Boolean(errors.email)}
                aria-describedby={touched.email && errors.email ? 'email-error' : undefined}
                placeholder="you@campus.edu"
              />
              {touched.email && errors.email && (
                <p id="email-error" className="field-error">
                  <Icon name="alert-circle" size={15} />
                  <span>{errors.email}</span>
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="auth-password">
                Password <span aria-hidden="true">*</span>
              </label>
              {mode === 'register' && (
                <p id="password-hint" className="field-hint">
                  Minimum 6 characters.
                </p>
              )}
              <div className="password-input-wrap">
                <input
                  ref={passwordRef}
                  id="auth-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className="input password-input-wrap__field"
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  enterKeyHint="done"
                  required
                  minLength={mode === 'register' ? 6 : undefined}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) {
                      setErrors((prev) => ({ ...prev, password: '' }));
                    }
                  }}
                  onBlur={() => handleBlur('password')}
                  aria-invalid={touched.password && Boolean(errors.password)}
                  aria-describedby={
                    [
                      mode === 'register' ? 'password-hint' : null,
                      touched.password && errors.password ? 'password-error' : null,
                    ]
                      .filter(Boolean)
                      .join(' ') || undefined
                  }
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  <Icon name={showPassword ? 'eye-off' : 'eye'} size={18} />
                </button>
              </div>
              {touched.password && errors.password && (
                <p id="password-error" className="field-error">
                  <Icon name="alert-circle" size={15} />
                  <span>{errors.password}</span>
                </p>
              )}
            </div>

            {mode === 'register' && (
              <aside className="privacy-notice" aria-label="Privacy notice">
                <Icon name="shield" size={18} className="privacy-notice__icon" />
                <p className="privacy-notice__text">
                  <strong>Privacy notice:</strong> Your email and contact details are kept private
                  and never shown to other users, in line with{' '}
                  <strong>Ghana&apos;s Data Protection Act, 2012 (Act 843)</strong>.
                </p>
              </aside>
            )}

            <button
              type="submit"
              className="btn btn-primary auth-submit"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  <span>{mode === 'register' ? 'Creating account…' : 'Signing in…'}</span>
                </>
              ) : (
                <>
                  <span>{mode === 'register' ? 'Create account' : 'Sign in'}</span>
                  <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
                </>
              )}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
