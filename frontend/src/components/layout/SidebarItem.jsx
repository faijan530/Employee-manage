import { NavLink } from 'react-router-dom';
import '@/styles/components/sidebarItem.css';

function SidebarItem({ item, collapsed = false, onNavigate = null }) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.path}
      title={collapsed ? item.label : undefined}
      aria-label={collapsed ? item.label : undefined}
      onClick={onNavigate || undefined}
      className={({ isActive }) =>
        [
          'sidebar-item',
          isActive ? 'sidebar-item--active' : '',
          collapsed ? 'sidebar-item--collapsed' : '',
        ]
          .filter(Boolean)
          .join(' ')
      }
    >
      <Icon size={19} className="sidebar-item__icon" aria-hidden="true" />
      {!collapsed && <span className="sidebar-item__label">{item.label}</span>}
    </NavLink>
  );
}

export default SidebarItem;
