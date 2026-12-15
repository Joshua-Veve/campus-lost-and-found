import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function ProtectedRoute({ children, requireVerified = false }) {
  const { user, isVerified, authLoading, manualLogout } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="app-main" aria-busy="true" aria-label="Loading your session">
        <div className="card" style={{ padding: 24, maxWidth: 520, margin: '32px auto' }}>
          <div className="skeleton" style={{ height: 24, width: '55%', marginBottom: 14 }} />
          <div className="skeleton" style={{ height: 16, width: '85%', marginBottom: 10 }} />
          <div className="skeleton" style={{ height: 16, width: '70%' }} />
        </div>
      </div>
    );
  }

  if (!user) {
    if (manualLogout) {
      return <Navigate to="/auth" replace />;
    }
    const returnTo = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/auth?returnTo=${returnTo}`} replace />;
  }

  if (requireVerified && !isVerified) {
    const returnTo = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/auth?returnTo=${returnTo}`} replace />;
  }

  return children;
}
