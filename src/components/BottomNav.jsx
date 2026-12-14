import { NavLink } from 'react-router-dom';
import { Icon } from './Icons';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/browse', label: 'Browse', icon: 'grid' },
  { to: '/my-posts', label: 'My Posts', icon: 'folder' },
  { to: '/messages', label: 'Messages', icon: 'message' },
];

export function BottomNav() {
  return (
    <nav className="floating-nav" aria-label="Primary">
      <ul className="floating-nav__list">
        {NAV_ITEMS.map((item) => (
          <li key={item.to} className="floating-nav__item">
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `floating-nav__link ${isActive ? 'is-active' : ''}`
              }
            >
              <Icon name={item.icon} size={19} strokeWidth={1.9} />
              <span>{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
