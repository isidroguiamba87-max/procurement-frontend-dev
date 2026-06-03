import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOrders } from '../../hooks/useOrders';
import { useOrderFilters } from '../../hooks/useOrderFilters';
import { OrderStatusBadge } from '../../components/procurement/OrderStatusBadge';
import { ErrorMessage } from '../../components/ui/ErrorMessage';
import { SkeletonRow } from '../../components/ui/SkeletonRow';
import { Button } from '../../components/ui/Button';
import { formatMZN } from '../../utils/currency';
import { formatDate } from '../../utils/date';
import { ORDER_STATUS_SEQUENCE, getStatusConfig } from '../../utils/orderStatus';
import type { PurchaseOrder } from '../../types/order';

const DEPARTAMENTOS = [
  { id: 1, nome: 'Oficina' },
  { id: 2, nome: 'Armazém' },
  { id: 3, nome: 'Piquete' },
  { id: 4, nome: 'HST' },
  { id: 5, nome: 'Administração' },
];

export function OrdersListPage() {
  const navigate = useNavigate();
  const { filters, setStatus, setDepartamento } = useOrderFilters();
  const [dateFilter, setDateFilter] = useState('');
  const { data: ordersRaw, isLoading, isError, error, refetch } = useOrders(filters);

  // Filter by date client-side (the API doesn't support date filtering)
  const orders = dateFilter
    ? ordersRaw?.filter((o: PurchaseOrder) => o.created_at?.startsWith(dateFilter))
    : ordersRaw;

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-800">Ordens de Compra</h1>
        <Button onClick={() => navigate('/procurement/orders/new')}>
          + Nova Ordem
        </Button>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap gap-3">
        <select
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={filters.status ?? ''}
          onChange={(e) => setStatus(e.target.value || undefined)}
        >
          <option value="">Todos os estados</option>
          {ORDER_STATUS_SEQUENCE.map((s) => (
            <option key={s} value={s}>{getStatusConfig(s).label}</option>
          ))}
        </select>

        <select
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={filters.departamento_id ?? ''}
          onChange={(e) => setDepartamento(e.target.value ? Number(e.target.value) : undefined)}
        >
          <option value="">Todos os departamentos</option>
          {DEPARTAMENTOS.map((d) => (
            <option key={d.id} value={d.id}>{d.nome}</option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            title="Filtrar por data"
          />
          {dateFilter && (
            <button
              onClick={() => setDateFilter('')}
              className="text-xs text-gray-400 hover:text-gray-600"
              title="Limpar filtro de data"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Error state */}
      {isError && (
        <ErrorMessage error={error} onRetry={() => refetch()} />
      )}

      {/* Table */}
      {!isError && (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs font-medium text-gray-500 uppercase tracking-wide">
              <tr>
                <th className="px-4 py-3 text-left">Nº Ordem</th>
                <th className="px-4 py-3 text-left">Departamento</th>
                <th className="px-4 py-3 text-left">Estado</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-left">Data</th>
                <th className="px-4 py-3 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {isLoading && Array.from({ length: 5 }).map((_, i) => (
                <SkeletonRow key={i} cols={6} />
              ))}
              {!isLoading && orders?.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-gray-400">
                    Nenhuma ordem encontrada com os filtros aplicados.
                  </td>
                </tr>
              )}
              {!isLoading && orders?.map((order: PurchaseOrder) => (
                <tr
                  key={order.id}
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => navigate(`/procurement/orders/${order.id}`)}
                >
                  <td className="px-4 py-3 font-medium text-blue-600">{order.numero}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {DEPARTAMENTOS.find((d) => d.id === order.departamento_id)?.nome ?? `Dept. ${order.departamento_id}`}
                  </td>
                  <td className="px-4 py-3">
                    <OrderStatusBadge
                      status={order.status}
                      quotationCount={order.status === 'AGUARDANDO_COTACOES' ? (order.quotations?.length ?? 0) : undefined}
                    />
                  </td>
                  <td className="px-4 py-3 text-right text-gray-700">
                    {order.valor_total ? formatMZN(order.valor_total) : '—'}
                  </td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(order.created_at)}</td>
                  <td className="px-4 py-3 text-center">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => { e.stopPropagation(); navigate(`/procurement/orders/${order.id}`); }}
                    >
                      Ver
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
