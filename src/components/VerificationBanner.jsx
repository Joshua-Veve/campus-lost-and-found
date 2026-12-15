import { Icon } from './Icons';
import { useAuth } from '../hooks/useAuth';
import { logoutUser } from '../services/authService';

export function VerificationBanner() {
  const { user, isVerified } = useAuth();

  if (!user || isVerified) return null;

  return (
    <div className="offline-banner" role="status">
      <div className="offline-banner__content">
        <Icon name="alert-circle" size={20} />
        <span>
          Sign in with your verified Academic City Google account (@acity.edu.gh) to post, message,
          or report items.
        </span>
      </div>
      <div className="verification-banner__actions">
        <button
          type="button"
          className="btn btn-primary btn-compact"
          onClick={() => logoutUser()}
        >
          Switch to Google Sign-In
        </button>
      </div>
    </div>
  );
}
