import { useMutation, useQuery } from '@tanstack/react-query';
import { ordersApi, type OrderFilters } from '../api/orders';
import type { CreateOrderPayload, OrderItem } from '../types/order';
import { queryClient } from '../queryClient';
import { orderKeys } from './queryKeys';

export function useOrders(filters?: OrderFilters) {
  return useQuery({ queryKey: orderKeys.list(filters), queryFn: () => ordersApi.list(filters) });
}

export function useCreateOrder() {
  return useMutation({
    mutationFn: (data: CreateOrderPayload) => ordersApi.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: orderKeys.all }),
  });
}

export function useSubmitOrder() {
  return useMutation({
    mutationFn: (id: number) => ordersApi.submit(id),
    onSuccess: (data) => queryClient.invalidateQueries({ queryKey: orderKeys.detail(data.id) }),
  });
}

export function useUpdateOrder() {
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: { status?: string; data_entrega_esperada?: string | null; observacoes?: string | null } }) => ordersApi.update(id, data),
    onSuccess: (data) => queryClient.invalidateQueries({ queryKey: orderKeys.detail(data.id) }),
  });
}

export function useAddOrderItem() {
  return useMutation({
    mutationFn: ({ orderId, item }: { orderId: number; item: Pick<OrderItem, 'codigo_item' | 'descricao' | 'quantidade' | 'preco_unitario' | 'iva_aplicado' | 'iva_percentagem'> }) => ordersApi.addItem(orderId, item),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(vars.orderId) });
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
}

export function useDeleteOrderItem() {
  return useMutation({
    mutationFn: ({ orderId, itemId }: { orderId: number; itemId: number }) => ordersApi.deleteItem(orderId, itemId),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(vars.orderId) });
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
}

export function useApproveOrder() {
  return useMutation({
    mutationFn: ({ id, role }: { id: number; role: 'procurement' | 'admin' | 'accounting' }) => ordersApi.approve(id, role),
    onSuccess: (data) => queryClient.invalidateQueries({ queryKey: orderKeys.detail(data.id) }),
  });
}

export function useRejectOrder() {
  return useMutation({
    mutationFn: (id: number) => ordersApi.reject(id),
    onSuccess: (data) => queryClient.invalidateQueries({ queryKey: orderKeys.detail(data.id) }),
  });
}
