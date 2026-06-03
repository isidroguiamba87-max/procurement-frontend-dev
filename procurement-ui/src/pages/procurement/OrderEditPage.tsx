import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useOrderDetail } from '../../hooks/useOrderDetail';
import { useUpdateOrder, useAddOrderItem, useDeleteOrderItem } from '../../hooks/useOrders';
import { Button } from '../../components/ui/Button';
import { FormLayout, TextField, TextAreaField, NumberField, CheckboxField } from '../../components/forms';
import { ErrorMessage } from '../../components/ui/ErrorMessage';
import { SkeletonCard } from '../../components/ui/SkeletonRow';
import { formatMZN } from '../../utils/currency';
import type { CreateOrderItemPayload } from '../../types/order';

const DEPARTAMENTOS = [
  { id: 1, nome: 'Oficina' },
  { id: 2, nome: 'Armazém' },
  { id: 3, nome: 'Piquete' },
  { id: 4, nome: 'HST' },
  { id: 5, nome: 'Administração' },
];

type ItemForm = CreateOrderItemPayload & { _key: number; id?: number; quantidade_recebida?: number; cotacao_id?: number | null; cotacao_item_id?: number | null; status?: string };

type ItemErrors = Partial<Record<keyof CreateOrderItemPayload, string>>;

type FieldErrors = Record<string, string>;

let keyCounter = 0;

function emptyItem(): ItemForm {
  return {
    _key: ++keyCounter,
    descricao: '',
    codigo_item: '',
    quantidade: 1,
    preco_unitario: 0,
    iva_aplicado: false,
    iva_percentagem: undefined,
  };
}

function validateItem(item: ItemForm): ItemErrors {
  const errors: ItemErrors = {};
  if (!item.descricao.trim()) errors.descricao = 'A descrição é obrigatória';
  else if (item.descricao.length > 255) errors.descricao = 'Máximo 255 caracteres';
  if (item.quantidade <= 0) errors.quantidade = 'A quantidade deve ser superior a zero';
  if (item.preco_unitario <= 0) errors.preco_unitario = 'O preço deve ser superior a zero';
  return errors;
}

