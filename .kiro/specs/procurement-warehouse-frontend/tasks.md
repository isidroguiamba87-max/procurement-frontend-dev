# Implementation Plan: Procurement & Warehouse Frontend

## Overview

Implementação do frontend React para o sistema de Procurement & Warehouse. O projeto consome a API REST existente em `http://localhost:3001` e é construído com React + Vite + TypeScript, React Router v6, TanStack Query e Tailwind CSS.

A implementação segue 11 grupos de tarefas: scaffolding, layout/navegação, camada de API e hooks, componentes reutilizáveis, e as páginas principais (listagem de ordens, criar ordem, detalhe de ordem, cotações, armazém e verificação final).

## Tasks

- [x] 1. Scaffolding do projeto React
  - [x] 1.1 Criar projeto React + Vite + TypeScript com `npm create vite@latest procurement-ui -- --template react-ts`
  - [x] 1.2 Instalar dependências: `react-router-dom@6`, `@tanstack/react-query@5`, `tailwindcss`, `postcss`, `autoprefixer`
  - [x] 1.3 Configurar Tailwind CSS (`tailwind.config.js` + `postcss.config.js` + importar no `index.css`)
  - [x] 1.4 Criar `src/queryClient.ts` com configuração TanStack Query (retry: 2, staleTime: 30s)
  - [x] 1.5 Criar `src/api/client.ts` com `apiRequest`, `NetworkError` e `ApiError`
  - [x] 1.6 Criar estrutura de pastas: `api/`, `components/layout/`, `components/ui/`, `components/procurement/`, `pages/procurement/`, `pages/warehouse/`, `hooks/`, `types/`, `utils/`
  - [x] 1.7 Criar ficheiros de tipos em `src/types/`: `order.ts`, `quotation.ts`, `supplier.ts`, `warehouse.ts`
  - [x] 1.8 Criar `src/utils/currency.ts`, `src/utils/date.ts`, `src/utils/orderStatus.ts`, `src/utils/fileUtils.ts`

- [x] 2. Layout e Navegação
  - [x] 2.1 Criar `src/components/layout/Navbar.tsx` com links para `/procurement/orders` e `/warehouse`
  - [x] 2.2 Criar `src/components/layout/AppLayout.tsx` com `Navbar` persistente e `<Outlet />`
  - [x] 2.3 Criar `src/pages/NotFoundPage.tsx` com mensagem 404 e link para página inicial
  - [x] 2.4 Configurar `src/App.tsx` com todas as rotas definidas no design (R1.2)
  - [x] 2.5 Criar `src/components/ui/ErrorMessage.tsx` que distingue `NetworkError` de `ApiError` de erros genéricos
  - [x] 2.6 Criar `src/components/ui/Spinner.tsx` e `src/components/ui/SkeletonRow.tsx`
  - [x] 2.7 Criar `src/components/ui/Button.tsx`, `src/components/ui/Badge.tsx`, `src/components/ui/Card.tsx`
  - [x] 2.8 Criar `src/components/ui/ConfirmDialog.tsx` para confirmação de rejeição

- [x] 3. Camada de API e Hooks base
  - [x] 3.1 Criar `src/api/orders.ts` com funções: `list`, `get`, `create`, `submit`, `approve`, `reject`
  - [x] 3.2 Criar `src/api/quotations.ts` com funções: `list`, `create` (multipart/form-data), `select`
  - [x] 3.3 Criar `src/api/warehouse.ts` com funções: `listItems`, `getItem`, `getAlerts`, `createTransaction`
  - [x] 3.4 Criar `src/hooks/useOrders.ts` com `useOrders`, `useCreateOrder`, `useSubmitOrder`, `useApproveOrder`, `useRejectOrder`
  - [x] 3.5 Criar `src/hooks/useOrderDetail.ts` com `useOrderDetail` (tratamento específico de 404)
  - [x] 3.6 Criar `src/hooks/useQuotations.ts` com `useQuotations`, `useCreateQuotation`, `useSelectQuotations`
  - [x] 3.7 Criar `src/hooks/useWarehouse.ts` com `useWarehouseItems`, `useWarehouseItem`, `useWarehouseAlerts`, `useCreateTransaction`
  - [x] 3.8 Criar query keys factory em `src/hooks/queryKeys.ts`

