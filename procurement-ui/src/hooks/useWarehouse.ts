import { useMutation, useQuery } from '@tanstack/react-query';
import { warehouseApi, type CreateTransactionPayload } from '../api/warehouse';
import { queryClient } from '../queryClient';
import { warehouseKeys } from './queryKeys';

export function useWarehouseItems() {
  return useQuery({ queryKey: warehouseKeys.items, queryFn: () => warehouseApi.listItems() });
}

export function useWarehouseItem(id: number) {
  return useQuery({ queryKey: warehouseKeys.item(id), queryFn: () => warehouseApi.getItem(id), enabled: id > 0 });
}

export function useWarehouseAlerts() {
  return useQuery({ queryKey: warehouseKeys.alerts, queryFn: () => warehouseApi.getAlerts() });
}

export function useCreateTransaction() {
  return useMutation({
    mutationFn: (data: CreateTransactionPayload) => warehouseApi.createTransaction(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: warehouseKeys.items });
      queryClient.invalidateQueries({ queryKey: warehouseKeys.alerts });
    },
  });
}
