import { useMutation, useQuery } from '@tanstack/react-query';
import { quotationsApi } from '../api/quotations';
import type { MixedVendorSelection } from '../types/quotation';
import { queryClient } from '../queryClient';
import { orderKeys, quotationKeys } from './queryKeys';

export function useQuotations(orderId: number) {
  return useQuery({ queryKey: quotationKeys.list(orderId), queryFn: () => quotationsApi.list(orderId), enabled: orderId > 0 });
}

export function useCreateQuotation(orderId: number) {
  return useMutation({
    mutationFn: (formData: FormData) => quotationsApi.create(orderId, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: quotationKeys.list(orderId) });
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderId) });
    },
  });
}

export function useSelectQuotations(orderId: number) {
  return useMutation({
    mutationFn: (selections: MixedVendorSelection[]) => quotationsApi.select(orderId, selections),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderId) }),
  });
}
