import { useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import Header from '@/components/layout/Header';
import MobileSidebar from '@/components/layout/MobileSidebar';
import Sidebar from '@/components/layout/Sidebar';
import { findNavItemByPath } from '@/config/navigationConfig';
import { getHomeRouteForRole, ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { useSidebar } from '@/hooks/useSidebar';
import '@/styles/layouts/dashboardLayout.css';

function DashboardLayout() {
  const { role, logout } = useAuth();
  const {
    isCollapsed,
    isMobileOpen,
    toggleSidebar,
    openMobileSidebar,
    closeMobileSidebar,
  } = useSidebar();
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const currentNavItem = findNavItemByPath(location.pathname, role);
  const pageTitle = currentNavItem?.label || 'Dashboard';
  const homeRoute = getHomeRouteForRole(role);

  useEffect(() => {
    document.title = `${pageTitle} · ELMS`;
  }, [pageTitle]);

  const breadcrumbs = useMemo(() => {
    if (!currentNavItem || currentNavItem.path === homeRoute) {
      return [{ label: 'Home' }, { label: pageTitle }];
    }
    return [
      { label: 'Dashboard', to: homeRoute },
      { label: pageTitle },
    ];
  }, [currentNavItem, homeRoute, pageTitle]);

  const handleConfirmLogout = () => {
    setLogoutDialogOpen(false);
    logout();
    navigate(ROUTES.LOGIN, { replace: true });
  };

  return (
    <div
      className={[
        'dashboard-layout',
        isCollapsed ? 'dashboard-layout--collapsed' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <Sidebar
        isCollapsed={isCollapsed}
        onToggle={toggleSidebar}
        onRequestLogout={() => setLogoutDialogOpen(true)}
      />

      <MobileSidebar
        isOpen={isMobileOpen}
        onClose={closeMobileSidebar}
        onRequestLogout={() => setLogoutDialogOpen(true)}
      />

      <div className="dashboard-layout__main">
        <Header
          title={pageTitle}
          breadcrumbs={breadcrumbs}
          onOpenMobileSidebar={openMobileSidebar}
          onRequestLogout={() => setLogoutDialogOpen(true)}
        />

        <main className="dashboard-layout__content">
          <Outlet />
        </main>

        <footer className="app-footer">
          <span>
            <strong className="app-footer__brand">ELMS</strong> — Employee &amp; Leave Management System
          </span>
          <span>© {new Date().getFullYear()} · v1.0</span>
        </footer>
      </div>

      <ConfirmDialog
        isOpen={logoutDialogOpen}
        onClose={() => setLogoutDialogOpen(false)}
        onConfirm={handleConfirmLogout}
        title="Sign out of ELMS?"
        description="You will need to sign in again to access your workspace."
        confirmLabel="Sign Out"
        cancelLabel="Cancel"
        variant="danger"
      />
    </div>
  );
}

export default DashboardLayout;
