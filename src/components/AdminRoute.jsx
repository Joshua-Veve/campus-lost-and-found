import { Navigate } from 'react-router-dom';
import { useAdmin } from '../hooks/useAdmin';
import { useAuth } from '../hooks/useAuth';
import { Button } from './ui/Button';
import { EmptyState } from './ui/EmptyState';

export function AdminRoute({ children }) {
  const { user, isVerified, authLoading } = useAuth();
  const { isAdmin, adminLoading } = useAdmin();

  if (authLoading || adminLoading) {
    return (
      <div className="card card--padded" aria-busy="true">
        <div className="skeleton" style={{ height: 24, width: '40%', marginBottom: 12 }} />
        <div className="skeleton" style={{ height: 18, width: '75%' }} />
      </div>
    );
  }

  if (!user || !isVerified) {
    return <Navigate to="/auth?returnTo=/admin" replace />;
  }

  if (!isAdmin) {
    return (
      <EmptyState
        icon="shield"
        title="Admin access required"
        description="This moderation dashboard is only available to campus administrators."
        action={
          <Button to="/" variant="primary" showArrow>
            Back to Home
          </Button>
        }
      />
    );
  }

  return children;
}
