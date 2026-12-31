import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, UserCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Avatar from '@/components/common/Avatar';
import StatusBadge from '@/components/common/StatusBadge';
import { ROLE_LABELS } from '@/constants/roles';
import { getProfileRouteForRole } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import '@/styles/components/userDropdown.css';

function UserDropdown({ onRequestLogout }) {
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const profileRoute = getProfileRouteForRole(role);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleProfileClick = () => {
    setIsOpen(false);
    if (profileRoute) {
      navigate(profileRoute);
    }
  };

  const handleLogoutClick = () => {
    setIsOpen(false);
    onRequestLogout();
  };

  return (
    <div ref={containerRef} className="user-dropdown">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className="user-dropdown__trigger"
      >
        <Avatar name={user?.fullName || user?.email} size="small" />
        <span className="user-dropdown__info">
          <span className="user-dropdown__name">{user?.fullName || 'User'}</span>
          <span className="user-dropdown__role">{ROLE_LABELS[role] || role}</span>
        </span>
        <ChevronDown
          size={15}
          aria-hidden="true"
          className={['user-dropdown__chevron', isOpen ? 'user-dropdown__chevron--open' : '']
            .filter(Boolean)
            .join(' ')}
        />
      </button>

      {isOpen && (
        <div role="menu" className="user-dropdown__menu">
          <div className="user-dropdown__header">
            <span className="user-dropdown__menu-name">{user?.fullName || 'User'}</span>
            {user?.email && <span className="user-dropdown__menu-email">{user.email}</span>}
            <div className="user-dropdown__menu-badge">
              <StatusBadge status="ACTIVE" label={ROLE_LABELS[role] || role} />
            </div>
          </div>

          {profileRoute && (
            <button
              type="button"
              role="menuitem"
              onClick={handleProfileClick}
              className="user-dropdown__item"
            >
              <UserCircle size={16} aria-hidden="true" />
              <span>My Profile</span>
            </button>
          )}

          <button
            type="button"
            role="menuitem"
            onClick={handleLogoutClick}
            className="user-dropdown__item user-dropdown__item--danger"
          >
            <LogOut size={16} aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default UserDropdown;
