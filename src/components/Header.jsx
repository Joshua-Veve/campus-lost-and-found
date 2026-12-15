import { LogIn, LogOut, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Logo } from './Logo';

export function Header({ user, firstName, isAdmin, onLogout }) {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Logo to="/" size="md" />

        <div className="header-actions">
          {user ? (
            <>
              {isAdmin && (
                <Link to="/admin" className="btn btn-secondary btn-compact header-admin-link">
                  <ShieldCheck size={16} strokeWidth={2} aria-hidden="true" />
                  <span>Admin</span>
                </Link>
              )}
              <span className="header-user__name" title={`Signed in as ${firstName}`}>
                {firstName}
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-compact header-logout"
                onClick={onLogout}
                aria-label="Log out"
                title="Log out"
              >
                <LogOut size={16} strokeWidth={2} aria-hidden="true" />
                <span className="header-logout__text">Log out</span>
              </button>
            </>
          ) : (
            <Link to="/auth" className="btn btn-primary btn-compact">
              <LogIn size={16} strokeWidth={2} aria-hidden="true" />
              <span>Sign in</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
