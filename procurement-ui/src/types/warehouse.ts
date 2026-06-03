export type AlertType = 'STOCK_CRITICO' | 'REABASTECIMENTO_NECESSARIO' | 'STOCK_MAXIMO';

export interface WarehouseItem {
  id: number;
  codigo: string;
  nome: string;
  descricao: string | null;
  categoria: string | null;
  quantidade_atual: number;
  quantidade_minima: number | null;
  quantidade_maxima: number | null;
  preco_unitario: number | null;
  unidade_medida: string | null;
  localizacao_armazem: string | null;
  ativo: boolean;
  created_at: string;
  updated_at: string;
  // Incluídos em GET /warehouse/items/:id
  transactions?: WarehouseTransaction[];
  alerts?: WarehouseAlert[];
}

export interface WarehouseTransaction {
  id: number;
  artigo_id: number;
  tipo_movimento: 'ENTRADA' | 'SAIDA' | 'AJUSTE' | 'TRANSFERENCIA';
  quantidade: number;
  data_movimento: string;
  referencia_documento: string | null;
  usuario_id: number | null;
  observacoes: string | null;
}

export interface WarehouseAlert {
  id: number;
  artigo_id: number;
  tipo_alerta: AlertType;
  status: 'ATIVO' | 'RESOLVIDO';
  data_criacao: string;
  data_resolucao: string | null;
  nome?: string; // JOIN com warehouse_item
}
