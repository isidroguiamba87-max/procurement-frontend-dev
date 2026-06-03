import { apiRequest } from './client';
import type { WarehouseItem, WarehouseAlert, WarehouseTransaction } from '../types/warehouse';

export type CreateTransactionPayload = {
  artigo_id: number;
  tipo_movimento: 'ENTRADA' | 'SAIDA' | 'AJUSTE';
  quantidade: number;
  referencia_documento?: string;
  observacoes?: string;
};

export const warehouseApi = {
  listItems: (): Promise<WarehouseItem[]> => apiRequest<WarehouseItem[]>('/warehouse/items'),
  getItem: (id: number): Promise<WarehouseItem> => apiRequest<WarehouseItem>(`/warehouse/items/${id}`),
  getAlerts: (): Promise<WarehouseAlert[]> => apiRequest<WarehouseAlert[]>('/warehouse/alerts'),
  createTransaction: (data: CreateTransactionPayload): Promise<WarehouseTransaction> =>
    apiRequest<WarehouseTransaction>('/warehouse/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),
};
