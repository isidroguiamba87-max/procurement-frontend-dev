# Design Document: Procurement & Warehouse Frontend

## Overview

Frontend React para o sistema de Procurement & Warehouse. Consome uma API REST existente em `http://localhost:3001`. Construído com React + Vite, React Router v6, TanStack Query e Tailwind CSS. Sem autenticação (ambiente de desenvolvimento).

---

## Stack Técnica

| Camada | Tecnologia |
|---|---|
| Framework | React 18 + Vite |
| Routing | React Router v6 |
| Estado assíncrono | TanStack Query v5 |
| Estilos | Tailwind CSS v3 |
| Linguagem | TypeScript |
| Testes | Vitest + Testing Library |

---

## Estrutura de Pastas

```
src/
├── api/                    # Camada de acesso à API
│   ├── client.ts           # fetch base com tratamento de erros
│   ├── orders.ts           # endpoints de purchase orders
│   ├── quotations.ts       # endpoints de cotações
│   └── warehouse.ts        # endpoints de armazém
│
├── components/             # Componentes reutilizáveis
│   ├── layout/
│   │   ├── AppLayout.tsx   # Layout raiz com navbar
│   │   └── Navbar.tsx      # Barra de navegação persistente
│   ├── ui/
│   │   ├── Button.tsx
│   │   ├── Badge.tsx       # Status badges com cor/ícone
│   │   ├── Card.tsx
│   │   ├── Spinner.tsx
│   │   ├── SkeletonRow.tsx
│   │   ├── ErrorMessage.tsx
│   │   ├── ConfirmDialog.tsx
│   │   └── FileUpload.tsx  # Drag-and-drop + preview
│   └── procurement/
│       ├── OrderStatusBadge.tsx
│       ├── OrderLifecycle.tsx  # Barra de progresso de estados
│       ├── QuotationCard.tsx
│       └── ItemsTable.tsx
│
├── pages/                  # Páginas (uma por rota)
│   ├── procurement/
│   │   ├── OrdersListPage.tsx
│   │   ├── OrderDetailPage.tsx
│   │   ├── OrderNewPage.tsx
│   │   ├── QuotationNewPage.tsx
│   │   └── QuotationSelectPage.tsx
│   ├── warehouse/
│   │   └── WarehousePage.tsx
│   ├── NotFoundPage.tsx
│   └── index.ts
│
├── hooks/                  # Custom hooks
│   ├── useOrders.ts
│   ├── useOrderDetail.ts
│   ├── useQuotations.ts
│   ├── useWarehouse.ts
│   └── useOrderFilters.ts
│
├── types/                  # TypeScript interfaces
│   ├── order.ts
│   ├── quotation.ts
│   ├── supplier.ts
│   └── warehouse.ts
│
├── utils/
│   ├── currency.ts         # Formatar MZN
│   ├── date.ts             # Formatar datas
│   ├── orderStatus.ts      # Mapeamento status → cor/ícone/label
│   └── fileUtils.ts        # Validação e formatação de ficheiros
│
├── App.tsx                 # Router raiz
├── main.tsx
└── queryClient.ts          # Configuração TanStack Query
```

---

## Modelos de Dados (TypeScript)

### `types/order.ts`

```typescript
export type OrderStatus =
  | 'RASCUNHO'
  | 'SUBMETIDA'
  | 'AGUARDANDO_COTACOES'
  | 'APROVADA_PROCUREMENT'
  | 'APROVADA_ADMIN'
  | 'APROVADA_CONTABILIDADE'
  | 'ENVIADA'
  | 'PARCIALMENTE_RECEBIDA'
  | 'RECEBIDA'
  | 'PAGO'
  | 'FECHADA'
  | 'CANCELADA';

export interface PurchaseOrder {
  id: number;
  numero: string;
  departamento_id: number;
  status: OrderStatus;
  requisitante_id: number | null;
  data_requisicao: string;
  data_entrega_esperada: string | null;
  observacoes: string | null;
  fornecedor_id: number | null;
  valor_total: number;
  moeda: string;
  created_at: string;
  updated_at: string;
  // Incluídos em GET /procurement/orders/:id
  items?: OrderItem[];
  quotations?: Quotation[];
}

export interface OrderItem {
  id: number;
  ordem_id: number;
  codigo_item: string | null;
  descricao: string;
  quantidade: number;
  quantidade_recebida: number;
  preco_unitario: number;
  total_linha: number | null;
  iva_aplicado: boolean;
  iva_percentagem: number | null;
  cotacao_id: number | null;
  cotacao_item_id: number | null;
  status: 'PENDENTE' | 'PARCIALMENTE_RECEBIDA' | 'RECEBIDA' | 'CANCELADA';
  created_at: string;
}

// Usado no formulário de criação
export interface CreateOrderPayload {
  departamento_id: number;
  data_entrega_esperada: string;
  observacoes?: string;
  items: CreateOrderItemPayload[];
}

export interface CreateOrderItemPayload {
  codigo_item?: string;
  descricao: string;
  quantidade: number;
  preco_unitario: number;
  iva_aplicado: boolean;
  iva_percentagem?: number;
}
```

