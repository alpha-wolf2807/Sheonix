import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import '../../styles/portal.css';

export default function PortalShell({ roleLabel, navItems, title, subtitle, actions, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    window.scrollTo(0, 0);
    navigate('/login');
  }

  return (
    <div className="portal-shell">
      <aside className="portal-sidebar">
        <Link to="/" className="portal-brand" onClick={() => window.scrollTo(0, 0)}>
          <img src="/logo.png" alt="" onError={(e) => { e.target.style.display = 'none'; }} />
          SHEON
        </Link>
        <span className="portal-role-badge">{roleLabel}</span>

        <nav className="portal-nav">
          {navItems.map((item) => (
            item.action ? (
              <button type="button" key={item.label} onClick={item.action}>
                <span className="portal-nav-icon">{item.icon}</span>
                {item.label}
              </button>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => (isActive ? 'active' : '')}
              >
                <span className="portal-nav-icon">{item.icon}</span>
                {item.label}
              </NavLink>
            )
          ))}
        </nav>

        <div className="portal-nav-footer">
          <div className="portal-user-card">
            <div className="portal-user-avatar">
              {(user?.name || 'U').charAt(0).toUpperCase()}
            </div>
            <div className="portal-user-info">
              <span className="portal-user-name">{user?.name || 'Signed in'}</span>
              <span className="portal-user-role">{roleLabel}</span>
            </div>
          </div>
          <button type="button" className="portal-logout-btn" onClick={handleLogout}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
              <path d="M16 17l5-5-5-5" />
              <path d="M21 12H9" />
            </svg>
            Log Out
          </button>
        </div>
      </aside>

      <main className="portal-main">
        {title && (
          <div className="portal-topbar">
            <div>
              <h1>{title}</h1>
              {subtitle && <p>{subtitle}</p>}
            </div>
            {actions && <div style={{ display: 'flex', gap: 10 }}>{actions}</div>}
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
