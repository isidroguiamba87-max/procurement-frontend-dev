import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useOrderDetail, isNotFoundError } from '../../hooks/useOrderDetail';
import { useApproveOrder } from '../../hooks/useOrders';
import { useRejectOrder } from '../../hooks/useOrders';
import { useRole, type UserRole } from '../../context/RoleContext';
import { OrderLifecycle } from '../../components/procurement/OrderLifecycle';
import { OrderStatusBadge } from '../../components/procurement/OrderStatusBadge';
import { getStatusConfig } from '../../utils/orderStatus';
import { ItemsTable } from '../../components/procurement/ItemsTable';
import { QuotationCard } from '../../components/procurement/QuotationCard';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { ErrorMessage } from '../../components/ui/ErrorMessage';
import { SkeletonCard } from '../../components/ui/SkeletonRow';
import { Button } from '../../components/ui/Button';
import { formatDate } from '../../utils/date';
import { formatMZN } from '../../utils/currency';

const DEPARTAMENTOS: Record<number, string> = {
  1: 'Oficina', 2: 'Armazém', 3: 'Piquete', 4: 'HST', 5: 'Administração',
};

const READ_ONLY_STATES = ['SUBMETIDA', 'RECEBIDA', 'PAGO', 'FECHADA', 'CANCELADA'];
const RECEIPT_STATES = ['APROVADA_CONTABILIDADE', 'ENVIADA', 'PARCIALMENTE_RECEBIDA'];

function getRoleActionHint(role: UserRole | null, status: string) {
  if (role === 'DEPARTAMENTO') {
    return status === 'RASCUNHO'
      ? 'Edite a ordem ou submeta para iniciar o fluxo de compras.'
      : 'Esta ordem está em andamento. Aguarde as próximas aprovações ou use o dashboard para acompanhar.';
  }

  if (role === 'PROCUREMENT_MANAGER') {
    return status === 'AGUARDANDO_COTACOES'
      ? 'Adicione cotações e selecione o melhor fornecedor para cada item.'
      : 'Use o dashboard para encontrar ordens que precisam de cotações ou aprovação.';
  }

  if (role === 'ADMIN') {
    return status === 'APROVADA_PROCUREMENT'
      ? 'Aprova ordens liberadas pelo Procurement para garantir o budget correto.'
      : 'Aguarde ordens aprovadas pelo Procurement antes de revisar o budget.';
  }

  if (role === 'CONTABILIDADE') {
    return status === 'APROVADA_ADMIN'
      ? 'Aprove o pagamento e prepare a ordem para envio ao armazém.'
      : 'Aguarde ordens aprovadas pelo Administrador antes de autorizar o pagamento.';
  }

  if (role === 'ARMAZEM') {
    return ['ENVIADA', 'PARCIALMENTE_RECEBIDA', 'RECEBIDA'].includes(status)
      ? 'Registe a receção e atualize o estoque quando os itens chegarem.'
      : 'Aguarde ordens enviadas para o armazém antes de iniciar a receção.';
  }

  return '';
}

function getActionSectionTitle(role: UserRole | null, status: string) {
  if (role === 'DEPARTAMENTO' && status === 'RASCUNHO') {
    return 'Ações do Departamento';
  }

  if (role === 'PROCUREMENT_MANAGER' && status === 'AGUARDANDO_COTACOES') {
    return 'Ações do Gerente de Compras';
  }

  if (role === 'ADMIN' && status === 'APROVADA_PROCUREMENT') {
    return 'Aprovação de Budget';
  }

  if (role === 'CONTABILIDADE' && status === 'APROVADA_ADMIN') {
    return 'Aprovação de Pagamento';
  }

  if (role === 'ARMAZEM' && RECEIPT_STATES.includes(status)) {
    return 'Ações do Armazém';
  }

  return '';
}

