import { getStatusConfig } from '../../utils/orderStatus';
import type { OrderStatus } from '../../types/order';

interface OrderStatusBadgeProps {
  status: OrderStatus;
  quotationCount?: number; // for AGUARDANDO_COTACOES progress
}

export function OrderStatusBadge({ status, quotationCount }: OrderStatusBadgeProps) {
  const config = getStatusConfig(status);
  const ariaLabel = `${config.label}${status === 'AGUARDANDO_COTACOES' && quotationCount !== undefined ? ` (${quotationCount}/3)` : ''}`;

  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-2.5 py-0.5 text-xs font-medium ${config.color}`} aria-label={ariaLabel}>
      <i className={`bi ${config.iconClass} text-[0.85rem]`} aria-hidden="true"></i>
      <span>{config.label}</span>
      {status === 'AGUARDANDO_COTACOES' && quotationCount !== undefined && (
        <span className="font-normal">({quotationCount}/3)</span>
      )}
    </span>
  );
}
