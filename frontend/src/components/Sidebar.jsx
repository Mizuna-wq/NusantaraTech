import { NavLink } from 'react-router-dom';
import { X, LogOut } from 'lucide-react';
import Logo from './Logo.jsx';
import { useAuth } from '../hooks/useAuth.jsx';

// item: { label, icon, to, end } untuk link, atau { label, icon, onClick } untuk tombol.
// divider: true menambah garis pemisah di atas item.
function SidebarItem({ item, collapsed }) {
  const Icon = item.icon;
  const title = collapsed ? item.label : undefined;
  const content = (
    <>
      <Icon size={20} aria-hidden="true" />
      <span className="sidebar-label">{item.label}</span>
    </>
  );

  return (
    <>
      {item.divider && <div className="sidebar-divider" />}
      {item.onClick ? (
        <button type="button" className="sidebar-link" onClick={item.onClick} title={title}>
          {content}
        </button>
      ) : (
        <NavLink to={item.to} end={item.end} className="sidebar-link" title={title}>
          {content}
        </NavLink>
      )}
    </>
  );
}

function initials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
}

export function SidebarUser({ user }) {
  if (!user) return null;
  return (
    <div className="sidebar-user" title={user.full_name}>
      <span className="avatar" aria-hidden="true">{initials(user.full_name)}</span>
      <span className="sidebar-user-info">
        <strong>{user.full_name}</strong>
        <small>{user.email}</small>
      </span>
    </div>
  );
}

function SidebarFooter({ user, onLogout }) {
  if (!user) return null;
  return (
    <div className="sidebar-bottom">
      <SidebarUser user={user} />
      <button
        type="button"
        className="sidebar-link sidebar-logout"
        onClick={onLogout}
        title="Logout"
      >
        <LogOut size={20} aria-hidden="true" />
        <span className="sidebar-label">Logout</span>
      </button>
    </div>
  );
}

export default function Sidebar({ items, footer, collapsed, open, onClose, onToggleCollapse, user, onLogout }) {
  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="sidebar-head">
        <Logo />
        <button type="button" className="icon-btn sidebar-close" aria-label="Tutup menu" onClick={onClose}>
          <X size={20} />
        </button>
      </div>

      <nav className="sidebar-nav" aria-label="Menu utama">
        {items.map((item) => <SidebarItem key={item.label} item={item} collapsed={collapsed} />)}
      </nav>

      {footer ? footer : <SidebarFooter user={user} onLogout={onLogout} />}
    </aside>
  );
}
