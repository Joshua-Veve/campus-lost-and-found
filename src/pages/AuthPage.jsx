import { ArrowRight, MailCheck, RefreshCw } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { Icon } from '../components/Icons';
import { Logo } from '../components/Logo';
import { OfflineBanner } from '../components/OfflineBanner';
import { useAuth } from '../hooks/useAuth';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useToast } from '../hooks/useToast';
import {
  deriveFirstNameFromEmail,
  getAllowedEmailDomain,
  isAllowedUniversityEmail,
  loginUser,
  logoutUser,
  registerUser,
  resendVerificationEmail,
} from '../services/authService';
import { getFriendlyAuthError } from '../utils/errorMessages';
import { sanitizeReturnTo } from '../utils/navigation';

export function AuthPage() {
  const { user, isVerified, authLoading, isFirebaseConfigured, refreshUser } = useAuth();
  const isOnline = useOnlineStatus();
  const { showToast } = useToast();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const returnTo = useMemo(() => {
    const param = searchParams.get('returnTo');
    if (param) return sanitizeReturnTo(param);
    return sanitizeReturnTo(location.state?.from);
  }, [searchParams, location.state?.from]);

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Email verification screen state
  const [cooldown, setCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const [checkingVerify, setCheckingVerify] = useState(false);

  const firstNameRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  const allowedDomain = getAllowedEmailDomain();
  const derivedFirstName = deriveFirstNameFromEmail(email);
  const needsFallbackFirstName =
    mode === 'register' && email.includes('@') && !derivedFirstName;

  useEffect(() => {
    setFormError('');
    setErrors({});
    setTouched({});
  }, [mode]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  if (!authLoading && user && isVerified) {
    return <Navigate to={returnTo} replace />;
  }

  const validateFields = (currentMode = mode) => {
    const next = {};
    if (!email.trim()) {
      next.email = 'Please enter your Academic City email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address (firstname.lastname@acity.edu.gh).';
    } else if (currentMode === 'register' && allowedDomain && !isAllowedUniversityEmail(email)) {
      next.email = `Please use your Academic City email (name@${allowedDomain}).`;
    }

    if (currentMode === 'register' && needsFallbackFirstName && !firstName.trim()) {
      next.firstName = 'Please enter your first name.';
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
    setTouched({ firstName: true, email: true, password: true });

    if (Object.keys(nextErrors).length > 0) {
      if (nextErrors.email) emailRef.current?.focus();
      else if (nextErrors.firstName) firstNameRef.current?.focus();
      else if (nextErrors.password) passwordRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        await registerUser({ firstName, email, password });
        await refreshUser();
        setCooldown(60);
        showToast('Account created! Check your inbox for the verification link.');
      } else {
        await loginUser({ email, password });
        showToast('Signed in.');
      }
    } catch (err) {
      setFormError(getFriendlyAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending) return;
    setResending(true);
    try {
      await resendVerificationEmail();
      setCooldown(60);
      showToast('Verification email sent. Check your inbox.');
    } catch (err) {
      showToast(getFriendlyAuthError(err), 'error');
    } finally {
      setResending(false);
    }
  };

  const handleCheckVerified = async () => {
    setCheckingVerify(true);
    try {
      await refreshUser();
      showToast('Checked verification status.');
    } catch (err) {
      showToast(getFriendlyAuthError(err), 'error');
    } finally {
      setCheckingVerify(false);
    }
  };

  // Signed in but email not verified yet -> "Check your inbox" screen
  if (!authLoading && user && !isVerified) {
    return (
      <div className="auth-page">
        <main id="main-content" className="auth-container page-enter">
          <section className="card card--lg auth-card" aria-label="Verify your email">
            <div className="auth-header">
              <div className="icon-tile auth-verify-icon">
                <MailCheck size={24} strokeWidth={2} aria-hidden="true" />
              </div>
              <p className="eyebrow auth-eyebrow">EMAIL VERIFICATION</p>
              <h1 className="auth-title">Check your inbox</h1>
              <p className="auth-subtitle">
                We sent a verification link to <strong>{user.email}</strong>. Verify your Academic
                City email to report items, message posters, or flag posts.
              </p>
            </div>

            <div className="auth-verify-actions">
              <button
                type="button"
                className="btn btn-primary"
                disabled={checkingVerify}
                onClick={handleCheckVerified}
              >
                <RefreshCw size={17} strokeWidth={2} aria-hidden="true" />
                <span>{checkingVerify ? 'Checking…' : 'I have verified'}</span>
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                disabled={cooldown > 0 || resending}
                onClick={handleResend}
              >
                {cooldown > 0
                  ? `Resend email (${cooldown}s)`
                  : resending
                    ? 'Sending…'
                    : 'Resend verification email'}
              </button>

              <Link to="/browse" className="btn btn-ghost">
                Browse items while you wait
              </Link>

              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => logoutUser()}
              >
                Sign out and use another email
              </button>
            </div>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <main id="main-content" className="auth-container page-enter">
        <OfflineBanner
          isOffline={!isOnline}
          onRetry={() => window.location.reload()}
        />

        <section className="card card--lg auth-card" aria-label="Account access">
          <div className="auth-header">
            <Logo to="/" size="lg" />
            <p className="eyebrow auth-eyebrow">
              {mode === 'login' ? 'STUDENT PORTAL · SIGN IN' : 'STUDENT PORTAL · REGISTER'}
            </p>
            <h1 className="auth-title">Campus Lost &amp; Found</h1>
            <p className="auth-subtitle">
              Sign in with your Academic City email to post, message, or manage reports.
            </p>
          </div>

          {!isFirebaseConfigured && (
            <div className="alert-banner alert-banner--error" role="alert">
              <Icon name="alert-circle" size={18} />
              <span>
                Firebase is using placeholder credentials in <code>.env</code>. Paste your
                Firebase Web App config into <code>.env</code> or run local emulators.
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
            <div className="field">
              <label htmlFor="auth-email">
                University email <span aria-hidden="true">*</span>
              </label>
              {mode === 'register' && (
                <p id="email-hint" className="field-hint">
                  Use your @acity.edu.gh address. Only your first name is ever shown publicly.
                </p>
              )}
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
                  if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                }}
                onBlur={() => handleBlur('email')}
                aria-invalid={touched.email && Boolean(errors.email)}
                aria-describedby={
                  [
                    mode === 'register' ? 'email-hint' : null,
                    touched.email && errors.email ? 'email-error' : null,
                  ]
                    .filter(Boolean)
                    .join(' ') || undefined
                }
                placeholder="firstname.lastname@acity.edu.gh"
              />
              {mode === 'register' && derivedFirstName && !errors.email && (
                <p className="field-hint">
                  Public display name: <strong>{derivedFirstName}</strong>
                </p>
              )}
              {touched.email && errors.email && (
                <p id="email-error" className="field-error">
                  <Icon name="alert-circle" size={15} />
                  <span>{errors.email}</span>
                </p>
              )}
            </div>

            {needsFallbackFirstName && (
              <div className="field">
                <label htmlFor="auth-firstname">
                  First name <span aria-hidden="true">*</span>
                </label>
                <input
                  ref={firstNameRef}
                  id="auth-firstname"
                  name="firstName"
                  type="text"
                  className="input"
                  autoComplete="given-name"
                  enterKeyHint="next"
                  required
                  value={firstName}
                  onChange={(e) => {
                    setFirstName(e.target.value);
                    if (errors.firstName) setErrors((prev) => ({ ...prev, firstName: '' }));
                  }}
                  onBlur={() => handleBlur('firstName')}
                  aria-invalid={touched.firstName && Boolean(errors.firstName)}
                  aria-describedby={touched.firstName && errors.firstName ? 'firstname-error' : undefined}
                  placeholder="e.g. Joshua"
                />
                {touched.firstName && errors.firstName && (
                  <p id="firstname-error" className="field-error">
                    <Icon name="alert-circle" size={15} />
                    <span>{errors.firstName}</span>
                  </p>
                )}
              </div>
            )}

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
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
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

          <div className="auth-guest-footer">
            <Link to="/browse" className="section-link">
              Continue browsing without an account
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
