import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './queryClient';
import { RoleProvider, useRole, type UserRole } from './context/RoleContext';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { NotFoundPage } from './pages/NotFoundPage';
import { RoleSelectPage } from './pages/RoleSelectPage';
import { DashboardPage } from './pages/DashboardPage';
import { OrdersListPage } from './pages/procurement/OrdersListPage';
import { OrderNewPage } from './pages/procurement/OrderNewPage';
import { OrderEditPage } from './pages/procurement/OrderEditPage';
import { OrderDetailPage } from './pages/procurement/OrderDetailPage';
import { QuotationNewPage } from './pages/procurement/QuotationNewPage';
import { QuotationSelectPage } from './pages/procurement/QuotationSelectPage';
import { WarehousePage } from './pages/warehouse/WarehousePage';

function RequirePermission({ permission, children }: { permission: string | string[]; children: React.ReactNode }) {
  const { can } = useRole();
  const allowed = Array.isArray(permission) ? permission.some(can) : can(permission);
  if (!allowed) {
    return (
      <div className="flex flex-col items-center py-20 text-center">
        <p className="text-5xl">🚫</p>
        <h2 className="mt-4 text-lg font-semibold text-gray-700">Acesso não autorizado</h2>
        <p className="mt-2 text-sm text-gray-500">O seu perfil não tem permissão para aceder a esta página.</p>
      </div>
    );
  }
  return <>{children}</>;
}

const ROLE_DEFAULT_ROUTE: Record<UserRole, string> = {
  DEPARTAMENTO: '/dashboard/departamento',
  PROCUREMENT_MANAGER: '/dashboard/procurement',
  ADMIN: '/dashboard/admin',
  CONTABILIDADE: '/dashboard/contabilidade',
  ARMAZEM: '/warehouse',
};

function AppRoutes() {
  const { role, canViewOrders, canViewWarehouse } = useRole();

  if (!role) return <RoleSelectPage />;

  const defaultRoute = ROLE_DEFAULT_ROUTE[role];

  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        <Route index element={<Navigate to={defaultRoute} replace />} />
        <Route path="/dashboard" element={<Navigate to={defaultRoute} replace />} />
        <Route path="/dashboard/departamento" element={canViewOrders ? <DashboardPage /> : <Navigate to="/warehouse" replace />} />
        <Route path="/dashboard/procurement" element={canViewOrders ? <DashboardPage /> : <Navigate to="/warehouse" replace />} />
        <Route path="/dashboard/admin" element={canViewOrders ? <DashboardPage /> : <Navigate to="/warehouse" replace />} />
        <Route path="/dashboard/contabilidade" element={canViewOrders ? <DashboardPage /> : <Navigate to="/warehouse" replace />} />
        <Route path="/procurement/orders" element={canViewOrders ? <OrdersListPage /> : <Navigate to="/warehouse" replace />} />
        <Route path="/procurement/orders/new" element={<RequirePermission permission="create_po"><OrderNewPage /></RequirePermission>} />
        <Route path="/procurement/orders/:id" element={canViewOrders ? <OrderDetailPage /> : <Navigate to="/warehouse" replace />} />
        <Route path="/procurement/orders/:id/edit" element={<RequirePermission permission={['edit_all_po', 'edit_own_po']}><OrderEditPage /></RequirePermission>} />
        <Route path="/procurement/orders/:id/quotations/new" element={<RequirePermission permission="add_quotations"><QuotationNewPage /></RequirePermission>} />
        <Route path="/procurement/orders/:id/quotations/select" element={<RequirePermission permission="compare_quotations"><QuotationSelectPage /></RequirePermission>} />
        <Route path="/warehouse" element={canViewWarehouse ? <WarehousePage /> : <Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RoleProvider>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <AppRoutes />
        </BrowserRouter>
      </RoleProvider>
    </QueryClientProvider>
  );
}

export default App;
