import type { Quotation } from './quotation';

export type OrderStatus =
  | 'RASCUNHO'
  | 'SUBMETIDA'
  | 'AGUARDANDO_COTACOES'
  | 'APROVADA_PROCUREMENT'
  | 'APROVADA_ADMIN'
  | 'APROVADA_CONTABILIDADE'
  | 'ENVIADA'
  | 'PARCIALMENTE_RECEBIDA'
  | 'RECEBIDA'
  | 'PAGO'
  | 'FECHADA'
  | 'CANCELADA';

export interface PurchaseOrder {
  id: number;
  numero: string;
  departamento_id: number;
  status: OrderStatus;
  requisitante_id: number | null;
  data_requisicao: string;
  data_entrega_esperada: string | null;
  observacoes: string | null;
  fornecedor_id: number | null;
  valor_total: number;
  moeda: string;
  created_at: string;
  updated_at: string;
  // Incluídos em GET /procurement/orders/:id
  items?: OrderItem[];
  quotations?: Quotation[];
}

export interface OrderItem {
  id: number;
  ordem_id: number;
  codigo_item: string | null;
  descricao: string;
  quantidade: number;
  quantidade_recebida: number;
  preco_unitario: number;
  total_linha: number | null;
  iva_aplicado: boolean;
  iva_percentagem: number | null;
  cotacao_id: number | null;
  cotacao_item_id: number | null;
  status: 'PENDENTE' | 'PARCIALMENTE_RECEBIDA' | 'RECEBIDA' | 'CANCELADA';
  created_at: string;
}

// Usado no formulário de criação
export interface CreateOrderPayload {
  departamento_id: number;
  data_entrega_esperada: string;
  observacoes?: string;
  items: CreateOrderItemPayload[];
}

export interface CreateOrderItemPayload {
  codigo_item?: string;
  descricao: string;
  quantidade: number;
  preco_unitario: number;
  iva_aplicado: boolean;
  iva_percentagem?: number;
}
