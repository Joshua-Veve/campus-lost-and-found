import { NavLink } from 'react-router-dom';
import { Icon } from './Icons';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/browse', label: 'Browse', icon: 'grid' },
  { to: '/my-posts', label: 'My Posts', icon: 'folder' },
  { to: '/messages', label: 'Messages', icon: 'message' },
];

export function BottomNav({ unreadCount = 0 }) {
  return (
    <nav className="floating-nav" aria-label="Primary">
      <ul className="floating-nav__list">
        {NAV_ITEMS.map((item) => {
          const showBadge = item.to === '/messages' && unreadCount > 0;
          return (
            <li key={item.to} className="floating-nav__item">
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `floating-nav__link ${isActive ? 'is-active' : ''}`
                }
              >
                <span className="floating-nav__icon-wrap">
                  <Icon name={item.icon} size={19} strokeWidth={1.9} />
                  {showBadge && (
                    <span
                      className="nav-unread-badge"
                      aria-label={`${unreadCount} unread ${unreadCount === 1 ? 'message' : 'messages'}`}
                    >
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </span>
                <span>{item.label}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