### `types/quotation.ts`

```typescript
export type QuotationStatus = 'PENDENTE' | 'VALIDADA' | 'SELECIONADA' | 'REJEITADA';

export interface Quotation {
  id: number;
  ordem_id: number;
  fornecedor_id: number;
  moeda: string;
  prazo_entrega_dias: number | null;
  condicoes_pagamento: string | null;
  observacoes: string | null;
  file_url: string | null;
  file_name: string | null;
  file_size: number | null;
  file_mime_type: string | null;
  file_uploaded_at: string | null;
  status: QuotationStatus;
  valor_total: number | null;
  created_at: string;
  updated_at: string;
  // Incluídos em GET .../quotations
  items?: QuotationItem[];
}

export interface QuotationItem {
  id: number;
  cotacao_id: number;
  ordem_item_id: number | null;
  descricao: string | null;
  quantidade: number | null;
  preco_unitario: number | null;
  total_linha: number | null;
  iva_aplicado: boolean;
  iva_percentagem: number | null;
  selecionado: boolean;
}

export interface MixedVendorSelection {
  orderItemId: number;
  quotationId: number;
  quotationItemId: number;
}
```

### `types/warehouse.ts`

```typescript
export type AlertType = 'STOCK_CRITICO' | 'REABASTECIMENTO_NECESSARIO' | 'STOCK_MAXIMO';

export interface WarehouseItem {
  id: number;
  codigo: string;
  nome: string;
  descricao: string | null;
  categoria: string | null;
  quantidade_atual: number;
  quantidade_minima: number | null;
  quantidade_maxima: number | null;
  preco_unitario: number | null;
  unidade_medida: string | null;
  localizacao_armazem: string | null;
  ativo: boolean;
  created_at: string;
  updated_at: string;
  // Incluídos em GET /warehouse/items/:id
  transactions?: WarehouseTransaction[];
  alerts?: WarehouseAlert[];
}

export interface WarehouseTransaction {
  id: number;
  artigo_id: number;
  tipo_movimento: 'ENTRADA' | 'SAIDA' | 'AJUSTE' | 'TRANSFERENCIA';
  quantidade: number;
  data_movimento: string;
  referencia_documento: string | null;
  usuario_id: number | null;
  observacoes: string | null;
}

export interface WarehouseAlert {
  id: number;
  artigo_id: number;
  tipo_alerta: AlertType;
  status: 'ATIVO' | 'RESOLVIDO';
  data_criacao: string;
  data_resolucao: string | null;
  nome?: string; // JOIN com warehouse_item
}
```

---

## Routing (React Router v6)

### `App.tsx`

```tsx
<BrowserRouter>
  <Routes>
    <Route element={<AppLayout />}>
      <Route index element={<Navigate to="/procurement/orders" replace />} />
      <Route path="/procurement/orders" element={<OrdersListPage />} />
      <Route path="/procurement/orders/new" element={<OrderNewPage />} />
      <Route path="/procurement/orders/:id" element={<OrderDetailPage />} />
      <Route path="/procurement/orders/:id/quotations/new" element={<QuotationNewPage />} />
      <Route path="/procurement/orders/:id/quotations/select" element={<QuotationSelectPage />} />
      <Route path="/warehouse" element={<WarehousePage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Route>
  </Routes>
</BrowserRouter>
```

`AppLayout` usa `<Outlet />` do React Router para renderizar a página activa enquanto mantém a `Navbar` sempre visível.

---

## Camada de API

### `api/client.ts`

Função base que trata erros de rede vs. erros de servidor de forma distinta:

