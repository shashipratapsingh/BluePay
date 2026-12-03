import { Bell, Menu, ArrowRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { account } from '../../data/creditCardData.js';
import useAuth from '../../contexts/useAuth.js';

const pageTitles = {
  '/': 'Overview',
  '/activity': 'Activity',
  '/how-it-works': 'How it works',
  '/statements': 'Statements',
  '/search': 'Search',
  '/scan': 'Scan & pay',
  '/alerts': 'Alerts',
};

function Topbar({ onMenu }) {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const profileName = user?.name ?? account.name;
  const initials = profileName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

  return (
    <header className="topbar">
      <button className="icon-button menu-button" onClick={onMenu} aria-label="Open navigation"><Menu size={21} /></button>
      <div className="breadcrumb"><span>My account</span><span className="breadcrumb-slash">/</span><strong>{pageTitles[pathname] ?? 'Page not found'}</strong></div>
      <div className="topbar-actions">
        <Link className="statement-link" to="/statements">Statements <ArrowRight size={15} /></Link>
        <Link className="notification-button" to="/alerts" aria-label="Notifications">
          <Bell size={19} strokeWidth={1.8} /><span className="notification-dot" />
        </Link>
        <button className="mobile-avatar" aria-label="Account menu">{initials}</button>
      </div>
    </header>
  );
}

export default Topbar;
