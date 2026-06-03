import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useOrderDetail } from '../../hooks/useOrderDetail';
import { useQuotations, useCreateQuotation } from '../../hooks/useQuotations';
import { FileUpload } from '../../components/ui/FileUpload';
import { Button } from '../../components/ui/Button';
import { SkeletonCard } from '../../components/ui/SkeletonRow';
import { FormLayout, TextField, TextAreaField, NumberField, SelectField } from '../../components/forms';

interface SupplierForm {
  nome: string;
  nuit: string;
  telefone: string;
  morada: string;
  email: string;
}

interface ItemQuote {
  ordemItemId: number;
  descricao: string;
  quantidade: number;
  precoUnitario: string;
  ivaAplicado: boolean;
  ivaPercentagem: string;
}

type FieldErrors = Record<string, string>;

export function QuotationNewPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const orderId = Number(id);

  const { data: order, isLoading: orderLoading } = useOrderDetail(orderId);
  const { data: quotations } = useQuotations(orderId);
  const createQuotation = useCreateQuotation(orderId);

  const [supplier, setSupplier] = useState<SupplierForm>({
    nome: '', nuit: '', telefone: '', morada: '', email: '',
  });
  const [moeda, setMoeda] = useState('MZN');
  const [prazo, setPrazo] = useState('');
  const [condicoes, setCondicoes] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [itemQuotes, setItemQuotes] = useState<ItemQuote[]>([]);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [apiError, setApiError] = useState<unknown>(null);

  // Pre-populate items when order loads
  const items = order?.items ?? [];
  if (items.length > 0 && itemQuotes.length === 0) {
    setItemQuotes(items.map((item) => ({
      ordemItemId: item.id,
      descricao: item.descricao,
      quantidade: item.quantidade,
      precoUnitario: '',
      ivaAplicado: item.iva_aplicado,
      ivaPercentagem: String(item.iva_percentagem ?? 0),
    })));
  }

  function updateSupplier(field: keyof SupplierForm, value: string) {
    setSupplier((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  }

  function updateItemQuote(idx: number, field: keyof ItemQuote, value: unknown) {
    setItemQuotes((prev) => prev.map((item, i) => i === idx ? { ...item, [field]: value } : item));
  }

  function validateDraft(): boolean {
    const newErrors: FieldErrors = {};
    if (!supplier.nome.trim()) newErrors.nome = 'Nome do fornecedor é obrigatório';
    if (!supplier.telefone.trim()) newErrors.telefone = 'Telefone é obrigatório';
    if (!supplier.morada.trim()) newErrors.morada = 'Morada é obrigatória';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function validate(): boolean {
    const newErrors: FieldErrors = {};
    if (!supplier.nome.trim()) newErrors.nome = 'Nome do fornecedor é obrigatório';
    if (!supplier.telefone.trim()) newErrors.telefone = 'Telefone é obrigatório';
    if (!supplier.morada.trim()) newErrors.morada = 'Morada é obrigatória';
    if (!file) newErrors.ficheiro = 'O ficheiro PDF ou imagem é obrigatório';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function buildFormData(asDraft: boolean): FormData {
    const formData = new FormData();
    formData.append('fornecedorNome', supplier.nome);
    formData.append('fornecedorTelefone', supplier.telefone);
    formData.append('fornecedorMorada', supplier.morada);
    if (supplier.nuit) formData.append('fornecedorNuit', supplier.nuit);
    if (supplier.email) formData.append('fornecedorEmail', supplier.email);
    formData.append('moeda', moeda);
    if (prazo) formData.append('prazoEntregaDias', prazo);
    if (condicoes) formData.append('condicoesPagamento', condicoes);
    if (observacoes) formData.append('observacoes', observacoes);
    if (asDraft) formData.append('status', 'PENDENTE');
    formData.append('itens', JSON.stringify(itemQuotes.map((iq) => ({
      ordemItemId: iq.ordemItemId,
      descricao: iq.descricao,
      quantidade: iq.quantidade,
      precoUnitario: Number(iq.precoUnitario) || 0,
      ivaAplicado: iq.ivaAplicado,
      ivaPercentagem: Number(iq.ivaPercentagem) || 0,
    }))));
    if (file) formData.append('ficheiro', file);
    return formData;
  }

  async function handleSaveDraft() {
    if (!validateDraft()) return;
    setApiError(null);
    try {
      await createQuotation.mutateAsync(buildFormData(true));
      navigate(`/procurement/orders/${orderId}`);
    } catch (err) {
      setApiError(err);
    }
  }

  async function handleSubmit() {
    if (!validate()) return;
    setApiError(null);
    const formData = buildFormData(false);

    try {
      await createQuotation.mutateAsync(formData);
      navigate(`/procurement/orders/${orderId}`);
    } catch (err) {
      setApiError(err);
    }
  }

  const sequenceNumber = (quotations?.length ?? 0) + 1;

  if (orderLoading) return <SkeletonCard />;

  return (
    <FormLayout
      title={`Adicionar Cotação ${sequenceNumber} de 3`}
      onBack={() => navigate(-1)}
      error={apiError}
      actions={(
        <>
          <Button variant="secondary" onClick={() => navigate(-1)}>Cancelar</Button>
          <Button
            variant="secondary"
            onClick={handleSaveDraft}
            loading={createQuotation.isPending}
            disabled={createQuotation.isPending}
          >
            Salvar Rascunho
          </Button>
          <Button onClick={handleSubmit} loading={createQuotation.isPending} disabled={createQuotation.isPending}>
            Enviar Cotação
          </Button>
        </>
      )}
    >

      {/* Supplier */}
      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-gray-700">Fornecedor</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <TextField label="Nome *" value={supplier.nome} onChange={(v) => updateSupplier('nome', v)} placeholder="Moz Auto Peças Lda" error={errors.nome} />
          </div>
          <TextField label="NUIT (opcional)" value={supplier.nuit} onChange={(v) => updateSupplier('nuit', v)} placeholder="400123456" />
          <TextField label="Telefone *" value={supplier.telefone} onChange={(v) => updateSupplier('telefone', v)} placeholder="+258 84 123 4567" error={errors.telefone} />
          <div className="sm:col-span-2">
            <TextField label="Morada *" value={supplier.morada} onChange={(v) => updateSupplier('morada', v)} placeholder="Av. Guerra Popular, 100, Maputo" error={errors.morada} />
          </div>
          <TextField label="Email (opcional)" value={supplier.email} onChange={(v) => updateSupplier('email', v)} placeholder="contato@fornecedor.mz" />
        </div>
      </div>

      {/* Detalhes */}
      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-gray-700"><i className="bi bi-card-list me-1"></i> Detalhes</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <SelectField label="Moeda" value={moeda} onChange={(v) => setMoeda(v)} options={[{ value: 'MZN', label: 'MZN' }, { value: 'USD', label: 'USD' }, { value: 'EUR', label: 'EUR' }]} />
          </div>
          <NumberField label="Prazo Entrega (dias)" value={prazo || ''} onChange={(v) => setPrazo(String(v))} min={1} />
          <TextField label="Condições Pagamento" value={condicoes} onChange={(v) => setCondicoes(v)} placeholder="30 Net" />
          <TextAreaField label="Observações" value={observacoes} onChange={setObservacoes} rows={2} />
        </div>
      </div>

      {/* Items */}
      {itemQuotes.length > 0 && (
        <div className="mb-4 rounded-lg border border-gray-200 bg-white p-4">
          <h2 className="mb-3 text-sm font-semibold text-gray-700"><i className="bi bi-box-seam me-1"></i> Preços por Item</h2>
          <div className="space-y-3">
            {itemQuotes.map((iq, idx) => (
              <div key={iq.ordemItemId} className="flex items-center gap-3">
                <span className="flex-1 text-sm text-gray-700">{iq.descricao} ×{iq.quantidade}</span>
                <div className="flex items-center gap-2">
                  <input type="number" min={0.01} step={0.01} value={iq.precoUnitario}
                    onChange={(e) => updateItemQuote(idx, 'precoUnitario', e.target.value)}
                    className="w-28 rounded border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Preço unit." />
                  <label className="flex items-center gap-1 text-xs text-gray-500">
                    <input type="checkbox" checked={iq.ivaAplicado}
                      onChange={(e) => updateItemQuote(idx, 'ivaAplicado', e.target.checked)} />
                    IVA
                  </label>
                  {iq.ivaAplicado && (
                    <input type="number" min={0} max={100} value={iq.ivaPercentagem}
                      onChange={(e) => updateItemQuote(idx, 'ivaPercentagem', e.target.value)}
                      className="w-16 rounded border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="%" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* File Upload + Actions (inline, per design) */}
      <div className="mb-6 rounded-lg border border-gray-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-gray-700"><i className="bi bi-file-earmark-text me-1"></i> Ficheiro da Cotação (obrigatório)</h2>
        <FileUpload value={file} onChange={setFile} error={errors.ficheiro} />

        <div className="mt-4 flex items-center justify-between gap-4">
          <p className="text-xs text-gray-500">PDF, JPEG, PNG, GIF, WebP — máx. 10 MB</p>
          <div className="flex items-center gap-3">
            <Button variant="secondary" onClick={() => navigate(-1)}>Cancelar</Button>
            <Button
              variant="secondary"
              onClick={handleSaveDraft}
              loading={createQuotation.isPending}
              disabled={createQuotation.isPending}
            >
              Salvar Rascunho
            </Button>
            <Button onClick={handleSubmit} loading={createQuotation.isPending} disabled={createQuotation.isPending}>
              Enviar Cotação
            </Button>
          </div>
        </div>
      </div>
    </FormLayout>
  );
}
