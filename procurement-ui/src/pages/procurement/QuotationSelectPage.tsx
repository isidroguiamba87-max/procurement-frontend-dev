import { useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useOrderDetail } from '../../hooks/useOrderDetail';
import { useQuotations, useSelectQuotations } from '../../hooks/useQuotations';
import { Button } from '../../components/ui/Button';
import { ErrorMessage } from '../../components/ui/ErrorMessage';
import { SkeletonCard } from '../../components/ui/SkeletonRow';
import { formatMZN } from '../../utils/currency';
import { isImageMimeType } from '../../utils/fileUtils';
import type { MixedVendorSelection } from '../../types/quotation';

export function QuotationSelectPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const orderId = Number(id);

  const { data: order, isLoading: orderLoading } = useOrderDetail(orderId);
  const { data: quotations, isLoading: quotationsLoading } = useQuotations(orderId);
  const selectQuotations = useSelectQuotations(orderId);

  // Map: orderItemId -> selection
  const [selections, setSelections] = useState<Map<number, MixedVendorSelection>>(new Map());
  const [validationErrors, setValidationErrors] = useState<number[]>([]);
  const [apiError, setApiError] = useState<unknown>(null);

  const orderItems = order?.items ?? [];

  function selectItem(orderItemId: number, quotationId: number, quotationItemId: number) {
    setSelections((prev) => {
      const next = new Map(prev);
      next.set(orderItemId, { orderItemId, quotationId, quotationItemId });
      return next;
    });
    setValidationErrors((prev) => prev.filter((id) => id !== orderItemId));
  }

  // Lowest price per item row
  const lowestPriceMap = useMemo(() => {
    const map = new Map<number, number>();
    orderItems.forEach((orderItem) => {
      let min = Infinity;
      quotations?.forEach((q) => {
        q.items?.forEach((qi) => {
          if (qi.ordem_item_id === orderItem.id && qi.preco_unitario != null) {
            if (qi.preco_unitario < min) min = qi.preco_unitario;
          }
        });
      });
      if (min !== Infinity) map.set(orderItem.id, min);
    });
    return map;
  }, [orderItems, quotations]);

  // Grand total
  const grandTotal = useMemo(() => {
    let total = 0;
    selections.forEach((sel) => {
      const q = quotations?.find((q) => q.id === sel.quotationId);
      const qi = q?.items?.find((i) => i.id === sel.quotationItemId);
      if (qi?.preco_unitario && qi?.quantidade) {
        total += qi.preco_unitario * qi.quantidade;
      }
    });
    return total;
  }, [selections, quotations]);

  async function handleSave() {
    const missing = orderItems
      .filter((oi) => !selections.has(oi.id))
      .map((oi) => oi.id);
    if (missing.length > 0) {
      setValidationErrors(missing);
      return;
    }
    setApiError(null);
    try {
      await selectQuotations.mutateAsync(Array.from(selections.values()));
      navigate(`/procurement/orders/${orderId}`);
    } catch (err) {
      setApiError(err);
    }
  }

  const hasApiError = apiError != null;

  function handleViewFile(fileUrl: string | null) {
    if (!fileUrl) return;
    const url = fileUrl.startsWith('http') ? fileUrl : `http://localhost:3001${fileUrl}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function handleDownloadFile(fileUrl: string | null, fileName: string | null) {
    if (!fileUrl) return;
    const url = fileUrl.startsWith('http') ? fileUrl : `http://localhost:3001${fileUrl}`;
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName ?? 'cotacao';
    a.click();
  }

  if (orderLoading || quotationsLoading) return <SkeletonCard />;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-800">Comparar Cotações</h1>
          {order && <p className="text-sm text-gray-500">{order.numero}</p>}
        </div>
        <button onClick={() => navigate(-1)} className="text-sm text-gray-500 hover:text-gray-700">← Voltar</button>
      </div>

      {hasApiError && <div className="mb-4"><ErrorMessage error={apiError} /></div>}

      {/* Supplier header row */}
      <div className="mb-4 overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Item</th>
              {quotations?.map((q, i) => (
                <th key={q.id} className="px-4 py-3 text-center text-xs font-semibold text-gray-700">
                  <div className="flex flex-col items-center gap-1">
                    <span>Cotação {i + 1}</span>
                    <div className="flex gap-1">
                      {q.file_url ? (
                        <>
                          <button onClick={() => handleViewFile(q.file_url)}
                            className="rounded bg-blue-50 px-2 py-0.5 text-xs text-blue-600 hover:bg-blue-100">
                            {q.file_mime_type && isImageMimeType(q.file_mime_type) ? '🖼 Ver' : '📄 Ver'}
                          </button>
                          <button onClick={() => handleDownloadFile(q.file_url, q.file_name)}
                            className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600 hover:bg-gray-200">
                            ⬇ Baixar
                          </button>
                        </>
                      ) : (
                        <span className="text-xs text-gray-400 italic">Sem ficheiro</span>
                      )}
                    </div>
                    {q.prazo_entrega_dias != null && (
                      <span className="text-xs text-gray-400">{q.prazo_entrega_dias} dia(s) · {q.condicoes_pagamento ?? '—'}</span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {orderItems.map((orderItem) => {
              const isError = validationErrors.includes(orderItem.id);
              return (
                <tr key={orderItem.id} className={isError ? 'bg-red-50' : 'hover:bg-gray-50'}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-800">{orderItem.descricao}</div>
                    <div className="text-xs text-gray-500">Qtd: {orderItem.quantidade}</div>
                    {isError && <p className="mt-0.5 text-xs text-red-600">Selecione um fornecedor</p>}
                  </td>
                  {quotations?.map((q) => {
                    const qItem = q.items?.find((qi) => qi.ordem_item_id === orderItem.id);
                    const isSelected = selections.get(orderItem.id)?.quotationId === q.id;
                    const isLowest = qItem?.preco_unitario != null &&
                      lowestPriceMap.get(orderItem.id) === qItem.preco_unitario;

                    return (
                      <td key={q.id} className="px-4 py-3 text-center">
                        {qItem ? (
                          <div className={`rounded-md border-2 p-2 transition-colors ${
                            isSelected ? 'border-blue-500 bg-blue-50' :
                            isLowest ? 'border-green-400 bg-green-50' : 'border-transparent'
                          }`}>
                            <div className={`text-sm font-semibold ${isLowest ? 'text-green-700' : 'text-gray-800'}`}>
                              {formatMZN(qItem.preco_unitario ?? 0)}
                              {isLowest && <span className="ml-1 text-xs">✨</span>}
                            </div>
                            <div className="text-xs text-gray-500">
                              Total: {formatMZN((qItem.preco_unitario ?? 0) * (qItem.quantidade ?? 0))}
                            </div>
                            <Button
                              size="sm"
                              variant={isSelected ? 'primary' : 'secondary'}
                              className="mt-1.5 w-full text-xs"
                              onClick={() => qItem.id && selectItem(orderItem.id, q.id, qItem.id)}
                            >
                              {isSelected ? '✓ Selecionado' : 'Selecionar'}
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400 italic">Sem cotação</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Grand total + save */}
      <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-4 py-3">
        <div>
          <span className="text-sm text-gray-600">Total selecionado: </span>
          <span className="text-base font-semibold text-gray-800">{formatMZN(grandTotal)}</span>
          <span className="ml-2 text-xs text-gray-400">({selections.size}/{orderItems.length} itens selecionados)</span>
        </div>
        <Button onClick={handleSave} loading={selectQuotations.isPending} disabled={selectQuotations.isPending}>
          Salvar Seleção
        </Button>
      </div>
    </div>
  );
}
