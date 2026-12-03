import { Bell, History, Home, ScanLine, Search } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const items = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/scan', label: 'Scan', icon: ScanLine, featured: true },
  { to: '/alerts', label: 'Alerts', icon: Bell },
  { to: '/activity', label: 'History', icon: History },
];

function MobileBottomNav() {
  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      {items.map(({ to, label, icon: NavIcon, end, featured }) => (
        <NavLink
          className={({ isActive }) => `mobile-nav-item${isActive ? ' mobile-nav-active' : ''}${featured ? ' mobile-nav-featured' : ''}`}
          end={end}
          key={to}
          to={to}
        >
          <span className="mobile-nav-icon"><NavIcon size={20} strokeWidth={1.8} /></span>
          <span className="mobile-nav-label">{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

export default MobileBottomNav;
