import type { ReactNode } from 'react';
import { ErrorMessage } from '../ui/ErrorMessage';

interface Props {
  title?: string;
  backLabel?: string;
  onBack?: () => void;
  error?: unknown;
  children: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function FormLayout({ title, backLabel, onBack, error, children, actions, className }: Props) {
  const hasError = Boolean(error);
  return (
    <div className={className ?? 'max-w-3xl mx-auto px-4'}>
      {title && (
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-gray-800">{title}</h1>
          {onBack && (
            <button onClick={onBack} className="text-sm text-gray-500 hover:text-gray-700">{backLabel ?? '← Voltar'}</button>
          )}
        </div>
      )}

      {hasError && <div className="mb-4"><ErrorMessage error={error} /></div>}

      <div className="space-y-6">
        {children}
      </div>

      {actions && (
        <div className="mt-4 flex justify-end gap-3">{actions}</div>
      )}
    </div>
  );
}

export default FormLayout;
