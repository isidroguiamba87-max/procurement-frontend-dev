import type { OrderStatus } from '../types/order';

export const ORDER_STATUS_SEQUENCE: OrderStatus[] = [
  'RASCUNHO',
  'SUBMETIDA',
  'AGUARDANDO_COTACOES',
  'APROVADA_PROCUREMENT',
  'APROVADA_ADMIN',
  'APROVADA_CONTABILIDADE',
  'ENVIADA',
  'PARCIALMENTE_RECEBIDA',
  'RECEBIDA',
  'PAGO',
  'FECHADA',
];

export interface StatusConfig {
  label: string;
  color: string;      // Tailwind bg+text classes
  iconClass: string;  // Bootstrap Icon class
  nextAction: string; // User-facing next step text
}

export const STATUS_CONFIG: Record<OrderStatus, StatusConfig> = {
  RASCUNHO:               { label: 'Rascunho',              color: 'bg-gray-100 text-gray-700',     iconClass: 'bi-pencil-square', nextAction: 'Complete os itens e submeta para Procurement.' },
  SUBMETIDA:              { label: 'Submetida',              color: 'bg-blue-100 text-blue-700',     iconClass: 'bi-box-arrow-up-right', nextAction: 'Aguarde o Procurement recolher as cotações.' },
  AGUARDANDO_COTACOES:    { label: 'Aguardando Cotações',    color: 'bg-yellow-100 text-yellow-800', iconClass: 'bi-hourglass-split', nextAction: 'Adicione 3 cotações para esta ordem.' },
  APROVADA_PROCUREMENT:   { label: 'Aprovada Procurement',   color: 'bg-indigo-100 text-indigo-700', iconClass: 'bi-check2-circle', nextAction: 'Aguarde aprovação administrativa.' },
  APROVADA_ADMIN:         { label: 'Aprovada Admin',         color: 'bg-purple-100 text-purple-700', iconClass: 'bi-check2-circle', nextAction: 'Aguarde aprovação da Contabilidade.' },
  APROVADA_CONTABILIDADE: { label: 'Aprovada Contabilidade', color: 'bg-teal-100 text-teal-700',     iconClass: 'bi-check2-circle', nextAction: 'Prepare a ordem para envio ao armazém.' },
  ENVIADA:                { label: 'Enviada',                color: 'bg-cyan-100 text-cyan-700',     iconClass: 'bi-truck', nextAction: 'Aguardar recepção no armazém.' },
  PARCIALMENTE_RECEBIDA:  { label: 'Parcialmente Recebida',  color: 'bg-orange-100 text-orange-700', iconClass: 'bi-box-seam', nextAction: 'Continue o processo de recebimento.' },
  RECEBIDA:               { label: 'Recebida',               color: 'bg-green-100 text-green-700',   iconClass: 'bi-box-seam', nextAction: 'Aguardando pagamento para fechar a ordem.' },
  PAGO:                   { label: 'Pago',                   color: 'bg-green-200 text-green-800',   iconClass: 'bi-credit-card-2-back', nextAction: 'Pagamento processado, aguarde fechamento.' },
  FECHADA:                { label: 'Fechada',                color: 'bg-gray-200 text-gray-600',     iconClass: 'bi-lock-fill', nextAction: 'Ordem concluída.' },
  CANCELADA:              { label: 'Cancelada',              color: 'bg-red-100 text-red-700',       iconClass: 'bi-x-circle-fill', nextAction: 'Ordem cancelada.' },
};

export function getStatusConfig(status: OrderStatus): StatusConfig {
  return STATUS_CONFIG[status] ?? { label: status, color: 'bg-gray-100 text-gray-700', iconClass: 'bi-question-circle-fill', nextAction: 'Status desconhecido.' };
}
