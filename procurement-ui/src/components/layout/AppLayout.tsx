import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { useWarehouseAlerts } from '../../hooks/useWarehouse';
import { useRole } from '../../context/RoleContext';

export function AppLayout() {
  const { data: alerts } = useWarehouseAlerts();
  const alertCount = alerts?.length ?? 0;
  const { roleConfig, clearRole } = useRole();

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar alertCount={alertCount} />

      {/* Role indicator bar */}
      {roleConfig && (
        <div className="bg-blue-900 border-b border-blue-700 px-4 py-1.5 flex items-center justify-between">
          <span className="text-xs text-blue-200 flex items-center gap-1">
            <i className={`bi ${roleConfig.iconClass} text-sm`} aria-hidden="true"></i>
            <span>A usar como: <strong className="text-white">{roleConfig.label}</strong></span>
          </span>
          <button
            onClick={clearRole}
            className="text-xs text-blue-300 hover:text-white transition-colors"
          >
            Mudar perfil
          </button>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
