import { LogOut } from 'lucide-react';
import { Logo } from './Logo';

export function Header({ firstName, onLogout }) {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Logo to="/" size="md" />

        <div className="header-actions">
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
        </div>
      </div>
    </header>
  );
}