export function OrderEditPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const orderId = Number(id);
  const { data: order, isLoading, isError, error, refetch } = useOrderDetail(orderId);
  const updateOrder = useUpdateOrder();
  const addOrderItem = useAddOrderItem();
  const deleteOrderItem = useDeleteOrderItem();

  const [dataEntrega, setDataEntrega] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [items, setItems] = useState<ItemForm[]>([]);
  const [itemErrors, setItemErrors] = useState<Record<number, ItemErrors>>({});
  const [headerErrors, setHeaderErrors] = useState<FieldErrors>({});
  const [apiError, setApiError] = useState<unknown>(null);
  const [initialized, setInitialized] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (!initialized && order) {
      setDataEntrega(order.data_entrega_esperada ?? '');
      setObservacoes(order.observacoes ?? '');
      setItems(
        (order.items ?? []).map((item) => ({
          _key: ++keyCounter,
          id: item.id,
          descricao: item.descricao,
          codigo_item: item.codigo_item ?? '',
          quantidade: item.quantidade,
          preco_unitario: item.preco_unitario,
          iva_aplicado: item.iva_aplicado,
          iva_percentagem: item.iva_percentagem ?? undefined,
          quantidade_recebida: item.quantidade_recebida,
          cotacao_id: item.cotacao_id,
          cotacao_item_id: item.cotacao_item_id,
          status: item.status,
        }))
      );
      setInitialized(true);
    }
  }, [initialized, order]);

  function updateItem(key: number, field: keyof ItemForm, value: unknown) {
    setItems((prev) => prev.map((item) => item._key === key ? { ...item, [field]: value } : item));
    setItemErrors((prev) => {
      const updated = { ...prev };
      if (updated[key]) {
        const { [field as keyof CreateOrderItemPayload]: _removed, ...rest } = updated[key];
        updated[key] = rest;
      }
      return updated;
    });
  }

  function addItem() {
    setItems((prev) => [...prev, emptyItem()]);
  }

  function removeItem(key: number) {
    setItems((prev) => prev.filter((item) => item._key !== key));
  }

  function validate(): boolean {
    let valid = true;
    const newItemErrors: Record<number, ItemErrors> = {};
    const newHeaderErrors: FieldErrors = {};

    if (!dataEntrega) {
      newHeaderErrors.data_entrega = 'A data de entrega é obrigatória';
      valid = false;
    } else if (dataEntrega < today) {
      newHeaderErrors.data_entrega = 'A data de entrega não pode ser no passado';
      valid = false;
    }

    if (items.length === 0) {
      newHeaderErrors.items = 'A ordem deve ter pelo menos um item';
      valid = false;
    }

    items.forEach((item) => {
      const errs = validateItem(item);
      if (Object.keys(errs).length > 0) {
        newItemErrors[item._key] = errs;
        valid = false;
      }
    });

    setHeaderErrors(newHeaderErrors);
    setItemErrors(newItemErrors);
    return valid;
  }

  async function handleSave() {
    if (!validate()) return;
    setApiError(null);

    try {
      await updateOrder.mutateAsync({ id: orderId, data: { data_entrega_esperada: dataEntrega, observacoes: observacoes || null } });

      const originalItemIds = order?.items?.map((item) => item.id) ?? [];
      await Promise.all(originalItemIds.map((itemId) => deleteOrderItem.mutateAsync({ orderId, itemId })));

      const currentItems = items.map((item) => ({
        codigo_item: item.codigo_item ?? null,
        descricao: item.descricao,
        quantidade: item.quantidade,
        preco_unitario: item.preco_unitario,
        iva_aplicado: item.iva_aplicado,
        iva_percentagem: item.iva_aplicado ? item.iva_percentagem ?? null : null,
      }));

      await Promise.all(currentItems.map((item) => addOrderItem.mutateAsync({ orderId, item })));

      navigate(`/procurement/orders/${orderId}`);
    } catch (err) {
      setApiError(err);
    }
  }

  if (isLoading) return <SkeletonCard />;
  if (isError) return <ErrorMessage error={error} onRetry={() => refetch()} />;
  if (!order) return null;

  const subtotal = items.reduce((sum, item) => sum + item.preco_unitario * item.quantidade, 0);
  const totalIva = items.reduce((sum, item) => {
    if (item.iva_aplicado && item.iva_percentagem) {
      return sum + item.preco_unitario * item.quantidade * (item.iva_percentagem / 100);
    }
    return sum;
  }, 0);

  const isSaving = updateOrder.isPending || addOrderItem.isPending || deleteOrderItem.isPending;

  return (
    <FormLayout
      title={`Editar Ordem ${order.numero}`}
      onBack={() => navigate(-1)}
      error={apiError}
      actions={(
        <>
          <Button variant="secondary" onClick={() => navigate(-1)} disabled={isSaving}>
            Cancelar
          </Button>
          <Button onClick={handleSave} loading={isSaving} disabled={isSaving}>
            Salvar Alterações
          </Button>
        </>
      )}
    >
      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <h2 className="mb-4 text-sm font-semibold text-gray-700">Informação da Ordem</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">Departamento</label>
            <div className="rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-700">{DEPARTAMENTOS.find((d) => d.id === order.departamento_id)?.nome ?? `Dept. ${order.departamento_id}`}</div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">Data de Entrega *</label>
            <input
              type="date"
              value={dataEntrega}
              min={today}
              onChange={(e) => { setDataEntrega(e.target.value); setHeaderErrors((p) => ({ ...p, data_entrega: '' })); }}
              className={`w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${headerErrors.data_entrega ? 'border-red-400' : 'border-gray-300'}`}
            />
            {headerErrors.data_entrega && <p className="mt-1 text-xs text-red-600">{headerErrors.data_entrega}</p>}
          </div>
          <TextAreaField label="Observações" value={observacoes} onChange={setObservacoes} rows={2} />
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-700">Items da Ordem</h2>
          <Button size="sm" variant="secondary" onClick={addItem}>+ Adicionar Item</Button>
        </div>

        {headerErrors.items && <p className="mb-3 text-xs text-red-600">{headerErrors.items}</p>}

        <div className="space-y-4">
          {items.map((item, index) => {
            const errs = itemErrors[item._key] ?? {};
            const lineTotal = item.preco_unitario * item.quantidade;
            return (
              <div key={item._key} className="rounded-md border border-gray-200 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-500">Item {index + 1}</span>
                  <div className="flex items-center gap-2">
                    {lineTotal > 0 && <span className="text-xs font-medium text-gray-700">{formatMZN(lineTotal)}</span>}
                    <button
                      onClick={() => removeItem(item._key)}
                      className="text-xs text-red-400 hover:text-red-600"
                    >
                      🗑 Remover
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <TextField
                      label="Descrição *"
                      value={item.descricao}
                      onChange={(v) => updateItem(item._key, 'descricao', v)}
                      placeholder="Ex: Filtro de Óleo"
                      error={errs.descricao}
                      maxLength={255}
                    />
                  </div>

                  <TextField
                    label="Código (opcional)"
                    value={item.codigo_item ?? ''}
                    onChange={(v) => updateItem(item._key, 'codigo_item', v)}
                    placeholder="FIL-001"
                  />

                  <NumberField label="Quantidade *" value={item.quantidade} onChange={(v) => updateItem(item._key, 'quantidade', v)} min={1} />

                  <NumberField label="Preço Unitário (MZN) *" value={item.preco_unitario || ''} onChange={(v) => updateItem(item._key, 'preco_unitario', v)} min={0.01} step={0.01} />

                  <div className="flex items-center gap-3">
                    <CheckboxField label="IVA aplicado" checked={item.iva_aplicado} onChange={(v) => updateItem(item._key, 'iva_aplicado', v)} />
                    {item.iva_aplicado && (
                      <NumberField label="% IVA" value={item.iva_percentagem ?? ''} onChange={(v) => updateItem(item._key, 'iva_percentagem', v)} min={0} max={100} />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 border-t border-gray-200 pt-3 text-right text-sm">
          <p className="text-gray-600">Subtotal (sem IVA): <strong>{formatMZN(subtotal)}</strong></p>
          {totalIva > 0 && <p className="text-gray-500">IVA: <strong>{formatMZN(totalIva)}</strong></p>}
          <p className="text-base font-semibold text-gray-800">Total: {formatMZN(subtotal + totalIva)}</p>
        </div>
      </div>
    </FormLayout>
  );
}
