import { ORDER_STATUS_SEQUENCE, getStatusConfig } from '../../utils/orderStatus';
import type { OrderStatus } from '../../types/order';

interface OrderLifecycleProps {
  currentStatus: OrderStatus;
}

export function OrderLifecycle({ currentStatus }: OrderLifecycleProps) {
  const currentIndex = ORDER_STATUS_SEQUENCE.indexOf(currentStatus);

  return (
    <div className="w-full overflow-x-auto">
      <ol className="flex min-w-max items-center gap-1 py-2">
        {ORDER_STATUS_SEQUENCE.map((status, index) => {
          const config = getStatusConfig(status);
          const isActive = status === currentStatus;
          const isPast = index < currentIndex;

          return (
            <li key={status} className="flex items-center gap-1">
              <div
                className={[
                  'flex items-center gap-2 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors',
                  isActive
                    ? 'bg-blue-600 text-white ring-2 ring-blue-300'
                    : isPast
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-100 text-gray-400',
                ].join(' ')}
                aria-current={isActive ? 'step' : undefined}
              >
                <i className={`bi ${config.iconClass} text-[0.75rem]`} aria-hidden="true"></i>
                <span>{config.label}</span>
              </div>
              {index < ORDER_STATUS_SEQUENCE.length - 1 && (
                <span className="text-gray-300 text-xs">›</span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