- [x] 4. Componentes de Procurement reutilizáveis
  - [x] 4.1 Criar `src/components/procurement/OrderStatusBadge.tsx` com mapeamento de todos os estados (cor + ícone + label)
  - [x] 4.2 Criar `src/components/procurement/OrderLifecycle.tsx` com barra de progresso dos estados em sequência
  - [x] 4.3 Criar `src/components/procurement/ItemsTable.tsx` com quantidades, preços, totais e IVA
  - [x] 4.4 Criar `src/components/procurement/QuotationCard.tsx` com fornecedor, valor total, ficheiro e botões Ver/Descarregar
  - [x] 4.5 Criar `src/components/ui/FileUpload.tsx` com drag-and-drop, validação, preview e formatação de tamanho

- [x] 5. Página de Listagem de Ordens
  - [x] 5.1 Criar `src/hooks/useOrderFilters.ts` para gerir filtros activos (status + departamento_id)
  - [x] 5.2 Criar `src/pages/procurement/OrdersListPage.tsx` com tabela, filtros, loading, error e empty states
  - [x] 5.3 Garantir que múltiplos filtros activos são enviados em simultâneo (R2.9)
  - [x] 5.4 Mostrar `(N/3)` apenas quando estado for `AGUARDANDO_COTACOES` (R2.6)

- [x] 6. Página de Criação de Ordem
  - [x] 6.1 Criar `src/pages/procurement/OrderNewPage.tsx` com formulário em 2 secções
  - [x] 6.2 Implementar lista de itens dinâmica: botão "+ Adicionar Item", botão remover (no-op quando 1 item)
  - [x] 6.3 Implementar cálculo em tempo real: total por linha e total geral com IVA separado
  - [x] 6.4 Campo percentagem IVA visível/obrigatório apenas quando "IVA aplicado" = true
  - [x] 6.5 Validação inline: descrição obrigatória, qtd > 0, preço > 0, data futura
  - [x] 6.6 Botão "Salvar Rascunho": chama `useCreateOrder` e mostra confirmação de sucesso
  - [x] 6.7 Botão "Submeter": chama `useCreateOrder` + `useSubmitOrder` e redireciona para detalhe
  - [x] 6.8 Desativar botões durante mutação (R11.6)
  - [x] 6.9 Mostrar erro de API inline sem redirecionar (R3.12)

- [x] 7. Página de Detalhe de Ordem
  - [x] 7.1 Criar `src/pages/procurement/OrderDetailPage.tsx`
  - [x] 7.2 Mostrar `OrderLifecycle` com estado activo destacado
  - [x] 7.3 Mostrar `ItemsTable` com os itens da ordem
  - [x] 7.4 Mostrar lista de `QuotationCard` para cada cotação existente
  - [x] 7.5 Implementar botões de ação condicionais ao estado (R4.5 a R4.11)
  - [x] 7.6 Tratar erro 404 separadamente: ocultar detalhes e mostrar link voltar (R4.12)
  - [x] 7.7 Tratar outros erros de API com botão "Tentar novamente" (R4.13)
  - [x] 7.8 `ConfirmDialog` antes de rejeitar; botão "Rejeitar" visível para estados aprováveis

