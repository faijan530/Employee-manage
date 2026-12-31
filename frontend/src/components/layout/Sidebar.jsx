import { LogOut, PanelLeftClose, PanelLeftOpen, ShieldCheck } from 'lucide-react';
import Avatar from '@/components/common/Avatar';
import SidebarItem from '@/components/layout/SidebarItem';
import { env } from '@/config/env';
import { getNavigationForRole } from '@/config/navigationConfig';
import { ROLE_LABELS } from '@/constants/roles';
import { useAuth } from '@/hooks/useAuth';
import '@/styles/components/sidebar.css';

function Sidebar({ isCollapsed, onToggle, onRequestLogout }) {
  const { user, role } = useAuth();
  const navItems = getNavigationForRole(role);

  return (
    <aside
      className={['sidebar', isCollapsed ? 'sidebar--collapsed' : ''].filter(Boolean).join(' ')}
      aria-label="Primary navigation"
    >
      <div className="sidebar__inner">
        <div
          className={['sidebar__brand', isCollapsed ? 'sidebar__brand--collapsed' : '']
            .filter(Boolean)
            .join(' ')}
        >
          <div className="sidebar__logo" aria-hidden="true">
            <ShieldCheck size={19} />
          </div>
          {!isCollapsed && (
            <div className="sidebar__brand-text">
              <span className="sidebar__brand-name">{env.appName}</span>
              <span className="sidebar__brand-sub">Employee &amp; Leave System</span>
            </div>
          )}
        </div>

        <nav className="sidebar__nav">
          {navItems.map((item) => (
            <SidebarItem key={item.id} item={item} collapsed={isCollapsed} />
          ))}
        </nav>

        <div className="sidebar__toggle-row">
          <button
            type="button"
            onClick={onToggle}
            className="sidebar__toggle-btn"
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? (
              <PanelLeftOpen size={17} aria-hidden="true" />
            ) : (
              <>
                <PanelLeftClose size={17} aria-hidden="true" />
                <span>Collapse</span>
              </>
            )}
          </button>
        </div>

        <div className="sidebar__footer">
          <div
            className={['sidebar__user', isCollapsed ? 'sidebar__user--collapsed' : '']
              .filter(Boolean)
              .join(' ')}
          >
            <Avatar name={user?.fullName || user?.email} size="small" />
            {!isCollapsed && (
              <div className="sidebar__user-meta">
                <span className="sidebar__user-name">{user?.fullName || 'User'}</span>
                <span className="sidebar__user-role">{ROLE_LABELS[role] || role}</span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onRequestLogout}
            title={isCollapsed ? 'Sign out' : undefined}
            aria-label="Sign out"
            className={['sidebar__logout', isCollapsed ? 'sidebar__logout--collapsed' : '']
              .filter(Boolean)
              .join(' ')}
          >
            <LogOut size={18} aria-hidden="true" />
            {!isCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
