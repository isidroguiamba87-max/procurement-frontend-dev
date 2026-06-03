import { Button } from '../ui/Button';
import { formatMZN } from '../../utils/currency';
import { formatDate, formatDateTime } from '../../utils/date';
import { formatFileSize, isImageMimeType } from '../../utils/fileUtils';
import type { Quotation } from '../../types/quotation';

interface QuotationCardProps {
  quotation: Quotation;
  supplierName?: string;
  sequenceNumber?: number;
}

export function QuotationCard({ quotation, supplierName, sequenceNumber }: QuotationCardProps) {
  const hasFile = Boolean(quotation.file_url);
  const hasArquivoAnterior = Boolean(quotation.arquivo_anterior_url);

  function buildUrl(url: string) {
    return url.startsWith('http') ? url : `http://localhost:3001${url}`;
  }

  function handleView() {
    if (!quotation.file_url) return;
    window.open(buildUrl(quotation.file_url), '_blank', 'noopener,noreferrer');
  }

  function handleDownload() {
    if (!quotation.file_url) return;
    const a = document.createElement('a');
    a.href = buildUrl(quotation.file_url);
    a.download = quotation.file_name ?? 'cotacao';
    a.click();
  }

  function handleViewAnterior() {
    if (!quotation.arquivo_anterior_url) return;
    window.open(buildUrl(quotation.arquivo_anterior_url), '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            {sequenceNumber && (
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                {sequenceNumber}
              </span>
            )}
            <h3 className="font-semibold text-gray-800">{supplierName ?? `Fornecedor #${quotation.fornecedor_id}`}</h3>
          </div>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
            {quotation.valor_total != null && (
              <span>Total: <strong className="text-gray-700">{formatMZN(quotation.valor_total)}</strong></span>
            )}
            {quotation.prazo_entrega_dias != null && (
              <span>Entrega: {quotation.prazo_entrega_dias} dia(s)</span>
            )}
            {quotation.condicoes_pagamento && (
              <span>Pagamento: {quotation.condicoes_pagamento}</span>
            )}
            <span>Criada: {formatDate(quotation.created_at)}</span>
          </div>
        </div>
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
          quotation.status === 'SELECIONADA' ? 'bg-green-100 text-green-700'
          : quotation.status === 'VALIDADA' ? 'bg-blue-100 text-blue-700'
          : quotation.status === 'REJEITADA' ? 'bg-red-100 text-red-700'
          : 'bg-gray-100 text-gray-600'
        }`}>
          {quotation.status}
        </span>
      </div>

      {/* Ficheiro actual */}
      <div className="mt-3 flex items-center gap-2 border-t border-gray-100 pt-3">
        {hasFile ? (
          <>
            <span className="text-lg" aria-hidden="true">
              {quotation.file_mime_type && isImageMimeType(quotation.file_mime_type)
                ? <i className="bi bi-image text-blue-500"></i>
                : <i className="bi bi-file-earmark-pdf text-red-500"></i>}
            </span>
            <div className="flex-1 min-w-0">
              <p className="truncate text-xs font-medium text-gray-700">{quotation.file_name}</p>
              {quotation.file_size && (
                <p className="text-xs text-gray-400">{formatFileSize(quotation.file_size)}</p>
              )}
              {quotation.file_uploaded_at && (
                <p className="text-xs text-gray-400">Enviado: {formatDateTime(quotation.file_uploaded_at)}</p>
              )}
            </div>
            <Button size="sm" variant="ghost" onClick={handleView}>Ver</Button>
            <Button size="sm" variant="secondary" onClick={handleDownload}>Baixar</Button>
          </>
        ) : (
          <span className="text-xs text-gray-400 italic">Sem ficheiro</span>
        )}
      </div>

      {/* Audit trail — ficheiro anterior */}
      {hasArquivoAnterior && (
        <div className="mt-2 rounded-md bg-amber-50 border border-amber-200 px-3 py-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-amber-700">🕐 Versão anterior (audit trail)</p>
              {quotation.arquivo_substituido_em && (
                <p className="text-xs text-amber-600">
                  Substituído em: {formatDateTime(quotation.arquivo_substituido_em)}
                </p>
              )}
            </div>
            <Button size="sm" variant="ghost" onClick={handleViewAnterior}>
              Ver anterior
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}