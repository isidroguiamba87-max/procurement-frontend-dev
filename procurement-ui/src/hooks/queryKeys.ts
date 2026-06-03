import type { OrderFilters } from '../api/orders';

export const orderKeys = {
  all: ['orders'] as const,
  list: (filters?: OrderFilters) => [...orderKeys.all, 'list', filters ?? {}] as const,
  detail: (id: number) => [...orderKeys.all, 'detail', id] as const,
};

export const quotationKeys = {
  all: ['quotations'] as const,
  list: (orderId: number) => [...quotationKeys.all, 'list', orderId] as const,
};

export const warehouseKeys = {
  items: ['warehouse', 'items'] as const,
  item: (id: number) => ['warehouse', 'items', id] as const,
  alerts: ['warehouse', 'alerts'] as const,
};
