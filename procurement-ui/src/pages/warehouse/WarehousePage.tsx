import { useState } from 'react';
import { useWarehouseItems, useWarehouseAlerts, useWarehouseItem } from '../../hooks/useWarehouse';
import { ErrorMessage } from '../../components/ui/ErrorMessage';
import { SkeletonRow } from '../../components/ui/SkeletonRow';
import { formatDate, formatDateTime } from '../../utils/date';
import { formatMZN } from '../../utils/currency';
import type { AlertType } from '../../types/warehouse';

const ALERT_CONFIG: Record<AlertType, { label: string; color: string }> = {
  STOCK_CRITICO:             { label: 'Stock Crítico',           color: 'bg-red-100 border-red-300 text-red-800' },
  REABASTECIMENTO_NECESSARIO: { label: 'Reabastecimento Necessário', color: 'bg-yellow-100 border-yellow-300 text-yellow-800' },
  STOCK_MAXIMO:              { label: 'Stock Acima do Máximo',   color: 'bg-blue-100 border-blue-300 text-blue-800' },
};

function getStockStatus(item: { quantidade_atual: number; quantidade_minima: number | null; quantidade_maxima: number | null }) {
  if (item.quantidade_minima != null && item.quantidade_atual < item.quantidade_minima) {
    return { label: 'Crítico', rowClass: 'bg-red-50', badgeClass: 'bg-red-100 text-red-700' };
  }
  if (item.quantidade_maxima != null && item.quantidade_atual > item.quantidade_maxima) {
    return { label: 'Excesso', rowClass: 'bg-yellow-50', badgeClass: 'bg-yellow-100 text-yellow-700' };
  }
  return { label: 'OK', rowClass: '', badgeClass: 'bg-green-100 text-green-700' };
}

