import { useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import * as Icons from 'lucide-react';
import { adminNavigation } from './adminData.js';
import { demoAdminAccount } from '../data/authDemoData.js';
import useAuth from '../contexts/useAuth.js';
import './admin.css';
import './admin-drawer.css';

function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, signOut } = useAuth();
  const location = useLocation();
  const current = adminNavigation.find((item) => item.id === location.pathname.split('/')[2]) ?? adminNavigation[0];
  const isAdmin = user?.role === 'admin' || user?.id === demoAdminAccount.id || user?.mobile === `+91 ${demoAdminAccount.mobile}`;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (!isAdmin) return <Navigate to="/" replace />;

  return <div className="admin-shell">
    <aside className={`admin-sidebar ${menuOpen ? 'admin-sidebar-open' : ''}`}>
      <div className="admin-sidebar-heading"><Link to="/admin" className="admin-brand"><span className="admin-brand-mark">BT</span><span>BT Credit Card<small>ADMIN PORTAL</small></span></Link><button className="admin-sidebar-close" type="button" onClick={() => setMenuOpen(false)} aria-label="Close admin navigation"><Icons.X size={19}/></button></div>
      <div className="admin-nav-label">WORKSPACE</div>
      <nav id="admin-navigation" className="admin-nav" aria-label="Admin navigation">{adminNavigation.map((item) => {
        const Icon = Icons[item.icon];
        return <NavLink end={item.id === 'dashboard'} key={item.id} to={`/admin${item.id === 'dashboard' ? '' : `/${item.id}`}`} onClick={() => setMenuOpen(false)} className={({ isActive }) => `admin-nav-link ${isActive ? 'admin-nav-active' : ''}`}>
          <Icon size={17} strokeWidth={1.8} /><span>{item.label}<small>{item.description}</small></span>
        </NavLink>;
      })}</nav>
      <div className="admin-sidebar-footer"><div className="admin-security-icon"><Icons.ShieldCheck size={17} /></div><div><strong>Secure workspace</strong><small>Admin access is monitored</small></div><Icons.LockKeyhole size={14} /></div>
    </aside>
    {menuOpen && <button className="admin-backdrop" type="button" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
    <main className="admin-main">
      <header className="admin-topbar"><button className="admin-menu-button" type="button" aria-controls="admin-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}>{menuOpen ? <Icons.X size={20}/> : <Icons.Menu size={20}/>}</button>
        <div className="admin-breadcrumb"><span>Admin</span><Icons.ChevronRight size={14} /><strong>{current.label}</strong></div>
        <div className="admin-top-actions"><span className="admin-env"><i /> Demo environment</span><button className="admin-icon-button" aria-label="Notifications"><Icons.Bell size={18} /><i /></button><div className="admin-profile"><span>AS</span><div><strong>Admin Staff</strong><small>Super admin</small></div></div><button className="admin-signout" onClick={signOut}>Sign out</button></div>
      </header>
      <div className="admin-content"><Outlet /></div>
    </main>
  </div>;
}
export default AdminLayout;
