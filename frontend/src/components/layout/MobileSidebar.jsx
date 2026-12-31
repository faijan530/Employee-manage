import { useEffect, useRef } from 'react';
import { LogOut, ShieldCheck, X } from 'lucide-react';
import Avatar from '@/components/common/Avatar';
import SidebarItem from '@/components/layout/SidebarItem';
import { env } from '@/config/env';
import { getNavigationForRole } from '@/config/navigationConfig';
import { ROLE_LABELS } from '@/constants/roles';
import { useAuth } from '@/hooks/useAuth';
import '@/styles/components/mobileSidebar.css';

function MobileSidebar({ isOpen, onClose, onRequestLogout }) {
  const { user, role } = useAuth();
  const navItems = getNavigationForRole(role);
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    previousFocusRef.current = document.activeElement;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      <div className="mobile-sidebar-backdrop" onClick={onClose} aria-hidden="true" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        className="mobile-sidebar"
      >
        <div className="mobile-sidebar__header">
          <div className="mobile-sidebar__brand">
            <div className="mobile-sidebar__logo" aria-hidden="true">
              <ShieldCheck size={18} />
            </div>
            <div>
              <p className="mobile-sidebar__title">{env.appName}</p>
              <p className="mobile-sidebar__sub">Employee &amp; Leave System</p>
            </div>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="mobile-sidebar__close"
            aria-label="Close navigation menu"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <nav className="mobile-sidebar__nav">
          {navItems.map((item) => (
            <SidebarItem key={item.id} item={item} onNavigate={onClose} />
          ))}
        </nav>

        <div className="mobile-sidebar__footer">
          <div className="mobile-sidebar__user">
            <Avatar name={user?.fullName || user?.email} size="small" />
            <div className="mobile-sidebar__user-meta">
              <span className="mobile-sidebar__user-name">{user?.fullName || 'User'}</span>
              <span className="mobile-sidebar__user-role">{ROLE_LABELS[role] || role}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onRequestLogout();
            }}
            className="mobile-sidebar__logout"
          >
            <LogOut size={18} aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default MobileSidebar;
