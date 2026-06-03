import { apiRequest, apiRequestBlob } from './client';
import type { Quotation, MixedVendorSelection, QuotationFile } from '../types/quotation';

export const quotationsApi = {
  list: (orderId: number): Promise<Quotation[]> =>
    apiRequest<Quotation[]>(`/procurement/orders/${orderId}/quotations`),
  create: (orderId: number, formData: FormData): Promise<Quotation> =>
    apiRequest<Quotation>(`/procurement/orders/${orderId}/quotations`, { method: 'POST', body: formData }),
  select: (orderId: number, selections: MixedVendorSelection[]): Promise<{ message: string }> =>
    apiRequest<{ message: string }>(`/procurement/orders/${orderId}/quotations/select`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ selections }),
    }),

  // Download the quotation file (returns Blob)
  downloadFile: (orderId: number, quotationId: number): Promise<Blob> =>
    apiRequestBlob(`/procurement/orders/${orderId}/quotations/${quotationId}/file`),

  // Replace the quotation file (multipart PUT). Field name should be 'ficheiro' to match backend.
  replaceFile: (orderId: number, quotationId: number, file: File): Promise<Quotation> => {
    const fd = new FormData();
    fd.append('ficheiro', file);
    return apiRequest<Quotation>(`/procurement/orders/${orderId}/quotations/${quotationId}/file`, {
      method: 'PUT',
      body: fd,
    });
  },

  // List audit/history files for a quotation
  files: (orderId: number, quotationId: number): Promise<QuotationFile[]> =>
    apiRequest<QuotationFile[]>(`/procurement/orders/${orderId}/quotations/${quotationId}/files`),
};
