import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOrders } from '../hooks/useOrders';
import { useRole, type UserRole } from '../context/RoleContext';
import { OrderStatusBadge } from '../components/procurement/OrderStatusBadge';
import { ErrorMessage } from '../components/ui/ErrorMessage';
import { SkeletonRow } from '../components/ui/SkeletonRow';
import { formatMZN } from '../utils/currency';
import { formatDate } from '../utils/date';
import { ORDER_STATUS_SEQUENCE, getStatusConfig } from '../utils/orderStatus';
import type { PurchaseOrder, OrderStatus } from '../types/order';

const DEPARTAMENTOS: Record<number, string> = {
  1: 'Oficina', 2: 'Armazém', 3: 'Piquete', 4: 'HST', 5: 'Administração',
};

// Status step index for progress bar
const STATUS_STEP: Record<OrderStatus, number> = {
  RASCUNHO: 0, SUBMETIDA: 1, AGUARDANDO_COTACOES: 2,
  APROVADA_PROCUREMENT: 3, APROVADA_ADMIN: 4, APROVADA_CONTABILIDADE: 5,
  ENVIADA: 6, PARCIALMENTE_RECEBIDA: 7, RECEBIDA: 8, PAGO: 9, FECHADA: 10, CANCELADA: -1,
};

const TOTAL_STEPS = 6;

