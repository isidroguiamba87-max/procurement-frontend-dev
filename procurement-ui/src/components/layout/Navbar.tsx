import { NavLink } from 'react-router-dom';
import { useRole } from '../../context/RoleContext';

interface NavbarProps {
  alertCount?: number;
}

export function Navbar({ alertCount = 0 }: NavbarProps) {
  const { canViewOrders, canViewWarehouse } = useRole();

  const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
    [
      'flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors',
      isActive
        ? 'bg-blue-700 text-white'
        : 'text-blue-100 hover:bg-blue-600 hover:text-white',
    ].join(' ');

  return (
    <nav className="bg-blue-800 shadow-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 items-center justify-between">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 text-white"><i className="bi bi-building text-lg"></i></span>
            <span className="text-white font-semibold text-base tracking-wide">
              Procurement
            </span>
          </div>

          {/* Navigation links — shown based on role */}
          <div className="flex items-center gap-1">
            {canViewOrders && (
              <NavLink to="/procurement/orders" className={navLinkClasses}>
                <i className="bi bi-cart3"></i>
                <span>Ordens de Compra</span>
              </NavLink>
            )}

            {canViewWarehouse && (
              <NavLink to="/warehouse" className={navLinkClasses}>
                <i className="bi bi-building-fill-gear"></i>
                <span>Armazém</span>
                {/* Alert badge — always visible per R9.7 */}
                <span
                  className={[
                    'ml-1 inline-flex items-center justify-center rounded-full px-1.5 py-0.5',
                    'min-w-[1.25rem] text-xs font-bold leading-none',
                    alertCount > 0
                      ? 'bg-red-500 text-white'
                      : 'bg-red-300 text-white',
                  ].join(' ')}
                  aria-label={`${alertCount} alerta${alertCount !== 1 ? 's' : ''} de armazém`}
                >
                  {alertCount}
                </span>
              </NavLink>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
