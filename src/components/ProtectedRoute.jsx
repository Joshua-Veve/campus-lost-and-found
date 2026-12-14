import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function ProtectedRoute({ children }) {
  const { user, authLoading, manualLogout } = useAuth();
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
    return <Navigate to="/auth" replace state={{ from: location.pathname + location.search }} />;
  }

  return children;
}