```typescript
const API_BASE = 'http://localhost:3001';

export async function apiRequest<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, options);
  } catch {
    // Erro de rede (sem conexão)
    throw new NetworkError('Sem ligação à internet. Verifique a sua conexão.');
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(
      body.error ?? 'Ocorreu um erro no servidor.',
      response.status
    );
  }

  return response.json() as Promise<T>;
}

export class NetworkError extends Error { name = 'NetworkError'; }
export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
  name = 'ApiError';
}
```

### `api/orders.ts` (exemplos)

```typescript
export const ordersApi = {
  list: (params?: { status?: string; departamento_id?: number }) =>
    apiRequest<PurchaseOrder[]>('/procurement/orders?' + new URLSearchParams(params as any)),

  get: (id: number) =>
    apiRequest<PurchaseOrder>(`/procurement/orders/${id}`),

  create: (data: CreateOrderPayload) =>
    apiRequest<PurchaseOrder>('/procurement/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),

  submit: (id: number) =>
    apiRequest<PurchaseOrder>(`/procurement/orders/${id}/submit`, { method: 'PUT' }),

  approve: (id: number, role: 'procurement' | 'admin' | 'accounting') =>
    apiRequest<PurchaseOrder>(`/procurement/orders/${id}/approve/${role}`, { method: 'PUT' }),

  reject: (id: number) =>
    apiRequest<PurchaseOrder>(`/procurement/orders/${id}/reject`, { method: 'PUT' }),
};
```

### `api/quotations.ts` (exemplos)

```typescript
export const quotationsApi = {
  list: (orderId: number) =>
    apiRequest<Quotation[]>(`/procurement/orders/${orderId}/quotations`),

  create: (orderId: number, formData: FormData) =>
    apiRequest<Quotation>(`/procurement/orders/${orderId}/quotations`, {
      method: 'POST',
      body: formData, // multipart/form-data — não definir Content-Type manualmente
    }),

  select: (orderId: number, selections: MixedVendorSelection[]) =>
    apiRequest<void>(`/procurement/orders/${orderId}/quotations/select`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ selections }),
    }),
};
```

---

## TanStack Query — Query Keys e Hooks

### `queryClient.ts`

```typescript
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 30_000,   // 30 segundos
      refetchOnWindowFocus: false,
    },
  },
});
```

### Query Keys (factory pattern)

```typescript
export const orderKeys = {
  all: ['orders'] as const,
  list: (filters?: object) => [...orderKeys.all, 'list', filters] as const,
  detail: (id: number) => [...orderKeys.all, 'detail', id] as const,
};

export const quotationKeys = {
  all: ['quotations'] as const,
  list: (orderId: number) => [...quotationKeys.all, 'list', orderId] as const,
};

export const warehouseKeys = {
  items: ['warehouse', 'items'] as const,
  item: (id: number) => ['warehouse', 'items', id] as const,
  alerts: ['warehouse', 'alerts'] as const,
};
```

### Hooks principais

**`useOrders.ts`**
```typescript
export function useOrders(filters?: OrderFilters) {
  return useQuery({
    queryKey: orderKeys.list(filters),
    queryFn: () => ordersApi.list(filters),
  });
}

export function useCreateOrder() {
  return useMutation({
    mutationFn: ordersApi.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: orderKeys.all }),
  });
}

export function useSubmitOrder() {
  return useMutation({
    mutationFn: ordersApi.submit,
    onSuccess: (_, id) => queryClient.invalidateQueries({ queryKey: orderKeys.detail(id) }),
  });
}

export function useApproveOrder() {
  return useMutation({
    mutationFn: ({ id, role }: { id: number; role: string }) => ordersApi.approve(id, role as any),
    onSuccess: (data) => queryClient.invalidateQueries({ queryKey: orderKeys.detail(data.id) }),
  });
}
```

**`useQuotations.ts`**
```typescript
export function useQuotations(orderId: number) {
  return useQuery({
    queryKey: quotationKeys.list(orderId),
    queryFn: () => quotationsApi.list(orderId),
  });
}

export function useCreateQuotation(orderId: number) {
  return useMutation({
    mutationFn: (formData: FormData) => quotationsApi.create(orderId, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: quotationKeys.list(orderId) });
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderId) });
    },
  });
}
```

---

## Componentes Principais

### `OrderStatusBadge`
Recebe `status: OrderStatus` e renderiza um `<span>` com cor Tailwind e ícone correspondente.

