import { apiRequest } from './client';
import type { PurchaseOrder, CreateOrderPayload, OrderItem } from '../types/order';

export type OrderFilters = {
  status?: string;
  departamento_id?: number;
};

export const ordersApi = {
  list: (filters?: OrderFilters): Promise<PurchaseOrder[]> => {
    const params = new URLSearchParams();
    if (filters?.status) params.set('status', filters.status);
    if (filters?.departamento_id != null) params.set('departamento_id', String(filters.departamento_id));
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiRequest<PurchaseOrder[]>(`/procurement/orders${query}`);
  },
  get: (id: number): Promise<PurchaseOrder> =>
    apiRequest<PurchaseOrder>(`/procurement/orders/${id}`),
  create: (data: CreateOrderPayload): Promise<PurchaseOrder> =>
    apiRequest<PurchaseOrder>('/procurement/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),
  update: (id: number, data: { status?: string; data_entrega_esperada?: string | null; observacoes?: string | null }): Promise<PurchaseOrder> =>
    apiRequest<PurchaseOrder>(`/procurement/orders/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),
  submit: (id: number): Promise<PurchaseOrder> =>
    apiRequest<PurchaseOrder>(`/procurement/orders/${id}/submit`, { method: 'PUT' }),
  approve: (id: number, role: 'procurement' | 'admin' | 'accounting'): Promise<PurchaseOrder> =>
    apiRequest<PurchaseOrder>(`/procurement/orders/${id}/approve/${role}`, { method: 'PUT' }),
  reject: (id: number): Promise<PurchaseOrder> =>
    apiRequest<PurchaseOrder>(`/procurement/orders/${id}/reject`, { method: 'PUT' }),
  addItem: (orderId: number, item: Pick<OrderItem, 'codigo_item' | 'descricao' | 'quantidade' | 'preco_unitario' | 'iva_aplicado' | 'iva_percentagem'>): Promise<OrderItem> =>
    apiRequest<OrderItem>(`/procurement/orders/${orderId}/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    }),
  deleteItem: (orderId: number, itemId: number): Promise<void> =>
    apiRequest<void>(`/procurement/orders/${orderId}/items/${itemId}`, { method: 'DELETE' }),
};
