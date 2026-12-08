import { NavLink } from 'react-router-dom';
import { ArrowRight, CircleHelp, History, LayoutDashboard, MoreHorizontal, RefreshCw, TrendingUp, X } from 'lucide-react';
import { account } from '../../data/creditCardData.js';
import useAuth from '../../contexts/useAuth.js';
import Brand from './Brand.jsx';

const navigation = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/activity', label: 'Activity', icon: History },
  { to: '/how-it-works', label: 'How it works', icon: RefreshCw },
  { to: '/profit', label: 'Profit', icon: TrendingUp },
];

function Sidebar({ mobileOpen, onClose }) {
  const { user, signOut } = useAuth();
  const profileName = user?.name ?? account.name;
  const initials = profileName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

  const handleSignOut = () => {
    signOut();
    onClose();
  };

  return (
    <>
      {mobileOpen && <button className="sidebar-backdrop" onClick={onClose} aria-label="Close navigation" />}
      <aside className={`sidebar${mobileOpen ? ' sidebar-open' : ''}`}>
        <div className="sidebar-top">
          <Brand />
          <button className="icon-button sidebar-close" onClick={onClose} aria-label="Close navigation"><X size={20} /></button>
        </div>
        <p className="nav-caption">YOUR ACCOUNT</p>
        <nav className="side-nav" aria-label="Main navigation">
          {navigation.map(({ to, label, icon: NavIcon, end }) => (
            <NavLink
              className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`}
              end={end}
              key={to}
              onClick={onClose}
              to={to}
            >
              {({ isActive }) => (
                <>
                  <NavIcon size={18} strokeWidth={1.8} />
                  <span>{label}</span>
                  {isActive && <span className="nav-active-dot" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon"><CircleHelp size={18} /></div>
            <p>Need a hand?</p>
            <span>We’re here whenever you need us.</span>
            <a href="mailto:support@horizon.example">Visit help centre <ArrowRight size={14} /></a>
          </div>
          <button className="profile-button" onClick={handleSignOut} title="Sign out">
            <span className="avatar">{initials}</span>
            <span className="profile-copy"><strong>{profileName}</strong><small>Sign out</small></span>
            <MoreHorizontal size={19} className="profile-more" />
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
