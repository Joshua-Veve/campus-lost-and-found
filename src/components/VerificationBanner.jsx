import { useEffect, useState } from 'react';
import { Icon } from './Icons';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { resendVerificationEmail } from '../services/authService';
import { getFriendlyAuthError } from '../utils/errorMessages';

export function VerificationBanner() {
  const { user, isVerified, refreshUser } = useAuth();
  const { showToast } = useToast();
  const [cooldown, setCooldown] = useState(0);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  if (!user || isVerified) return null;

  const handleResend = async () => {
    if (cooldown > 0 || sending) return;
    setSending(true);
    try {
      await resendVerificationEmail();
      setCooldown(60);
      showToast('Verification email sent. Check your Academic City inbox.');
    } catch (err) {
      showToast(getFriendlyAuthError(err), 'error');
    } finally {
      setSending(false);
    }
  };

  const handleRefresh = async () => {
    await refreshUser();
    showToast('Checked verification status.');
  };

  return (
    <div className="offline-banner" role="status">
      <div className="offline-banner__content">
        <Icon name="alert-circle" size={20} />
        <span>
          Verify your Academic City email to post, message, or report items. You can still browse
          publicly.
        </span>
      </div>
      <div className="verification-banner__actions">
        <button
          type="button"
          className="btn btn-outline btn-compact"
          disabled={cooldown > 0 || sending}
          onClick={handleResend}
        >
          {cooldown > 0 ? `Resend (${cooldown}s)` : sending ? 'Sending…' : 'Resend email'}
        </button>
        <button type="button" className="btn btn-primary btn-compact" onClick={handleRefresh}>
          I have verified
        </button>
      </div>
    </div>
  );
}
