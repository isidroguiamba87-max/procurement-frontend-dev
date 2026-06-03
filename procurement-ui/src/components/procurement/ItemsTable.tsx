import { formatMZN } from '../../utils/currency';
import type { OrderItem } from '../../types/order';

interface ItemsTableProps {
  items: OrderItem[];
  showTotals?: boolean;
}

export function ItemsTable({ items, showTotals = true }: ItemsTableProps) {
  const subtotal = items.reduce((sum, item) => sum + item.preco_unitario * item.quantidade, 0);

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-xs font-medium text-gray-500 uppercase tracking-wide">
          <tr>
            <th className="px-4 py-3 text-left">Descrição</th>
            <th className="px-4 py-3 text-left">Código</th>
            <th className="px-4 py-3 text-right">Qtd.</th>
            <th className="px-4 py-3 text-right">Preço Unit.</th>
            <th className="px-4 py-3 text-right">IVA</th>
            <th className="px-4 py-3 text-right">Total Linha</th>
            <th className="px-4 py-3 text-center">Estado</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {items.map((item) => {
            const lineTotal = item.preco_unitario * item.quantidade;
            const ivaAmount = item.iva_aplicado && item.iva_percentagem
              ? lineTotal * (item.iva_percentagem / 100)
              : 0;
            return (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-800">{item.descricao}</td>
                <td className="px-4 py-3 text-gray-500">{item.codigo_item ?? '—'}</td>
                <td className="px-4 py-3 text-right">{item.quantidade}</td>
                <td className="px-4 py-3 text-right">{formatMZN(item.preco_unitario)}</td>
                <td className="px-4 py-3 text-right text-gray-500">
                  {item.iva_aplicado ? `${item.iva_percentagem ?? 0}% (+${formatMZN(ivaAmount)})` : '—'}
                </td>
                <td className="px-4 py-3 text-right font-medium">{formatMZN(lineTotal)}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    item.status === 'RECEBIDA'
                      ? 'bg-green-100 text-green-700'
                      : item.status === 'PARCIALMENTE_RECEBIDA'
                      ? 'bg-orange-100 text-orange-700'
                      : item.status === 'CANCELADA'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {item.status}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
        {showTotals && (
          <tfoot className="bg-gray-50 font-medium text-gray-700">
            <tr>
              <td colSpan={5} className="px-4 py-3 text-right">Subtotal (sem IVA):</td>
              <td className="px-4 py-3 text-right">{formatMZN(subtotal)}</td>
              <td />
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