function getApproveButtonLabel(role: UserRole | null) {
  if (role === 'ADMIN') return 'Aprovar (Budget)';
  if (role === 'CONTABILIDADE') return 'Aprovar (Pagamento)';
  if (role === 'PROCUREMENT_MANAGER') return 'Aprovar (Procurement)';
  return 'Aprovar Ordem';
}

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const orderId = Number(id);

  const { data: order, isLoading, isError, error, refetch } = useOrderDetail(orderId);
  const approveOrder = useApproveOrder();
  const rejectOrder = useRejectOrder();
  const { role, can } = useRole();
  const canEdit = can('edit_all_po') || can('edit_own_po');

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [actionError, setActionError] = useState<Error | null>(null);

  // 404 case
  if (!isLoading && isError && isNotFoundError(error)) {
    return (
      <div className="flex flex-col items-center py-20 text-center">
        <p className="text-5xl font-bold text-gray-200">404</p>
        <p className="mt-3 text-gray-500">Esta ordem não existe.</p>
        <Link to="/procurement/orders" className="mt-4 text-sm font-medium text-blue-600 hover:underline">
          ← Voltar à lista
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (isError) {
    return <ErrorMessage error={error} onRetry={() => refetch()} />;
  }

  if (!order) return null;

  const quotations = order.quotations ?? [];
  const items = order.items ?? [];
  const quotationCount = quotations.length;
  const isReadOnly = READ_ONLY_STATES.includes(order.status);
  const statusConfig = getStatusConfig(order.status);

  async function handleApprove(role: 'procurement' | 'admin' | 'accounting') {
    setActionError(null);
    try {
      await approveOrder.mutateAsync({ id: orderId, role });
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err : new Error(String(err)));
    }
  }

  async function handleReject() {
    setActionError(null);
    try {
      await rejectOrder.mutateAsync(orderId);
      setConfirmOpen(false);
    } catch (err: unknown) {
      setConfirmOpen(false);
      setActionError(err instanceof Error ? err : new Error(String(err)));
    }
  }

  const actionLoading = approveOrder.isPending || rejectOrder.isPending;
  const actionHint = getRoleActionHint(role, order.status);

  return (
    <div className="max-w-4xl">
      {/* Header */}
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-gray-800">{order.numero}</h1>
            <OrderStatusBadge status={order.status} quotationCount={order.status === 'AGUARDANDO_COTACOES' ? quotationCount : undefined} />
          </div>
          <p className="mt-1 text-sm text-gray-500">
            {DEPARTAMENTOS[order.departamento_id] ?? `Dept. ${order.departamento_id}`}
            {order.data_entrega_esperada && ` · Entrega: ${formatDate(order.data_entrega_esperada)}`}
            {order.valor_total ? ` · ${formatMZN(order.valor_total)}` : ''}
          </p>
        </div>
        <button onClick={() => navigate(-1)} className="text-sm text-gray-400 hover:text-gray-600">← Voltar</button>
      </div>

      {actionHint && (
        <div className="mb-4 rounded-2xl border-l-4 border-blue-500 bg-blue-50 px-4 py-3 text-sm text-blue-700">
          <p className="font-semibold">{actionHint}</p>
          <p className="mt-1 text-xs text-blue-600/80">{statusConfig.nextAction}</p>
        </div>
      )}

      {/* Lifecycle */}
      <div className="mb-6 space-y-4">
        <OrderLifecycle currentStatus={order.status} />
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-gray-500">Status atual</p>
              <p className="mt-1 text-sm font-semibold text-gray-800">{statusConfig.label}</p>
            </div>
            <OrderStatusBadge status={order.status} quotationCount={order.status === 'AGUARDANDO_COTACOES' ? quotationCount : undefined} />
          </div>
          <div className="mt-4 text-sm text-gray-600">
            <p className="font-semibold text-gray-700">Próximo passo</p>
            <p className="mt-1">{statusConfig.nextAction}</p>
          </div>
        </div>
      </div>

      {actionError && <div className="mb-4"><ErrorMessage error={actionError} /></div>}

      {/* Action buttons — grouped by responsibility */}
      {!isReadOnly && (
        <div className="mb-6 space-y-3">
          {/* Department actions */}
          {order.status === 'RASCUNHO' && (
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                {getActionSectionTitle(role, order.status)}
              </p>
              <div className="flex flex-wrap gap-2">
                {canEdit && (
                  <Button variant="secondary" onClick={() => navigate(`/procurement/orders/${orderId}/edit`)}>
                    Editar Ordem
                  </Button>
                )}
                <Button onClick={() => handleApprove('procurement')} loading={actionLoading}>
                  Submeter a Procurement
                </Button>
              </div>
            </div>
          )}

          {/* Procurement Manager actions */}
          {order.status === 'AGUARDANDO_COTACOES' && (can('add_quotations') || can('select_items')) && (
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                {getActionSectionTitle(role, order.status)}
              </p>
              <div className="flex flex-wrap gap-2">
                {quotationCount < 3 && can('add_quotations') && (
                  <Button onClick={() => navigate(`/procurement/orders/${orderId}/quotations/new`)}>
                    <i className="bi bi-plus-lg me-1"></i>
                    Adicionar Cotação ({3 - quotationCount} em falta)
                  </Button>
                )}
                {quotationCount === 3 && can('select_items') && (
                  <Button onClick={() => navigate(`/procurement/orders/${orderId}/quotations/select`)}>
                    <i className="bi bi-shuffle me-1"></i>
                    Comparar e Selecionar
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Admin approval actions */}
          {order.status === 'APROVADA_PROCUREMENT' && can('approve_admin') && (
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                {getActionSectionTitle(role, order.status)}
              </p>
              <Button onClick={() => handleApprove('admin')} loading={actionLoading}>
                <i className="bi bi-check2-circle me-1"></i>
                {getApproveButtonLabel(role)}
              </Button>
            </div>
          )}

          {/* Accounting approval actions */}
          {order.status === 'APROVADA_ADMIN' && can('approve_accounting') && (
            <div className="rounded-lg border border-green-200 bg-green-50 p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                {getActionSectionTitle(role, order.status)}
              </p>
              <Button onClick={() => handleApprove('accounting')} loading={actionLoading}>
                <i className="bi bi-credit-card-2-back me-1"></i>
                {getApproveButtonLabel(role)}
              </Button>
            </div>
          )}

          {/* Warehouse receipt actions */}
          {RECEIPT_STATES.includes(order.status) && can('receive_goods') && (
            <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                {getActionSectionTitle(role, order.status)}
              </p>
              <Button variant="secondary">
                <i className="bi bi-box-seam me-1"></i>
                Registar Receção
              </Button>
            </div>
          )}

          {/* Reject action — available to approvers */}
          {['AGUARDANDO_COTACOES', 'APROVADA_PROCUREMENT', 'APROVADA_ADMIN', 'APROVADA_CONTABILIDADE'].includes(order.status) && (can('approve_procurement') || can('approve_admin') || can('approve_accounting')) && (
            <div className="flex justify-end">
              <Button variant="danger" onClick={() => setConfirmOpen(true)} loading={actionLoading}>
                <i className="bi bi-x-circle me-1"></i>
                Rejeitar Ordem
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Observações */}
      {order.observacoes && (
        <div className="mb-6 rounded-lg border border-gray-200 bg-white p-4">
          <h2 className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">Observações</h2>
          <p className="text-sm text-gray-700">{order.observacoes}</p>
        </div>
      )}

      {/* Items */}
      {items.length > 0 && (
        <div className="mb-6">
          <h2 className="mb-2 text-sm font-semibold text-gray-700">Items da Ordem</h2>
          <ItemsTable items={items} />
        </div>
      )}

      {/* Cotações */}
      <div className="mb-6">
        <h2 className="mb-2 text-sm font-semibold text-gray-700">
          Cotações ({quotationCount}/3)
        </h2>
        {quotations.length === 0 ? (
          <p className="text-sm text-gray-400">Nenhuma cotação adicionada ainda.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-1">
            {quotations.map((q, i) => (
              <QuotationCard key={q.id} quotation={q} sequenceNumber={i + 1} />
            ))}
          </div>
        )}
      </div>

      {/* Confirm reject dialog */}
      <ConfirmDialog
        open={confirmOpen}
        title="Rejeitar Ordem"
        message={`Tem a certeza que quer rejeitar a ordem ${order.numero}? Esta ação não pode ser desfeita.`}
        confirmLabel="Rejeitar"
        cancelLabel="Cancelar"
        onConfirm={handleReject}
        onCancel={() => setConfirmOpen(false)}
        loading={rejectOrder.isPending}
      />
    </div>
  );
}
