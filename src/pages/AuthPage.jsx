import { ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { Icon } from '../components/Icons';
import { Logo } from '../components/Logo';
import { OfflineBanner } from '../components/OfflineBanner';
import { useAuth } from '../hooks/useAuth';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useToast } from '../hooks/useToast';
import { getAllowedEmailDomain, signInWithCampusGoogle } from '../services/authService';
import { getFriendlyAuthError } from '../utils/errorMessages';
import { sanitizeReturnTo } from '../utils/navigation';

export function AuthPage() {
  const { user, isVerified, authLoading, isFirebaseConfigured } = useAuth();
  const isOnline = useOnlineStatus();
  const { showToast } = useToast();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const returnTo = useMemo(() => {
    const param = searchParams.get('returnTo');
    if (param) return sanitizeReturnTo(param);
    return sanitizeReturnTo(location.state?.from);
  }, [searchParams, location.state?.from]);

  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const allowedDomain = getAllowedEmailDomain();

  if (!authLoading && user && isVerified) {
    return <Navigate to={returnTo} replace />;
  }

  const handleGoogleSignIn = async () => {
    setFormError('');
    setSubmitting(true);
    try {
      await signInWithCampusGoogle();
      showToast('Signed in with your Academic City account.');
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

        <section className="card card--lg auth-card" aria-label="Academic City sign in">
          <div className="auth-header">
            <Logo to="/" size="lg" />
            <p className="eyebrow auth-eyebrow">ACADEMIC CITY · GOOGLE SIGN IN</p>
            <h1 className="auth-title">Campus Lost &amp; Found</h1>
            <p className="auth-subtitle">
              Sign in with your <strong>@{allowedDomain || 'acity.edu.gh'}</strong> Google account
              to report items, message finders, or manage posts. No separate registration required.
            </p>
          </div>

          {!isFirebaseConfigured && (
            <div className="alert-banner alert-banner--error" role="alert">
              <Icon name="alert-circle" size={18} />
              <span>
                Firebase is using placeholder credentials in <code>.env</code>. Add your Firebase
                Web App config and enable Google Sign-In in Firebase Console.
              </span>
            </div>
          )}

          {formError && (
            <div className="alert-banner alert-banner--error" role="alert">
              <Icon name="alert-circle" size={18} />
              <span>{formError}</span>
            </div>
          )}

          <aside className="privacy-notice" aria-label="Privacy notice">
            <Icon name="shield" size={18} className="privacy-notice__icon" />
            <p className="privacy-notice__text">
              <strong>Privacy notice:</strong> Only your first name is shown on posts and messages.
              Your email and contact details are kept private in line with{' '}
              <strong>Ghana&apos;s Data Protection Act, 2012 (Act 843)</strong>.
            </p>
          </aside>

          <button
            type="button"
            className="btn btn-primary auth-submit"
            disabled={submitting}
            onClick={handleGoogleSignIn}
          >
            {submitting ? (
              <>
                <span className="spinner" aria-hidden="true" />
                <span>Signing in with Google…</span>
              </>
            ) : (
              <>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  style={{ flexShrink: 0 }}
                >
                  <path
                    fill="currentColor"
                    d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.38-1.46 4.04-5.27 4.04-3.17 0-5.76-2.63-5.76-5.87s2.59-5.87 5.76-5.87c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.79 3.86 14.69 3 12.17 3 7.1 3 3 7.11 3 12.25s4.1 9.25 9.17 9.25c5.29 0 8.8-3.72 8.8-8.95 0-.6-.06-1.05-.14-1.45z"
                  />
                </svg>
                <span>Continue with Academic City Google</span>
                <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
              </>
            )}
          </button>

          <div className="auth-guest-footer">
            <Link to="/browse" className="section-link">
              Continue browsing without signing in
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
