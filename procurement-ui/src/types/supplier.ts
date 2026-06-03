export interface Supplier {
  id: number;
  nome: string;
  nuit: string | null;
  telefone: string;
  morada: string;
  email: string | null;
  contato_principal: string | null;
  ativo: boolean;
  created_at: string;
  updated_at: string;
}
