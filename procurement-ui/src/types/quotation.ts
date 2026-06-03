export type QuotationStatus = 'PENDENTE' | 'VALIDADA' | 'SELECIONADA' | 'REJEITADA';

export interface Quotation {
  id: number;
  ordem_id: number;
  fornecedor_id: number;
  moeda: string;
  prazo_entrega_dias: number | null;
  condicoes_pagamento: string | null;
  observacoes: string | null;
  file_url: string | null;
  file_name: string | null;
  file_size: number | null;
  file_mime_type: string | null;
  file_uploaded_at: string | null;
  // Audit trail — ficheiro anterior substituído
  arquivo_anterior_url: string | null;
  arquivo_substituido_em: string | null;
  arquivo_substituido_por: number | null;
  status: QuotationStatus;
  valor_total: number | null;
  created_at: string;
  updated_at: string;
  // Incluídos em GET .../quotations
  items?: QuotationItem[];
}

export interface QuotationItem {
  id: number;
  cotacao_id: number;
  ordem_item_id: number | null;
  descricao: string | null;
  quantidade: number | null;
  preco_unitario: number | null;
  total_linha: number | null;
  iva_aplicado: boolean;
  iva_percentagem: number | null;
  selecionado: boolean;
}

export interface MixedVendorSelection {
  orderItemId: number;
  quotationId: number;
  quotationItemId: number;
}

export interface QuotationFile {
  id: number;
  cotacao_id: number;
  file_name: string | null;
  file_url: string | null;
  file_size: number | null;
  mime_type: string | null;
  uploaded_by: number | null;
  uploaded_at: string | null;
  replaced_at?: string | null;
  replaced_by?: number | null;
  deleted_at?: string | null;
  deleted_by?: number | null;
  notes?: string | null;
}
