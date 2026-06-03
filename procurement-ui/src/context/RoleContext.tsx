import React, { createContext, useContext, useState } from 'react';

export type UserRole =
  | 'DEPARTAMENTO'
  | 'PROCUREMENT_MANAGER'
  | 'ADMIN'
  | 'CONTABILIDADE'
  | 'ARMAZEM';

export interface RoleConfig {
  role: UserRole;
  label: string;
  iconClass: string;
  description: string;
  color: string;
}

export const ROLES: RoleConfig[] = [
  {
    role: 'DEPARTAMENTO',
    label: 'Departamento',
    iconClass: 'bi-person-fill',
    description: 'Cria e submete requisições de compra',
    color: 'bg-blue-50 border-blue-200 hover:bg-blue-100',
  },
  {
    role: 'PROCUREMENT_MANAGER',
    label: 'Gerente de Compras',
    iconClass: 'bi-cart3',
    description: 'Gere cotações, seleciona fornecedores e aprova ao nível de procurement',
    color: 'bg-purple-50 border-purple-200 hover:bg-purple-100',
  },
  {
    role: 'ADMIN',
    label: 'Administrador',
    iconClass: 'bi-shield-fill-check',
    description: 'Aprova ordens a nível de budget — pode comparar cotações mas não seleccionar',
    color: 'bg-indigo-50 border-indigo-200 hover:bg-indigo-100',
  },
  {
    role: 'CONTABILIDADE',
    label: 'Contabilidade',
    iconClass: 'bi-wallet2',
    description: 'Aprova pagamentos — pode comparar cotações mas não seleccionar',
    color: 'bg-green-50 border-green-200 hover:bg-green-100',
  },
  {
    role: 'ARMAZEM',
    label: 'Armazém',
    iconClass: 'bi-building-fill',
    description: 'Recebe mercadorias, gere stock e alertas — não acede a ordens de compra',
    color: 'bg-orange-50 border-orange-200 hover:bg-orange-100',
  },
];

// =====================================================
// PERMISSION MATRIX — based on frontend-smartbp.md §7
// =====================================================
// DEPARTAMENTO:
//   - Cria/edita/submete as suas próprias POs
//   - Vê todas as ordens (não pode editar as de outros)
//   - Pode ver e descarregar PDFs
//   - NÃO acede ao módulo de armazém
//
// PROCUREMENT_MANAGER:
//   - Cria/edita/submete todas as POs
//   - Adiciona cotações e faz upload de ficheiros
//   - Compara cotações e selecciona itens
//   - Aprova ao nível de Procurement
//   - Pode ver e descarregar PDFs
//
// ADMIN:
//   - Pode comparar cotações (apenas visualizar)
//   - Aprova ao nível de Admin (budget)
//   - Pode ver e descarregar PDFs
//   - NÃO cria POs, NÃO adiciona cotações, NÃO selecciona itens
//
// CONTABILIDADE:
//   - Pode comparar cotações (apenas visualizar)
//   - Aprova ao nível de Contabilidade (pagamento)
//   - Pode ver e descarregar PDFs
//   - NÃO cria POs, NÃO adiciona cotações, NÃO selecciona itens
//
// ARMAZEM:
//   - Acesso exclusivo ao módulo de armazém
//   - Recebe mercadorias e regista transações
//   - NÃO vê ordens de compra nem cotações
// =====================================================

const PERMISSIONS: Record<UserRole, string[]> = {
  DEPARTAMENTO: [
    'create_po',
    'edit_own_po',
    'submit_own_po',
    'view_orders',
    'view_quotations',
    'download_files',
  ],
  PROCUREMENT_MANAGER: [
    'create_po',
    'edit_all_po',
    'submit_all_po',
    'view_orders',
    'add_quotations',
    'upload_files',
    'compare_quotations',
    'select_items',
    'approve_procurement',
    'view_quotations',
    'download_files',
  ],
  ADMIN: [
    'view_orders',
    'compare_quotations',
    'approve_admin',
    'view_quotations',
    'download_files',
  ],
  CONTABILIDADE: [
    'view_orders',
    'compare_quotations',
    'approve_accounting',
    'view_quotations',
    'download_files',
  ],
  ARMAZEM: [
    'receive_goods',
    'manage_warehouse',
    'download_files',
  ],
};

interface RoleContextType {
  role: UserRole | null;
  setRole: (role: UserRole) => void;
  clearRole: () => void;
  roleConfig: RoleConfig | null;
  can: (action: string) => boolean;
  canViewOrders: boolean;
  canViewWarehouse: boolean;
}

const STORAGE_KEY = 'procurement_user_role';

const RoleContext = createContext<RoleContextType | null>(null);

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<UserRole | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved as UserRole | null;
  });

  const roleConfig = role ? ROLES.find((r) => r.role === role) ?? null : null;

  function setRole(newRole: UserRole) {
    localStorage.setItem(STORAGE_KEY, newRole);
    setRoleState(newRole);
  }

  function clearRole() {
    localStorage.removeItem(STORAGE_KEY);
    setRoleState(null);
  }

  function can(action: string): boolean {
    if (!role) return false;
    return PERMISSIONS[role]?.includes(action) ?? false;
  }

  // Armazém só vê o módulo de armazém, não vê ordens
  const canViewOrders = role !== 'ARMAZEM';
  // Só Armazém acede ao módulo de armazém
  const canViewWarehouse = role === 'ARMAZEM';

  return (
    <RoleContext.Provider value={{ role, setRole, clearRole, roleConfig, can, canViewOrders, canViewWarehouse }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole(): RoleContextType {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error('useRole must be used within RoleProvider');
  return ctx;
}