export function WarehousePage() {
  const { data: items, isLoading: itemsLoading, isError: itemsError, error: itemsErr, refetch: refetchItems } = useWarehouseItems();
  const { data: alerts, isLoading: alertsLoading } = useWarehouseAlerts();
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);
  const { data: itemDetail, isLoading: detailLoading, isError: detailError, error: detailErr } = useWarehouseItem(selectedItemId ?? 0);

  const activeAlerts = alerts ?? [];

  // Group alerts by type
  const alertsByType = {
    critico: activeAlerts.filter(a => a.tipo_alerta === 'STOCK_CRITICO').length,
    reabastecimento: activeAlerts.filter(a => a.tipo_alerta === 'REABASTECIMENTO_NECESSARIO').length,
    maximo: activeAlerts.filter(a => a.tipo_alerta === 'STOCK_MAXIMO').length,
  };

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold text-gray-800">Armazém</h1>

      {/* Alert Summary Cards */}
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wide text-red-600">Stock Crítico</p>
              <p className="mt-1 text-2xl font-bold text-red-700">{alertsByType.critico}</p>
            </div>
            <i className="bi bi-exclamation-circle text-3xl text-red-400"></i>
          </div>
        </div>
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wide text-yellow-600">Reabastecimento</p>
              <p className="mt-1 text-2xl font-bold text-yellow-700">{alertsByType.reabastecimento}</p>
            </div>
            <i className="bi bi-exclamation-triangle text-3xl text-yellow-400"></i>
          </div>
        </div>
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wide text-blue-600">Stock Acima Máximo</p>
              <p className="mt-1 text-2xl font-bold text-blue-700">{alertsByType.maximo}</p>
            </div>
            <i className="bi bi-info-circle text-3xl text-blue-400"></i>
          </div>
        </div>
      </div>

      {/* Alerts Detail */}
      <div className="mb-6">
        {alertsLoading && <div className="h-12 animate-pulse rounded-lg bg-gray-100" />}
        {!alertsLoading && activeAlerts.length === 0 && (
          <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            ✅ Sem alertas activos
          </div>
        )}
        {!alertsLoading && activeAlerts.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-gray-700">🔔 Alertas ({activeAlerts.length})</h2>
            {activeAlerts.map((alert) => {
              const config = ALERT_CONFIG[alert.tipo_alerta];
              return (
                <div key={alert.id} className={`flex items-center justify-between rounded-lg border px-4 py-2 text-sm ${config.color}`}>
                  <span><strong>{alert.nome ?? `Artigo #${alert.artigo_id}`}</strong> — {config.label}</span>
                  <span className="text-xs">{formatDate(alert.data_criacao)}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Stock table */}
        <div className="lg:col-span-2">
          <h2 className="mb-2 text-sm font-semibold text-gray-700">📦 Stock Actual</h2>
          {itemsError && <ErrorMessage error={itemsErr} onRetry={() => refetchItems()} />}
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs font-medium text-gray-500 uppercase tracking-wide">
                <tr>
                  <th className="px-3 py-3 text-left">Código</th>
                  <th className="px-3 py-3 text-left">Nome</th>
                  <th className="px-3 py-3 text-right">Qtd.</th>
                  <th className="px-3 py-3 text-center">Mín/Máx</th>
                  <th className="px-3 py-3 text-center">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {itemsLoading && Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} cols={5} />)}
                {!itemsLoading && items?.map((item) => {
                  const status = getStockStatus(item);
                  const isSelected = selectedItemId === item.id;
                  return (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedItemId(isSelected ? null : item.id)}
                      className={`cursor-pointer ${status.rowClass} ${isSelected ? 'ring-2 ring-inset ring-blue-400' : 'hover:bg-gray-50'}`}
                    >
                      <td className="px-3 py-2 font-mono text-xs text-gray-600">{item.codigo}</td>
                      <td className="px-3 py-2 font-medium text-gray-800">{item.nome}</td>
                      <td className="px-3 py-2 text-right font-semibold">{item.quantidade_atual} <span className="text-xs font-normal text-gray-400">{item.unidade_medida}</span></td>
                      <td className="px-3 py-2 text-center text-xs text-gray-500">
                        {item.quantidade_minima ?? '—'}/{item.quantidade_maxima ?? '—'}
                      </td>
                      <td className="px-3 py-2 text-center">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${status.badgeClass}`}>
                          {status.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Item detail / transaction history */}
        <div>
          {selectedItemId == null ? (
            <div className="rounded-lg border border-dashed border-gray-300 p-6 text-center text-sm text-gray-400">
              Clique num artigo para ver o histórico de transações
            </div>
          ) : (
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              {detailLoading && <div className="animate-pulse space-y-2"><div className="h-4 bg-gray-200 rounded" /><div className="h-3 bg-gray-100 rounded w-2/3" /></div>}
              {detailError && <ErrorMessage error={detailErr} />}
              {itemDetail && (
                <>
                  <div className="mb-3">
                    <h3 className="font-semibold text-gray-800">{itemDetail.nome}</h3>
                    <p className="text-xs text-gray-500">{itemDetail.codigo} · {itemDetail.categoria}</p>
                    {itemDetail.preco_unitario && (
                      <p className="text-xs text-gray-500">Preço unitário: {formatMZN(itemDetail.preco_unitario)}</p>
                    )}
                  </div>
                  <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">Histórico de Transações</h4>
                  {(itemDetail.transactions ?? []).length === 0 ? (
                    <p className="text-xs text-gray-400">Sem transações registadas.</p>
                  ) : (
                    <div className="space-y-1.5 max-h-80 overflow-y-auto">
                      {(itemDetail.transactions ?? [])
                        .slice()
                        .sort((a, b) => new Date(b.data_movimento).getTime() - new Date(a.data_movimento).getTime())
                        .map((tx) => (
                          <div key={tx.id} className="flex items-center justify-between rounded bg-gray-50 px-2 py-1.5 text-xs">
                            <div>
                              <span className={`font-medium ${tx.tipo_movimento === 'ENTRADA' ? 'text-green-700' : 'text-red-600'}`}>
                                {tx.tipo_movimento}
                              </span>
                              {tx.referencia_documento && <span className="ml-1 text-gray-400">· {tx.referencia_documento}</span>}
                            </div>
                            <div className="text-right">
                              <div className="font-semibold">{tx.tipo_movimento === 'ENTRADA' ? '+' : '-'}{tx.quantidade}</div>
                              <div className="text-gray-400">{formatDateTime(tx.data_movimento)}</div>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
