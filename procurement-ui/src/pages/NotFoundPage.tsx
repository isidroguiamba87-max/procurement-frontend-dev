import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <p className="text-6xl font-bold text-gray-300">404</p>
      <h1 className="mt-4 text-2xl font-semibold text-gray-700">Página não encontrada</h1>
      <p className="mt-2 text-gray-500">A página que procura não existe ou foi movida.</p>
      <Link
        to="/procurement/orders"
        className="mt-6 inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
      >
        ← Voltar ao início
      </Link>
    </div>
  );
}
