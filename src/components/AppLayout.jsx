import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useToast } from '../hooks/useToast';
import { logoutUser } from '../services/authService';
import { getFirstName } from '../utils/errorMessages';
import { BottomNav } from './BottomNav';
import { Header } from './Header';
import { OfflineBanner } from './OfflineBanner';

export function AppLayout() {
  const { user, setManualLogout } = useAuth();
  const isOnline = useOnlineStatus();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      // Prevent ProtectedRoute from saving the previous user's route in location.state.from
      setManualLogout(true);
      await logoutUser();
      showToast('Signed out of Campus Lost & Found.');
      navigate('/auth', { replace: true, state: null });
    } catch {
      setManualLogout(false);
      showToast('Could not sign out. Please try again.', 'error');
    }
  };

  const firstName = getFirstName(user?.displayName || user?.email);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header firstName={firstName} onLogout={handleLogout} />

      <main id="main-content" className="app-main" tabIndex={-1}>
        <OfflineBanner
          isOffline={!isOnline}
          onRetry={() => window.location.reload()}
        />
        <Outlet />
      </main>

      <BottomNav />
    </div>
  );
}
