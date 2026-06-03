import { NavLink, Outlet } from 'react-router-dom';
import { useRole, type UserRole } from '../../context/RoleContext';
import { useWarehouseAlerts } from '../../hooks/useWarehouse';

function SidebarLink({ to, icon, label }: { to: string; icon: string; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
          isActive
            ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600'
            : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
        }`
      }
    >
      <i className={`bi ${icon} text-base`}></i>
      {label}
    </NavLink>
  );
}

const ROLE_DEFAULT_ROUTE: Record<UserRole, string> = {
  DEPARTAMENTO: '/dashboard/departamento',
  PROCUREMENT_MANAGER: '/dashboard/procurement',
  ADMIN: '/dashboard/admin',
  CONTABILIDADE: '/dashboard/contabilidade',
  ARMAZEM: '/warehouse',
};

export function DashboardLayout() {
  const { roleConfig, role, clearRole, canViewOrders, canViewWarehouse } = useRole();
  const { data: alerts } = useWarehouseAlerts();
  const alertCount = alerts?.length ?? 0;
  const dashboardLink = role ? ROLE_DEFAULT_ROUTE[role] : '/dashboard';

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Navbar */}
      <header className="bg-blue-700 text-white h-14 flex items-center justify-between px-6 shadow-md flex-shrink-0">
        {/* Logo */}
        <div className="flex items-center gap-2 font-bold text-lg">
          <span className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
            <i className="bi bi-building text-white text-base"></i>
          </span>
          Aquisição
        </div>

        {/* Center nav */}
        <div className="flex items-center gap-2">
          {canViewWarehouse && (
            <NavLink
              to="/warehouse"
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-white/20' : 'hover:bg-white/10'
                }`
              }
            >
              <i className="bi bi-building-fill-gear"></i> Armazém
              <span className="ml-1 min-w-[1.25rem] h-5 inline-flex items-center justify-center rounded-full bg-red-500 text-xs font-bold px-1">
                {alertCount}
              </span>
            </NavLink>
          )}
        </div>

        {/* User profile */}
        <button
          onClick={clearRole}
          className="flex items-center gap-2 hover:bg-white/10 rounded-lg px-3 py-1.5 transition-colors"
          title="Mudar perfil"
        >
          <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold text-sm">
            {roleConfig?.label?.[0] ?? 'U'}
          </span>
          <span className="text-left hidden sm:block">
            <span className="block text-xs font-semibold leading-none">{roleConfig?.label}</span>
            <span className="block text-xs text-blue-200 leading-none mt-0.5">{roleConfig?.label}</span>
          </span>
          <i className="bi bi-chevron-down text-blue-200 text-xs"></i>
        </button>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-52 bg-white border-r border-gray-200 flex flex-col py-4 px-3 gap-1 flex-shrink-0">
          {/* User card */}
          <div className="flex items-center gap-3 px-3 pb-4 mb-2 border-b border-gray-100">
            <span className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm flex-shrink-0">
              <i className={`bi ${roleConfig?.iconClass ?? 'bi-person-fill'} text-base`} aria-hidden="true"></i>
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-gray-700 truncate">{roleConfig?.label}</p>
              <p className="text-xs text-gray-400">Perfil ativo</p>
            </div>
          </div>

          <p className="text-xs text-gray-400 uppercase tracking-wider px-4 mb-1">Menu</p>

          {canViewOrders && (
            <SidebarLink to={dashboardLink} icon="bi-house-door" label="Dashboard" />
          )}

          {canViewWarehouse && (
            <SidebarLink to="/warehouse" icon="bi-boxes" label="Armazém" />
          )}
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