- [x] 8. Página de Adicionar Cotação
  - [x] 8.1 Criar `src/pages/procurement/QuotationNewPage.tsx`
  - [x] 8.2 Mostrar "Adicionar Cotação N de 3" no título (R5.12)
  - [x] 8.3 Secção Fornecedor: nome, NUIT (opcional), telefone, morada, email (opcional)
  - [x] 8.4 Secção Detalhes: moeda (default MZN), prazo entrega, condições pagamento, observações
  - [x] 8.5 Secção Itens: pré-popular com itens da ordem, preço unitário, IVA e quantidade cotada
  - [x] 8.6 Integrar `FileUpload` como campo obrigatório (R5.3–R5.7)
  - [x] 8.7 Validação inline: nome/telefone/morada obrigatórios, ficheiro obrigatório
  - [x] 8.8 Submissão via `FormData` (multipart/form-data) com `useCreateQuotation` (R5.9)
  - [x] 8.9 Sucesso: redirecionar para detalhe da ordem (R5.11)
  - [x] 8.10 Erro de API: mostrar mensagem inline sem redirecionar (R5.13)

- [x] 9. Página de Comparação e Seleção de Cotações
  - [x] 9.1 Criar `src/components/procurement/QuotationCompareTable.tsx` com tabela 3 colunas × N linhas
  - [x] 9.2 Criar `src/pages/procurement/QuotationSelectPage.tsx`
  - [x] 9.3 Estado local: `Map<orderItemId, MixedVendorSelection>` para seleções em curso
  - [x] 9.4 Total geral reactivo: soma dos totais de linha selecionados (R7.12)
  - [x] 9.5 "Salvar Seleção": validar que todos os itens têm seleção (R7.8–R7.9)
  - [x] 9.6 Chamar `useSelectQuotations` ao confirmar; tratar erro de API inline (R7.10)
  - [x] 9.7 Sucesso: navegar para detalhe da ordem (R7.11)

- [x] 10. Dashboard do Armazém
  - [x] 10.1 Criar `src/pages/warehouse/WarehousePage.tsx`
  - [x] 10.2 Secção Alertas no topo com cores por tipo e empty state (R9.2)
  - [x] 10.3 Tabela de stock com cores por estado: vermelho/amarelo/verde
  - [x] 10.4 Click num artigo: carregar detalhes e histórico de transações por data desc (R9.5–R9.6)
  - [x] 10.5 Histórico de transações: data, tipo, quantidade, referência documento
  - [x] 10.6 Badge de alertas na `Navbar` sempre visível, incluindo `0` (R9.7)
  - [x] 10.7 Formulário "Registar Receção" com validação de quantidade e chamada a `POST /warehouse/transactions`

- [x] 11. Polimento e verificação final
  - [x] 11.1 Verificar que todos os botões ficam desativados durante mutações (R11.6)
  - [x] 11.2 Verificar que `NetworkError` tem mensagem distinta de `ApiError` (R11.5)
  - [x] 11.3 Verificar que mensagens de validação aparecem inline e não ocultam o formulário (R12.8)
  - [x] 11.4 Verificar que mensagens de validação desaparecem ao corrigir o campo (R12.9)
  - [x] 11.5 Verificar que erros 5xx nunca expõem stack traces, URLs ou objetos raw (R1.4)
  - [x] 11.6 Confirmar que `docker compose up` inicia a API em `http://localhost:3001`
  - [x] 11.7 Testar fluxo completo: criar PO → submeter → 3 cotações → selecionar → aprovar → armazém

## Task Dependency Graph

```json
{
  "waves": [
    { "wave": 1, "tasks": ["1"] },
    { "wave": 2, "tasks": ["2", "3"] },
    { "wave": 3, "tasks": ["4"] },
    { "wave": 4, "tasks": ["5", "6", "10"] },
    { "wave": 5, "tasks": ["7"] },
    { "wave": 6, "tasks": ["8", "9"] },
    { "wave": 7, "tasks": ["11"] }
  ]
}
```

## Notes

- O backend (`procurement-dev-env`) deve estar a correr via `docker compose up` antes de iniciar o frontend
- O frontend corre em `http://localhost:5173` (Vite dev server), a API em `http://localhost:3001`
- Não existe autenticação neste ambiente de desenvolvimento — todos os endpoints são públicos
- Para reiniciar com dados frescos: `docker compose down -v && docker compose up`
- O TypeScript está configurado com `--noEmit` para verificar tipos sem compilar
