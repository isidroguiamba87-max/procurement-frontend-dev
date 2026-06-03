import { ApiError, NetworkError } from '../../api/client';

interface ErrorMessageProps {
  error: unknown;
  onRetry?: () => void;
}

export function ErrorMessage({ error, onRetry }: ErrorMessageProps) {
  let message = 'Ocorreu um erro inesperado.';

  if (error instanceof NetworkError) {
    message = 'Sem ligação à internet. Verifique a sua conexão.';
  } else if (error instanceof ApiError) {
    message = error.message;
  } else if (error instanceof Error) {
    message = 'Ocorreu um erro inesperado.';
  }

  return (
    <div role="alert" className="rounded-md bg-red-50 border border-red-200 p-4">
      <div className="flex items-start gap-3">
        <span className="text-red-500 text-lg" aria-hidden="true">⚠️</span>
        <div className="flex-1">
          <p className="text-sm font-medium text-red-700">{message}</p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="mt-2 text-sm font-medium text-red-600 underline hover:text-red-800"
            >
              Tentar novamente
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