function ProgressBar({ status }: { status: OrderStatus }) {
  const step = STATUS_STEP[status] ?? 0;
  const color = status === 'CANCELADA' ? 'bg-red-400'
    : status === 'FECHADA' || status === 'PAGO' ? 'bg-green-500'
    : 'bg-blue-500';
  return (
    <div className="w-full">
      <div className="flex gap-1 mb-1">
        {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full ${i <= Math.floor((step / 10) * TOTAL_STEPS) ? color : 'bg-gray-200'}`}
          />
        ))}
      </div>
      <p className="text-xs text-gray-400">{getStatusConfig(status).label}</p>
    </div>
  );
}

export function DashboardPage() {
  const navigate = useNavigate();
  const { role, roleConfig } = useRole();
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  const { data: allOrders, isLoading, isError, error, refetch } = useOrders();
  const orders = allOrders ?? [];

  // Use API data directly — dashboards reflect the orders returned by the API.
  const roleOrders = orders;

  // Further filter by search and status dropdown
  const filtered = roleOrders.filter(o => {
    const matchStatus = !statusFilter || o.status === statusFilter;
    const matchSearch = !search || o.numero.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  // Dynamic dashboard based on role
  return (
    <div className="flex gap-0 h-full">
      <div className="flex-1 p-6 overflow-auto min-w-0">
        <DashboardHeroBanner role={role!} roleConfig={roleConfig} navigate={navigate} />
        {role === 'DEPARTAMENTO' && <DashboardDepartamento navigate={navigate} isLoading={isLoading} isError={isError} error={error} refetch={refetch} roleConfig={roleConfig} roleOrders={roleOrders} filtered={filtered} statusFilter={statusFilter} setStatusFilter={setStatusFilter} search={search} setSearch={setSearch} />}
        
        {role === 'PROCUREMENT_MANAGER' && <DashboardProcurement navigate={navigate} isLoading={isLoading} isError={isError} error={error} refetch={refetch} roleConfig={roleConfig} roleOrders={roleOrders} filtered={filtered} statusFilter={statusFilter} setStatusFilter={setStatusFilter} search={search} setSearch={setSearch} />}
        
        {role === 'ADMIN' && <DashboardAdmin navigate={navigate} isLoading={isLoading} isError={isError} error={error} refetch={refetch} roleConfig={roleConfig} roleOrders={roleOrders} filtered={filtered} statusFilter={statusFilter} setStatusFilter={setStatusFilter} search={search} setSearch={setSearch} />}
        
        {role === 'CONTABILIDADE' && <DashboardContabilidade navigate={navigate} isLoading={isLoading} isError={isError} error={error} refetch={refetch} roleConfig={roleConfig} roleOrders={roleOrders} filtered={filtered} statusFilter={statusFilter} setStatusFilter={setStatusFilter} search={search} setSearch={setSearch} />}
        
        {role === 'ARMAZEM' && <DashboardArmazem navigate={navigate} isLoading={isLoading} isError={isError} error={error} refetch={refetch} roleConfig={roleConfig} roleOrders={roleOrders} filtered={filtered} statusFilter={statusFilter} setStatusFilter={setStatusFilter} search={search} setSearch={setSearch} />}
      </div>
    </div>
  );
}

const DASHBOARD_THEME: Record<UserRole, {
  color: string;
  border: string;
  button: string;
  title: string;
  description: string;
  helper: string;
  target: string;
}> = {
  DEPARTAMENTO: {
    color: 'from-sky-500 to-blue-600',
    border: 'border-blue-200',
    button: 'bg-blue-600 hover:bg-blue-700',
    title: 'Controle as suas requisições de compra',
    description: 'Crie, revise e submeta ordens para Procurement com rapidez.',
    helper: 'Acompanhe seus rascunhos, ordens submetidas e recebidas em um só lugar.',
    target: '/procurement/orders/new',
  },
  PROCUREMENT_MANAGER: {
    color: 'from-violet-500 to-fuchsia-600',
    border: 'border-violet-200',
    button: 'bg-violet-600 hover:bg-violet-700',
    title: 'Gerencie cotações e selecione fornecedores',
    description: 'Veja ordens em cotação e avance o processo de compra.',
    helper: 'Encontre rapidamente ordens com cotações parciais ou prontas para comparar.',
    target: '/procurement/orders',
  },
  ADMIN: {
    color: 'from-indigo-500 to-cyan-600',
    border: 'border-indigo-200',
    button: 'bg-indigo-600 hover:bg-indigo-700',
    title: 'Aprove ordens de budget com clareza',
    description: 'Revise o pipeline de ordens aprovadas por Procurement e aprove o orçamento.',
    helper: 'Acompanhe apenas as ordens que necessitam de seu aval financeiro.',
    target: '/procurement/orders',
  },
  CONTABILIDADE: {
    color: 'from-emerald-500 to-teal-600',
    border: 'border-emerald-200',
    button: 'bg-emerald-600 hover:bg-emerald-700',
    title: 'Finalize pagamentos e libere estoque',
    description: 'Aprove ordens prontas para pagamento e prepare o envio ao armazém.',
    helper: 'Mantenha os pagamentos sob controle e minimize o tempo de espera.',
    target: '/procurement/orders',
  },
  ARMAZEM: {
    color: 'from-orange-500 to-amber-600',
    border: 'border-orange-200',
    button: 'bg-orange-600 hover:bg-orange-700',
    title: 'Receba mercadorias e atualize stock',
    description: 'Veja itens a receber e acesse o módulo de armazém imediatamente.',
    helper: 'Acompanhe alertas e transações do armazém com precisão.',
    target: '/warehouse',
  },
};

function DashboardHeroBanner({ role, roleConfig, navigate }: { role: UserRole; roleConfig: any; navigate: ReturnType<typeof useNavigate> }) {
  const theme = DASHBOARD_THEME[role];
  return (
    <div className={`mb-6 overflow-hidden rounded-[2rem] border ${theme.border} bg-white shadow-sm`}>
      <div className={`bg-gradient-to-r ${theme.color} px-6 py-8 sm:flex sm:items-center sm:justify-between`}>
        <div className="max-w-2xl text-white">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white/90">
            <i className={`bi ${roleConfig?.iconClass} text-base`} />
            {roleConfig?.label}
          </div>
          <h2 className="text-3xl font-semibold tracking-tight">{theme.title}</h2>
          <p className="mt-3 max-w-2xl text-sm text-white/90">{theme.description}</p>
        </div>
        <div className="mt-6 flex shrink-0 flex-col gap-3 sm:mt-0 sm:items-end">
          <button
            type="button"
            onClick={() => navigate(theme.target)}
            className={`inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-black/10 transition ${theme.button}`}
          >
            {role === 'ARMAZEM' ? 'Ir para Armazém' : 'Ver Ordens'}
          </button>
          <p className="text-xs text-white/80">{theme.helper}</p>
        </div>
      </div>
    </div>
  );
}

// ============ DEPARTAMENTO DASHBOARD ============
function DashboardDepartamento({ navigate, isLoading, isError, error, refetch, roleConfig, roleOrders, filtered, statusFilter, setStatusFilter, search, setSearch }: any) {
  const total = roleOrders.length;
  const rascunho = roleOrders.filter((o: PurchaseOrder) => o.status === 'RASCUNHO').length;
  const submetidas = roleOrders.filter((o: PurchaseOrder) => ['SUBMETIDA', 'AGUARDANDO_COTACOES'].includes(o.status)).length;
  const recebidas = roleOrders.filter((o: PurchaseOrder) => ['RECEBIDA', 'PAGO', 'FECHADA'].includes(o.status)).length;

  return (
    <>
      <div className="mb-4">
        <h1 className="text-xl font-bold text-gray-800">Bem-vindo, {roleConfig?.label}! 👋</h1>
        <p className="text-sm text-gray-500 mt-0.5">Acompanhe as suas requisições de compra e receções.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-4">
        {[
          { label: 'Total de Ordens', value: total, sub: 'Suas requisições', iconClass: 'bi-file-text-fill', iconBg: 'bg-blue-100', iconColor: 'text-blue-600' },
          { label: 'Em Rascunho', value: rascunho, sub: 'Para completar', iconClass: 'bi-pencil-square', iconBg: getStatusConfig('RASCUNHO').color, iconColor: 'text-gray-600' },
          { label: 'Submetidas', value: submetidas, sub: 'Aguardando Procurement', iconClass: 'bi-arrow-up-right', iconBg: getStatusConfig('AGUARDANDO_COTACOES').color, iconColor: 'text-yellow-600' },
          { label: 'Recebidas', value: recebidas, sub: 'Concluídas com sucesso', iconClass: 'bi-check-circle-fill', iconBg: getStatusConfig('RECEBIDA').color, iconColor: 'text-green-600' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className={`w-12 h-12 rounded-xl ${stat.iconBg} flex items-center justify-center text-2xl flex-shrink-0`}>
              <i className={`bi ${stat.iconClass} text-xl ${stat.iconColor}`}></i>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-gray-500 font-medium">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-800">{isLoading ? '–' : stat.value}</p>
              <p className="text-xs text-gray-400">{stat.sub}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end mb-4">
        <button
          onClick={() => navigate('/procurement/orders/new')}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors shadow-sm"
        >
          <i className="bi bi-plus-lg"></i> Criar Nova Ordem
        </button>
      </div>

      <OrdersTable navigate={navigate} isLoading={isLoading} isError={isError} error={error} refetch={refetch} filtered={filtered} total={roleOrders.length} statusFilter={statusFilter} setStatusFilter={setStatusFilter} search={search} setSearch={setSearch} />
    </>
  );
}

// ============ PROCUREMENT MANAGER DASHBOARD ============
function DashboardProcurement({ navigate, isLoading, isError, error, refetch, roleConfig, roleOrders, filtered, statusFilter, setStatusFilter, search, setSearch }: any) {
  const pendentes = roleOrders.filter((o: PurchaseOrder) => o.status === 'SUBMETIDA' || (o.status === 'AGUARDANDO_COTACOES' && (o.quotations?.length ?? 0) < 3)).length;
  const emCotacao = roleOrders.filter((o: PurchaseOrder) => o.status === 'AGUARDANDO_COTACOES').length;
  const comparacao = roleOrders.filter((o: PurchaseOrder) => o.status === 'AGUARDANDO_COTACOES' && (o.quotations?.length ?? 0) === 3).length;

  return (
    <>
      <div className="mb-4">
        <h1 className="text-xl font-bold text-gray-800">Bem-vindo, {roleConfig?.label}! 👋</h1>
        <p className="text-sm text-gray-500 mt-0.5">Gerencie cotações e compare fornecedores.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-4">
        {[
          { label: 'Ordens Pendentes', value: pendentes, sub: 'Ação necessária', iconClass: 'bi-hourglass-split', iconBg: getStatusConfig('AGUARDANDO_COTACOES').color, iconColor: 'text-yellow-600' },
          { label: 'Em Cotação', value: emCotacao, sub: 'Coletando preços', iconClass: 'bi-chat-dots-fill', iconBg: getStatusConfig('AGUARDANDO_COTACOES').color, iconColor: 'text-yellow-600' },
          { label: 'Pronto para Comparar', value: comparacao, sub: '3 cotações recebidas', iconClass: 'bi-shuffle', iconBg: getStatusConfig('APROVADA_PROCUREMENT').color, iconColor: 'text-indigo-600' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className={`w-12 h-12 rounded-xl ${stat.iconBg} flex items-center justify-center text-2xl flex-shrink-0`}>
              <i className={`bi ${stat.iconClass} text-xl ${stat.iconColor}`}></i>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-gray-500 font-medium">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-800">{isLoading ? '–' : stat.value}</p>
              <p className="text-xs text-gray-400">{stat.sub}</p>
            </div>
          </div>
        ))}
      </div>

      <OrdersTable navigate={navigate} isLoading={isLoading} isError={isError} error={error} refetch={refetch} filtered={filtered} total={roleOrders.length} statusFilter={statusFilter} setStatusFilter={setStatusFilter} search={search} setSearch={setSearch} />
    </>
  );
}

// ============ ADMIN DASHBOARD ============
function DashboardAdmin({ navigate, isLoading, isError, error, refetch, roleConfig, roleOrders, filtered, statusFilter, setStatusFilter, search, setSearch }: any) {
  const aguardandoAprova = roleOrders.filter((o: PurchaseOrder) => o.status === 'APROVADA_PROCUREMENT').length;
  const aprovadas = roleOrders.filter((o: PurchaseOrder) => o.status === 'APROVADA_ADMIN').length;

  return (
    <>
      <div className="mb-4">
        <h1 className="text-xl font-bold text-gray-800">Bem-vindo, {roleConfig?.label}! 👋</h1>
        <p className="text-sm text-gray-500 mt-0.5">Aprove ordens de compra e controle orçamento.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        {[
          { label: 'Aguardando Sua Aprovação', value: aguardandoAprova, sub: 'Ação urgente', iconClass: 'bi-exclamation-circle', iconBg: getStatusConfig('APROVADA_PROCUREMENT').color, iconColor: 'text-indigo-600' },
          { label: 'Já Aprovadas', value: aprovadas, sub: 'Enviadas a Contabilidade', iconClass: 'bi-check-circle-fill', iconBg: getStatusConfig('APROVADA_ADMIN').color, iconColor: 'text-purple-600' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className={`w-12 h-12 rounded-xl ${stat.iconBg} flex items-center justify-center text-2xl flex-shrink-0`}>
              <i className={`bi ${stat.iconClass} text-xl ${stat.iconColor}`}></i>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-gray-500 font-medium">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-800">{isLoading ? '–' : stat.value}</p>
              <p className="text-xs text-gray-400">{stat.sub}</p>
            </div>
          </div>
        ))}
      </div>

      <OrdersTable navigate={navigate} isLoading={isLoading} isError={isError} error={error} refetch={refetch} filtered={filtered} total={roleOrders.length} statusFilter={statusFilter} setStatusFilter={setStatusFilter} search={search} setSearch={setSearch} />
    </>
  );
}

// ============ CONTABILIDADE DASHBOARD ============
function DashboardContabilidade({ navigate, isLoading, isError, error, refetch, roleConfig, roleOrders, filtered, statusFilter, setStatusFilter, search, setSearch }: any) {
  const aguardandoAprova = roleOrders.filter((o: PurchaseOrder) => o.status === 'APROVADA_ADMIN').length;
  const aprovadas = roleOrders.filter((o: PurchaseOrder) => o.status === 'APROVADA_CONTABILIDADE').length;

  return (
    <>
      <div className="mb-4">
        <h1 className="text-xl font-bold text-gray-800">Bem-vindo, {roleConfig?.label}! 👋</h1>
        <p className="text-sm text-gray-500 mt-0.5">Aprove pagamentos e finalize ordens.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        {[
          { label: 'Aguardando Sua Aprovação', value: aguardandoAprova, sub: 'Para pagamento', iconClass: 'bi-credit-card-2-back', iconBg: getStatusConfig('APROVADA_ADMIN').color, iconColor: 'text-purple-600' },
          { label: 'Aprovadas para Envio', value: aprovadas, sub: 'Pronto para Armazém', iconClass: 'bi-check-circle-fill', iconBg: getStatusConfig('APROVADA_CONTABILIDADE').color, iconColor: 'text-teal-600' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className={`w-12 h-12 rounded-xl ${stat.iconBg} flex items-center justify-center text-2xl flex-shrink-0`}>
              <i className={`bi ${stat.iconClass} text-xl ${stat.iconColor}`}></i>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-gray-500 font-medium">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-800">{isLoading ? '–' : stat.value}</p>
              <p className="text-xs text-gray-400">{stat.sub}</p>
            </div>
          </div>
        ))}
      </div>

      <OrdersTable navigate={navigate} isLoading={isLoading} isError={isError} error={error} refetch={refetch} filtered={filtered} total={roleOrders.length} statusFilter={statusFilter} setStatusFilter={setStatusFilter} search={search} setSearch={setSearch} />
    </>
  );
}

// ============ ARMAZEM DASHBOARD ============
function DashboardArmazem({ navigate, isLoading, isError, error, refetch, roleConfig, roleOrders, filtered, statusFilter, setStatusFilter, search, setSearch }: any) {
  const paraReceber = roleOrders.filter((o: PurchaseOrder) => o.status === 'ENVIADA').length;
  const parcialmente = roleOrders.filter((o: PurchaseOrder) => o.status === 'PARCIALMENTE_RECEBIDA').length;
  const recebidas = roleOrders.filter((o: PurchaseOrder) => o.status === 'RECEBIDA').length;

  return (
    <>
      <div className="mb-4">
        <h1 className="text-xl font-bold text-gray-800">Bem-vindo, {roleConfig?.label}! 👋</h1>
        <p className="text-sm text-gray-500 mt-0.5">Registre recebimentos e atualize stock.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-4">
        {[
          { label: 'Para Receber', value: paraReceber, sub: 'Ação necessária', iconClass: 'bi-truck', iconBg: getStatusConfig('ENVIADA').color, iconColor: 'text-cyan-600' },
          { label: 'Recebimento Parcial', value: parcialmente, sub: 'Aguardando complemento', iconClass: 'bi-hourglass-split', iconBg: getStatusConfig('PARCIALMENTE_RECEBIDA').color, iconColor: 'text-orange-600' },
          { label: 'Completo', value: recebidas, sub: 'Stock atualizado', iconClass: 'bi-box-seam', iconBg: getStatusConfig('RECEBIDA').color, iconColor: 'text-green-600' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className={`w-12 h-12 rounded-xl ${stat.iconBg} flex items-center justify-center text-2xl flex-shrink-0`}>
              <i className={`bi ${stat.iconClass} text-xl ${stat.iconColor}`}></i>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-gray-500 font-medium">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-800">{isLoading ? '–' : stat.value}</p>
              <p className="text-xs text-gray-400">{stat.sub}</p>
            </div>
          </div>
        ))}
      </div>

      <OrdersTable navigate={navigate} isLoading={isLoading} isError={isError} error={error} refetch={refetch} filtered={filtered} total={roleOrders.length} statusFilter={statusFilter} setStatusFilter={setStatusFilter} search={search} setSearch={setSearch} />
    </>
  );
}

// ============ SHARED ORDERS TABLE ============
function OrdersTable({ navigate, isLoading, isError, error, refetch, filtered, total, statusFilter, setStatusFilter, search, setSearch }: any) {
  const allAvailableStatuses = ORDER_STATUS_SEQUENCE;
  
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
      <div className="p-4 border-b border-gray-100 flex flex-wrap items-center gap-3">
        <h2 className="text-sm font-semibold text-gray-700 mr-2">Ordens de Compra</h2>
        <div className="relative flex-1 min-w-40 max-w-xs">
          <input
            type="text"
            placeholder="Buscar por nº da ordem..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-3 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
        </div>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="text-xs border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-600"
        >
          <option value="">Todos os estados</option>
          {allAvailableStatuses.map(s => (
            <option key={s} value={s}>{getStatusConfig(s).label}</option>
          ))}
        </select>
      </div>

      {isError && <div className="p-4"><ErrorMessage error={error} onRetry={() => refetch()} /></div>}

      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-gray-50 text-gray-500 uppercase tracking-wide">
            <tr>
              <th className="px-4 py-3 text-left">Nº Ordem</th>
              <th className="px-4 py-3 text-left">Departamento</th>
              <th className="px-4 py-3 text-left">Estado</th>
              <th className="px-4 py-3 text-left">Progresso</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3 text-left">Data</th>
              <th className="px-4 py-3 text-center">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {isLoading && Array.from({ length: 4 }).map((_, i) => <SkeletonRow key={i} cols={7} />)}
            {!isLoading && filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="py-10 text-center text-gray-400">
                  Nenhuma ordem encontrada.
                </td>
              </tr>
            )}
            {!isLoading && filtered.map((order: PurchaseOrder) => (
              <tr key={order.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => navigate(`/procurement/orders/${order.id}`)}>
                <td className="px-4 py-3">
                  <p className="font-semibold text-blue-600">{order.numero}</p>
                  <p className="text-gray-400 text-xs">Ver detalhes</p>
                </td>
                <td className="px-4 py-3 text-gray-600">
                  {DEPARTAMENTOS[order.departamento_id] ?? `Dept. ${order.departamento_id}`}
                </td>
                <td className="px-4 py-3">
                  <OrderStatusBadge status={order.status} quotationCount={order.status === 'AGUARDANDO_COTACOES' ? (order.quotations?.length ?? 0) : undefined} />
                </td>
                <td className="px-4 py-3 w-40">
                  <ProgressBar status={order.status} />
                </td>
                <td className="px-4 py-3 text-right text-gray-700 font-medium">
                  {order.valor_total ? formatMZN(order.valor_total) : '0,00 MZN'}
                </td>
                <td className="px-4 py-3 text-gray-500">{formatDate(order.created_at)}</td>
                <td className="px-4 py-3 text-center">
                  <button
                    onClick={e => { e.stopPropagation(); navigate(`/procurement/orders/${order.id}`); }}
                    className="text-blue-600 hover:text-blue-800 font-medium mr-2"
                  >
                    Ver
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!isLoading && (
        <div className="px-4 py-3 border-t border-gray-100 text-xs text-gray-400">
          Mostrando {filtered.length} de {total} ordens
        </div>
      )}
    </div>
  );
}
