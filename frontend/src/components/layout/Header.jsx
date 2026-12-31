import { Menu } from 'lucide-react';
import Breadcrumb from '@/components/common/Breadcrumb';
import UserDropdown from '@/components/layout/UserDropdown';
import '@/styles/components/header.css';

function Header({ title, breadcrumbs = [], onOpenMobileSidebar, onRequestLogout }) {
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
        <UserDropdown onRequestLogout={onRequestLogout} />
      </div>
    </header>
  );
}

export default Header;
