import { Menu } from 'lucide-react';
import Breadcrumb from '@/components/common/Breadcrumb';
import StatusBadge from '@/components/common/StatusBadge';
import UserDropdown from '@/components/layout/UserDropdown';
import { ROLE_LABELS } from '@/constants/roles';
import { useAuth } from '@/hooks/useAuth';
import '@/styles/components/header.css';

function Header({ title, breadcrumbs = [], onOpenMobileSidebar, onRequestLogout }) {
  const { role } = useAuth();

  return (
    <header className="app-header">
      <div className="app-header__left">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="app-header__menu-btn"
          aria-label="Open navigation menu"
        >
          <Menu size={20} aria-hidden="true" />
        </button>

        <div className="app-header__heading">
          <h1 className="app-header__title">{title}</h1>
          {breadcrumbs.length > 0 && <Breadcrumb items={breadcrumbs} />}
        </div>
      </div>

      <div className="app-header__right">
        {role && (
          <StatusBadge
            status="ACTIVE"
            label={ROLE_LABELS[role] || role}
            className="app-header__role"
          />
        )}
        <UserDropdown onRequestLogout={onRequestLogout} />
      </div>
    </header>
  );
}

export default Header;
