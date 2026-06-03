import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCreateOrder } from '../../hooks/useOrders';
import { useSubmitOrder } from '../../hooks/useOrders';
import { Button } from '../../components/ui/Button';
import { FormLayout, TextField, SelectField, TextAreaField, NumberField, CheckboxField } from '../../components/forms';
import { formatMZN } from '../../utils/currency';
import type { CreateOrderItemPayload } from '../../types/order';

const DEPARTAMENTOS = [
  { id: 1, nome: 'Oficina' },
  { id: 2, nome: 'Armazém' },
  { id: 3, nome: 'Piquete' },
  { id: 4, nome: 'HST' },
  { id: 5, nome: 'Administração' },
];

type ItemForm = CreateOrderItemPayload & { _key: number };

type ItemErrors = Partial<Record<keyof CreateOrderItemPayload, string>>;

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

export function OrderNewPage() {
  const navigate = useNavigate();
  const createOrder = useCreateOrder();
  const submitOrder = useSubmitOrder();

  const [departamento_id, setDepartamento] = useState<number>(1);
  const [data_entrega, setDataEntrega] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [items, setItems] = useState<ItemForm[]>([emptyItem()]);
  const [itemErrors, setItemErrors] = useState<Record<number, ItemErrors>>({});
  const [headerErrors, setHeaderErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<unknown>(null);

  const today = new Date().toISOString().split('T')[0];

  function updateItem(key: number, field: keyof ItemForm, value: unknown) {
    setItems((prev) =>
      prev.map((item) => item._key === key ? { ...item, [field]: value } : item)
    );
    // Clear error on change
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
    if (items.length === 1) return; // no-op
    setItems((prev) => prev.filter((i) => i._key !== key));
  }

  function validate(): boolean {
    let valid = true;
    const newItemErrors: Record<number, ItemErrors> = {};
    const newHeaderErrors: Record<string, string> = {};

    if (!data_entrega) {
      newHeaderErrors.data_entrega = 'A data de entrega é obrigatória';
      valid = false;
    } else if (data_entrega < today) {
      newHeaderErrors.data_entrega = 'A data de entrega não pode ser no passado';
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

  function buildPayload() {
    return {
      departamento_id,
      data_entrega_esperada: data_entrega,
      observacoes: observacoes || undefined,
      items: items.map(({ _key: _k, ...item }) => ({
        ...item,
        codigo_item: item.codigo_item || undefined,
        iva_percentagem: item.iva_aplicado ? item.iva_percentagem : undefined,
      })),
    };
  }

  async function handleSaveDraft() {
    if (!validate()) return;
    setApiError(null);
    try {
      await createOrder.mutateAsync(buildPayload());
      navigate('/procurement/orders');
    } catch (err) {
      setApiError(err);
    }
  }

  async function handleSubmit() {
    if (!validate()) return;
    setApiError(null);
    try {
      const order = await createOrder.mutateAsync(buildPayload());
      await submitOrder.mutateAsync(order.id);
      navigate(`/procurement/orders/${order.id}`);
    } catch (err) {
      setApiError(err);
    }
  }

  const isLoading = createOrder.isPending || submitOrder.isPending;

  const subtotal = items.reduce((s, i) => s + i.preco_unitario * i.quantidade, 0);
  const totalIva = items.reduce((s, i) => {
    if (i.iva_aplicado && i.iva_percentagem) {
      return s + i.preco_unitario * i.quantidade * (i.iva_percentagem / 100);
    }
    return s;
  }, 0);

  return (
    <FormLayout
      title="Nova Requisição de Compra"
      onBack={() => navigate(-1)}
      error={apiError}
      actions={(
        <>
          <Button variant="secondary" onClick={handleSaveDraft} loading={isLoading} disabled={isLoading}>
            Salvar Rascunho
          </Button>
          <Button onClick={handleSubmit} loading={isLoading} disabled={isLoading}>
            Submeter
          </Button>
        </>
      )}
    >
      {/* Cabeçalho */}
      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <h2 className="mb-4 text-sm font-semibold text-gray-700">Informação da Ordem</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SelectField
            label="Departamento *"
            value={departamento_id}
            onChange={(v) => setDepartamento(Number(v))}
            options={DEPARTAMENTOS.map(d => ({ value: d.id, label: d.nome }))}
          />

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">Data de Entrega *</label>
            <input
              type="date"
              value={data_entrega}
              min={today}
              onChange={(e) => { setDataEntrega(e.target.value); setHeaderErrors((p) => ({ ...p, data_entrega: '' })); }}
              className={`w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${headerErrors.data_entrega ? 'border-red-400' : 'border-gray-300'}`}
            />
            {headerErrors.data_entrega && <p className="mt-1 text-xs text-red-600">{headerErrors.data_entrega}</p>}
          </div>

          <TextAreaField label="Observações" value={observacoes} onChange={setObservacoes} rows={2} />
        </div>
      </div>

      {/* Items */}
      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-700">Items a Comprar</h2>
          <Button size="sm" variant="secondary" onClick={addItem}>+ Adicionar Item</Button>
        </div>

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
                      disabled={items.length === 1}
                      className="text-xs text-red-400 hover:text-red-600 disabled:opacity-30"
                    >
                      🗑 Remover
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <TextField label="Descrição *" value={item.descricao} onChange={(v) => updateItem(item._key, 'descricao', v)} placeholder="Ex: Filtro de Óleo" error={errs.descricao} maxLength={255} />
                  </div>

                  <TextField label="Código (opcional)" value={item.codigo_item ?? ''} onChange={(v) => updateItem(item._key, 'codigo_item', v)} placeholder="FIL-001" />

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

        {/* Totals */}
        <div className="mt-4 border-t border-gray-200 pt-3 text-right text-sm">
          <p className="text-gray-600">Subtotal (sem IVA): <strong>{formatMZN(subtotal)}</strong></p>
          {totalIva > 0 && <p className="text-gray-500">IVA: <strong>{formatMZN(totalIva)}</strong></p>}
          <p className="text-base font-semibold text-gray-800">Total: {formatMZN(subtotal + totalIva)}</p>
        </div>
      </div>
    </FormLayout>
  );
}