```typescript
const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; icon: string }> = {
  RASCUNHO:               { label: 'Rascunho',           color: 'bg-gray-100 text-gray-700',   icon: '📝' },
  SUBMETIDA:              { label: 'Submetida',           color: 'bg-blue-100 text-blue-700',   icon: '📤' },
  AGUARDANDO_COTACOES:    { label: 'Aguardando Cotações', color: 'bg-yellow-100 text-yellow-700', icon: '⏳' },
  APROVADA_PROCUREMENT:   { label: 'Aprovada Procurement',color: 'bg-indigo-100 text-indigo-700', icon: '✅' },
  APROVADA_ADMIN:         { label: 'Aprovada Admin',      color: 'bg-purple-100 text-purple-700', icon: '✅' },
  APROVADA_CONTABILIDADE: { label: 'Aprovada Contab.',    color: 'bg-teal-100 text-teal-700',   icon: '✅' },
  ENVIADA:                { label: 'Enviada',             color: 'bg-cyan-100 text-cyan-700',   icon: '🚚' },
  PARCIALMENTE_RECEBIDA:  { label: 'Parcial. Recebida',   color: 'bg-orange-100 text-orange-700', icon: '📦' },
  RECEBIDA:               { label: 'Recebida',            color: 'bg-green-100 text-green-700', icon: '📦' },
  PAGO:                   { label: 'Pago',                color: 'bg-green-200 text-green-800', icon: '💳' },
  FECHADA:                { label: 'Fechada',             color: 'bg-gray-200 text-gray-600',   icon: '🔒' },
  CANCELADA:              { label: 'Cancelada',           color: 'bg-red-100 text-red-700',     icon: '❌' },
};
```

### `FileUpload`
Componente de upload com drag-and-drop:
- Valida tipo (PDF/imagem) e tamanho (≤ 10 MB) no cliente antes de aceitar
- Mostra preview de imagem ou ícone PDF
- Mostra nome e tamanho formatado (KB/MB)
- Estado: `idle | dragover | accepted | error`

### `OrderLifecycle`
Barra de progresso horizontal com todos os estados do ciclo de vida em sequência. O estado activo é destacado visualmente. Estados anteriores ao activo são marcados como concluídos, posteriores como pendentes.

### `QuotationCompareTable`
Tabela com estrutura:
- Linhas = itens da ordem
- Colunas = cotações (fornecedores), máx. 3
- Cada célula: preço unitário, total linha, botão "Selecionar"
- Célula com preço mínimo: borda colorida distintiva (ex: `ring-2 ring-green-500`)
- Célula selecionada: fundo destacado (ex: `bg-blue-50 ring-2 ring-blue-500`)
- Rodapé: total geral da seleção atual

---

## Páginas

### `OrdersListPage`
- Usa `useOrders(filters)` com estado de filtros gerido por `useOrderFilters`
- Filtros: dropdown de status + dropdown de departamento
- Tabela com `OrderStatusBadge`, progresso `(N/3)` para `AGUARDANDO_COTACOES`
- Estados: loading (skeleton rows), error (com "Tentar novamente"), empty state

### `OrderDetailPage`
- Usa `useOrderDetail(id)` — lança erro 404 tratado separadamente
- `OrderLifecycle` no topo
- Secção de items com totais
- Secção de cotações (cards com botões Ver/Descarregar)
- Botões de ação condicionais ao estado (ver Req 4)
- `ConfirmDialog` antes de rejeitar

### `OrderNewPage`
- Formulário com `useFieldArray` (ou estado local) para itens dinâmicos
- Cálculo de totais em tempo real
- Dois botões: "Salvar Rascunho" e "Submeter"
- Validação inline com mensagens junto ao campo

### `QuotationNewPage`
- Carrega itens da ordem via `useOrderDetail`
- Formulário em 3 secções: Fornecedor, Detalhes, Itens + Upload
- `FileUpload` componente para anexo obrigatório
- Autocomplete do fornecedor (mínimo 2 caracteres)
- Submissão via `FormData` (multipart)

### `QuotationSelectPage`
- `QuotationCompareTable` com estado local de seleções `Map<orderItemId, selection>`
- Total geral reactivo à seleção
- Validação ao salvar: todos os itens devem ter seleção
- Chama `useSelectQuotations` mutation

### `WarehousePage`
- Alertas no topo com cores por tipo
- Tabela de stock com cores por estado (vermelho/amarelo/verde)
- Click num artigo abre painel lateral (ou secção expandida) com histórico
- Badge de alertas no nav reflecte `useWarehouseAlerts`

---

## Tratamento de Erros — Padrão

Componente `ErrorMessage` usado em todas as páginas:

```tsx
interface ErrorMessageProps {
  error: unknown;
  onRetry?: () => void;
}

function ErrorMessage({ error, onRetry }: ErrorMessageProps) {
  const message = error instanceof NetworkError
    ? 'Sem ligação à internet. Verifique a sua conexão.'
    : error instanceof ApiError
      ? error.message
      : 'Ocorreu um erro inesperado.';

  return (
    <div role="alert" className="rounded-md bg-red-50 p-4 text-red-700">
      <p>{message}</p>
      {onRetry && <button onClick={onRetry}>Tentar novamente</button>}
    </div>
  );
}
```

Erros 5xx nunca expõem stack traces — só a mensagem de `error.message` normalizada.

---

## Validação de Formulários — Padrão

Validação client-side implementada com estado local (sem biblioteca externa). Cada campo tem estado `touched` e a mensagem de erro aparece inline abaixo do campo após o utilizador interagir.

```typescript
// Exemplo de schema de validação para item da ordem
function validateOrderItem(item: CreateOrderItemPayload): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!item.descricao?.trim()) errors.descricao = 'A descrição é obrigatória';
  if (item.descricao?.length > 255) errors.descricao = 'Máximo 255 caracteres';
  if (!item.quantidade || item.quantidade <= 0) errors.quantidade = 'A quantidade deve ser superior a zero';
  if (!item.preco_unitario || item.preco_unitario <= 0) errors.preco_unitario = 'O preço deve ser superior a zero';
  return errors;
}

// Validação de ficheiro (client-side)
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

function validateFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) return 'Apenas ficheiros PDF ou imagem são aceites';
  if (file.size > MAX_FILE_SIZE) return 'O ficheiro não pode exceder 10 MB';
  return null;
}
```

---

## Loading States

- **Listas** (orders, warehouse items): skeleton rows com `animate-pulse` do Tailwind
- **Detalhes** (order detail, warehouse item): skeleton da estrutura completa do card
- **Botões de formulário**: desativados com spinner inline durante mutações em curso
- **Tabela comparativa**: skeleton de 3 colunas × N linhas

---

## Utilitários

### `utils/currency.ts`
```typescript
export function formatMZN(value: number): string {
  return new Intl.NumberFormat('pt-MZ', {
    style: 'currency', currency: 'MZN',
    minimumFractionDigits: 2,
  }).format(value);
}
```

### `utils/orderStatus.ts`
```typescript
// Ciclo de vida ordenado para OrderLifecycle
export const ORDER_STATUS_SEQUENCE: OrderStatus[] = [
  'RASCUNHO', 'SUBMETIDA', 'AGUARDANDO_COTACOES',
  'APROVADA_PROCUREMENT', 'APROVADA_ADMIN', 'APROVADA_CONTABILIDADE',
  'ENVIADA', 'PARCIALMENTE_RECEBIDA', 'RECEBIDA', 'PAGO', 'FECHADA',
];
```

### `utils/fileUtils.ts`
```typescript
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function isImageMimeType(mime: string): boolean {
  return mime.startsWith('image/');
}
```

---

## Mapeamento Requisitos → Componentes

| Requisito | Componente/Hook principal |
|---|---|
| R1 — Navegação | `AppLayout`, `Navbar`, `NotFoundPage` |
| R2 — Listagem | `OrdersListPage`, `useOrders`, `OrderStatusBadge` |
| R3 — Criar PO | `OrderNewPage`, `useCreateOrder`, `useSubmitOrder` |
| R4 — Detalhe PO | `OrderDetailPage`, `useOrderDetail`, `OrderLifecycle` |
| R5 — Adicionar cotação | `QuotationNewPage`, `useCreateQuotation`, `FileUpload` |
| R6 — Ver/descarregar ficheiro | `QuotationCard` (botões Ver/Descarregar) |
| R7 — Comparar/selecionar | `QuotationSelectPage`, `QuotationCompareTable`, `useSelectQuotations` |
| R8 — Aprovações | `OrderDetailPage` (botões contextuais), `useApproveOrder` |
| R9 — Dashboard armazém | `WarehousePage`, `useWarehouseItems`, `useWarehouseAlerts` |
| R10 — Receção | `WarehousePage`/`OrderDetailPage`, `useWarehouseTransactions` |
| R11 — TanStack Query | `queryClient.ts`, todos os hooks em `hooks/` |
| R12 — Validações | `validateOrderItem`, `validateFile`, inline em cada formulário |
