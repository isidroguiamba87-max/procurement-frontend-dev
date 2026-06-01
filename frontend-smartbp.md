# 📋 PRD: Procurement & Warehouse - Frontend Specification

**Língua**: Português  
**Público**: Desenvolvedores Frontend  
**Status**: ✅ Pronto para implementação  
**Data**: 2026-06-01

---

## 1. Premissa & Fluxo Geral

### Premissa Confirmada ✅

> "Qualquer pessoa pode solicitar uma compra ao departamento de Procurement, e o Procurement faz toda a due diligence com as cotações"

**Traduzido em Ações**:
- ✅ **Qualquer departamento** cria requisição de compra (Purchase Order)
- ✅ **Procurement Manager** coleta 3 cotações (obrigatório)
- ✅ **Cada cotação** tem arquivo PDF/Imagem anexado
- ✅ **Procurement** compara e seleciona items (pode ser de diferentes fornecedores)
- ✅ **Admins** aprovam seleção e budget
- ✅ **Armazém** recebe e atualiza stock

### Fluxo Macro

```
Departamento       Procurement           Admin/Conta.      Armazém
    │                  │                     │                │
    ├─ Cria PO ───────>│                     │                │
    │                  │                     │                │
    │                  ├─ Coleta 3 cotações  │                │
    │                  ├─ Sobe PDFs/Imagem          │                │
    │                  ├─ Seleciona items───>│                │
    │                  │                     ├─ Aprova ──────>│
    │                  │                     │                ├─ Recebe
    │                  │                     │                ├─ Atualiza stock
    │<───────────────────────────────────────────── Notif OK ──┤
    │                                                            │
```

---

## 2. Módulos & Responsabilidades

### 2.1 Procurement Module

**O que é**: Gestão de requisições de compra e seleção de fornecedores

**Fluxo Vida Ordem**:
```
RASCUNHO 
  ↓ (Departamento preenche items)
SUBMETIDA 
  ↓ (Enviada a Procurement)
AGUARDANDO_COTACOES 
  ↓ (Procurement coleta 3 cotações)
APROVADA_PROCUREMENT 
  ↓ (Procurement valida)
APROVADA_ADMIN 
  ↓ (Admin aprova budget)
APROVADA_CONTABILIDADE 
  ↓ (Accounting aprova pagamento)
ENVIADA 
  ↓ (Pronto para warehouse receber)
PARCIALMENTE_RECEBIDA 
  ↓ (Warehouse começou receber)
RECEBIDA 
  ↓ (Tudo recebido)
PAGO 
  ↓ (Pagamento processado)
FECHADA ✅
```

**Estados Especiais**:
- `CANCELADA` - Departamento cancelou (record apenas interno)

### 2.2 Quotation (Cotação) Model

Cada Ordem REQUER **exatamente 3 cotações** de fornecedores diferentes.

```
Quotation (Cotação)
├─ Fornecedor (minimal data: nome, telefone, morada, NUIT)
├─ PDF/Imagem File (obrigatório)
├─ Items (preços, quantidade, IVA)
├─ Prazo entrega
├─ Condições pagamento
├─ Status (PENDENTE|VALIDADA|SELECIONADA|REJEITADA)
└─ Arquivo anterior (audit trail)
```

**Restrição**: Não pode aprovar Ordem sem 3 cotações completas.

### 2.3 Mixed-Vendor Selection (Seleção Mista)

**Permite**: Selecionar items de **diferentes cotações** na mesma ordem.

Exemplo:
```
Ordem PO-2026-0001: 
├─ Item 1 (Filtro Óleo): Fornecedor A (melhor preço: 150 MZN)
├─ Item 2 (Filtro Ar): Fornecedor B (melhor preço: 140 MZN)  ← Diferente!
└─ Item 3 (Velas): Fornecedor C (delivery 1 dia: 55 MZN)    ← Diferente!

Total: 1,945 MZN (vs 1,950 se fosse tudo Fornecedor A)
```

**Benefício**: Melhor custo + flexibilidade supply chain

### 2.4 Warehouse Module

**O que é**: Gestão de stock, alertas e movimento de items

**Funcionalidades**:
- Inventário de artigos
- Stock mínimo/máximo
- Alertas automáticos (crítico, reabastecimento)
- Histórico de transações
- Recebimento de goods (multi-vendor)

---

## 3. Modelo de Dados (Backend - já existe)

### 3.1 Tabelas Essenciais

| Tabela | Campos Chave | Notas |
|---|---|---|
| `supplier` | nome, nuit, telefone, morada | Minimal: sem notificações, sem portal |
| `purchase_order` | numero, status, departamento_id, valor_total | 1 PO = até 3 fornecedores |
| `purchase_order_item` | descricao, quantidade, preco_unitario | Links cotação selecionada |
| `procurement_quotation` | fornecedor_id, file_url, status, valor_total | 1 item = 3 cotações |
| `procurement_quotation_item` | preco_unitario, selecionado | Marca se foi eleito |
| `warehouse_item` | codigo, quantidade_atual, quantidade_minima | Stock atual |
| `warehouse_transaction` | tipo_movimento, quantidade, data | Histórico entradas/saídas |

### 3.2 Arquivo PDF - Campos

Cada Quotation deve ter:
```typescript
{
  file_url: string;           // URL para download/view
  file_name: string;          // Nome original (ex: cotacao_moz_auto.pdf)
  file_size: number;          // Bytes
  file_uploaded_at: Date;     // Quando foi feito upload
  file_uploaded_by: string;   // User ID who uploaded
  arquivo_anterior_url?: string;  // Link versão anterior (audit)
}
```

**Validação**:
- ✅ PDF/Imagem
- ✅ Max 10MB
- ✅ Obrigatório antes de submeter cotação

---

## 4. Frontend: Telas Necessárias

### 4.1 Criar Requisição de Compra

**Rota**: `/procurement/orders/new`

**Formulário**:
```
┌────────────────────────────────────────┐
│ NOVA REQUISIÇÃO DE COMPRA              │
├────────────────────────────────────────┤
│ Departamento:    [Oficina ▼]           │
│ Data Entrega:    [____/____/____]      │
│ Observações:     [________________]    │
│                                        │
│ ITEMS A COMPRAR                        │
│ [+ Adicionar Item]                     │
│ ┌────────────────────────────────────┐ │
│ │ Item 1: Filtro Óleo               │ │
│ │ Qtd: [12] Preço unit: [150 MZN]  │ │
│ │ [🗑️ Remover]                       │ │
│ └────────────────────────────────────┘ │
│                                        │
│ [Salvar Rascunho] [Submeter]           │
└────────────────────────────────────────┘
```

**Backend Call**:
```
POST /procurement/orders
Body: {
  departamento_id: number,
  data_entrega_esperada: Date,
  observacoes: string,
  items: [{
    descricao: string,
    quantidade: number,
    preco_unitario: number,
    iva_aplicado: boolean
  }]
}
```

### 4.2 Adicionar Cotação (Procurement Manager)

**Rota**: `/procurement/orders/:id/quotations/new`

**Formulário**:
```
┌────────────────────────────────────────┐
│ ADICIONAR COTAÇÃO #1                   │
├────────────────────────────────────────┤
│ 👤 FORNECEDOR (Inline entry)           │
│ Nome *         [_______________]       │
│ (Auto-suggest se existe)               │
│ NUIT (opt)     [_______________]       │
│ Telefone *     [_______________]       │
│ Morada *       [_______________]       │
│ Email (opt)    [_______________]       │
│                                        │
│ 📋 DETALHES                            │
│ Moeda          [MZN ▼]                 │
│ Prazo entrega  [3] dias                │
│ Pagamento      [30 Net]                │
│                                        │
│ 📦 ITEMS (auto-preenchido)             │
│ Filtro Óleo: [150 MZN]                 │
│ Filtro Ar:   [145 MZN]                 │
│ Velas:       [50 MZN]                  │
│ TOTAL:        4,825 MZN                │
│                                        │
│ 📄 PDF/Imagem UPLOAD (obrigatório)            │
│ [Drag & drop ou Choose File]           │
│ ✓ cotacao_moz_auto.pdf (245 KB)       │
│                                        │
│ [Cancelar] [Salvar Rascunho] [Enviar] │
└────────────────────────────────────────┘
```

**Backend Call**:
```
POST /procurement/orders/:id/quotations
Content-Type: multipart/form-data
Body: {
  fornecedorNome: string,
  fornecedorTelefone: string,
  fornecedorMorada: string,
  fornecedorNuit?: string,
  moeda: string,
  prazoEntregaDias: number,
  condicoesPagamento: string,
  itens: [...],
  ficheiro: File  // PDF/Imagem
}
```

### 4.3 Comparar & Selecionar Cotações

**Rota**: `/procurement/orders/:id/quotations/select`

**Layout**: Tabela comparativa (3 colunas = 3 fornecedores)

```
┌──────────────────────────────────────────────────────────────┐
│ COMPARAÇÃO DE COTAÇÕES - PO-2026-0001                        │
├──────────────────────────────────────────────────────────────┤
│ ITEM: FILTRO ÓLEO (12 unidades)                              │
│ ┌─────────────────┬─────────────────┬─────────────────┐     │
│ │ Fornecedor A    │ Fornecedor B    │ Fornecedor C    │     │
│ │ Preço: 150 MZN  │ Preço: 145 MZN  │ Preço: 160 MZN  │     │
│ │ Total: 1,800    │ Total: 1,740 ✨ │ Total: 1,920    │     │
│ │ Entrega: 2 dias │ Entrega: 3 dias │ Entrega: 1 dia ⚡     │
│ │ Termos: 30 Net  │ Termos: 15 Net  │ Termos: 7 Net   │     │
│ │                 │                 │                 │     │
│ │ 📄 PDF/Imagem          │ 📄 PDF/Imagem          │ 📄 PDF/Imagem          │     │
│ │ [Ver] [Baixar]  │ [Ver] [Baixar]  │ [Ver] [Baixar]  │     │
│ │                 │                 │                 │     │
│ │ [ SELECIONAR ]  │ [ SELECIONAR ]  │ [ SELECIONAR ]  │     │
│ │                 │                 │                 │     │
│ └─────────────────┴─────────────────┴─────────────────┘     │
│                                                              │
│ [Voltar] [SALVAR SELEÇÃO]                                   │
└──────────────────────────────────────────────────────────────┘
```

**Comportamento**:
- Click [SELECIONAR] marca aquela cotação como escolhida para ese item
- Permite selecionar de **diferentes fornecedores** (mixed)
- Resume total por item + total geral

**Backend Call**:
```
PUT /procurement/orders/:id/quotations/select
Body: {
  selections: [
    { orderItemId: 1, quotationId: 1, quotationItemId: 5 },
    { orderItemId: 2, quotationId: 2, quotationItemId: 9 },
    { orderItemId: 3, quotationId: 3, quotationItemId: 14 }
  ]
}
```

### 4.4 Listar Ordens com Filtros

**Rota**: `/procurement/orders`

```
┌──────────────────────────────────────────────────────────────┐
│ ORDENS DE COMPRA                                             │
├──────────────────────────────────────────────────────────────┤
│ Filtros: [Status ▼] [Departamento ▼] [Data ▼]               │
│                                                              │
│ │ ID        │ Dept.     │ Status        │ Total     │ Ações │
│ ├───────────┼───────────┼───────────────┼───────────┼───────┤
│ │ PO-026-01 │ Oficina   │ ⏳ Aguardando │ 5,000 MZN │ ...   │
│ │           │           │ Cotações (2/3)│          │       │
│ │ PO-026-02 │ Armazém   │ ✅ Aguardando │ 8,500 MZN │ ...   │
│ │           │           │ Aprovação     │          │       │
│ │ PO-026-03 │ Piquete   │ 🔒 Aprovada  │ 3,200 MZN │ ...   │
│ │ PO-026-04 │ Oficina   │ 📦 Recebida  │ 12,000 MZN│ ...   │
│ │ PO-026-05 │ HST       │ 💳 Paga      │ 2,500 MZN │ ...   │
│ └───────────┴───────────┴───────────────┴───────────┴───────┘
```

**Colunas Necessárias**:
- ID da ordem
- Departamento
- Status (com ícone/cor)
- Total
- Ações: Ver detalhes, editar, etc

### 4.5 Armazém - Dashboard & Alertas

**Rota**: `/warehouse`

```
┌──────────────────────────────────────────────────────────────┐
│ ARMAZÉM - VISÃO GERAL                                        │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│ 🔴 ALERTAS (5)                                               │
│ │ Filtro Óleo: STOCK CRÍTICO (5 unidades, mín: 20)         │
│ │ Óleo Motor: REABASTECIMENTO NECESSÁRIO                    │
│ │ Velas: ACIMA MÁXIMO (150 unidades, máx: 100)             │
│                                                              │
│ 📊 STOCK ATUAL                                               │
│ │ Código    │ Nome          │ Qtd   │ Min/Máx  │ Status    │
│ ├───────────┼───────────────┼───────┼──────────┼──────────┤
│ │ FIL-001   │ Filtro Óleo   │ 5     │ 20/100   │ 🔴 Crítico│
│ │ FIL-002   │ Filtro Ar     │ 45    │ 15/60    │ 🟢 OK     │
│ │ SPARK-01  │ Velas         │ 150   │ 5/30     │ 🟡 Alto   │
│ │ COMB-100  │ Diesel        │ 2,500 │ 1000/5k  │ 🟢 OK     │
│ │ OLEO-SAE  │ Óleo Motor    │ 75    │ 50/200   │ 🟢 OK     │
│ └───────────┴───────────────┴───────┴──────────┴──────────┘
│                                                              │
│ 📋 ÚLTIMAS TRANSAÇÕES                                       │
│ │ Data      │ Tipo       │ Artigo     │ Qtd │ Referência   │
│ ├───────────┼────────────┼────────────┼─────┼──────────────┤
│ │ 2026-06-01│ ENTRADA    │ FIL-001    │ 20  │ PO-026-0001  │
│ │ 2026-06-01│ SAÍDA      │ SPARK-01   │ 5   │ REQ-INT-045  │
│ └───────────┴────────────┴────────────┴─────┴──────────────┘
└──────────────────────────────────────────────────────────────┘
```

---

## 5. API Endpoints para Frontend

### 5.1 Purchase Orders

```
GET    /procurement/orders                      # Listar com filtros
GET    /procurement/orders/:id                  # Detalhes 1 ordem
POST   /procurement/orders                      # Criar nova
PUT    /procurement/orders/:id                  # Atualizar (draft)
PUT    /procurement/orders/:id/submit           # Submeter a Procurement
DELETE /procurement/orders/:id/items/:itemId    # Remove item (draft)
```

### 5.2 Quotations

```
POST   /procurement/orders/:id/quotations                # Criar + upload PDF/Imagem
GET    /procurement/orders/:id/quotations                # Listar 3
GET    /procurement/orders/:id/quotations/:qid/file     # Download PDF/Imagem
PUT    /procurement/orders/:id/quotations/:qid/file     # Replace PDF/Imagem
PUT    /procurement/orders/:id/quotations/select        # Mixed selection
```

### 5.3 Approvals

```
PUT    /procurement/orders/:id/approve/procurement      # Manager aprova
PUT    /procurement/orders/:id/approve/admin            # Admin aprova budget
PUT    /procurement/orders/:id/approve/accounting       # Accounting aprova
PUT    /procurement/orders/:id/reject                   # Rejeita (qualquer stage)
```

### 5.4 Warehouse

```
GET    /warehouse/items                   # Listar artigos
GET    /warehouse/items/:id                # Detalhes + histórico
GET    /warehouse/alerts                   # Alertas ativos
POST   /warehouse/transactions              # Registrar movimento
```

---

## 6. Validações & Regras de Negócio

### 6.1 Validação de Ordem

- ✅ Mínimo 1 item
- ✅ Todos items com quantidade > 0
- ✅ Preço unitário > 0
- ✅ Departamento válido
- ✅ Data entrega >= hoje

### 6.2 Validação de Cotação

- ✅ Fornecedor obrigatório
- ✅ Telefone obrigatório
- ✅ Morada obrigatória
- ✅ NUIT opcional
- ✅ Prazo entrega > 0
- ✅ **PDF/Imagem obrigatório** (max 10MB, PDF/Imagem)
- ✅ Todos os items da ordem cotados

### 6.3 Validação de Seleção Mista

- ✅ Cada item da ordem tem uma cotação selecionada
- ✅ Cotação selecionada é de uma das 3 válidas
- ✅ Ordem tem exatamente 3 cotações antes de aprovar

### 6.4 Validação de Armazém

- ✅ Stock não pode ser negativo
- ✅ Atualizar mínimo/máximo apenas por admin
- ✅ Alertas gerados automaticamente (não editar)

---

## 7. Access Control (Roles)

| Ação | Qualquer Um | Proc. Mgr | Admin | Conta | Warehouse |
|---|---|---|---|---|---|
| Criar PO | ✅ | ✅ | - | - | - |
| Editar PO (draft) | ✅own | ✅all | - | - | - |
| Submeter | ✅own | ✅all | - | - | - |
| Adicionar cotações | - | ✅ | - | - | - |
| Upload PDF/Imagem | - | ✅ | - | - | - |
| Comparar cotações | - | ✅ | ✅ | ✅ | - |
| Selecionar items | - | ✅ | - | - | - |
| Aprovar Proc. | - | ✅ | - | - | - |
| Aprovar Admin | - | - | ✅ | - | - |
| Aprovar Conta. | - | - | - | ✅ | - |
| Receber goods | - | - | - | - | ✅ |
| Ver PDFs/Imagem | All access | - | - | - | - |
| Download PDF/Imagem | All access | - | - | - | - |

---

## 8. Fornecedores: Dados Apenas (Sem Ações)

### ❌ O que NÃO fazer

- ❌ Não enviar notificações a fornecedores
- ❌ Não criar portal de fornecedor
- ❌ Não gerenciar ativação/status de fornecedor
- ❌ Não comunicar com fornecedor via sistema
- ❌ Não criar contas de usuário para fornecedores

### ✅ O que sim

- ✅ Armazenar: nome, telefone, morada, NUIT
- ✅ Reutilizar fornecedor se existir
- ✅ Marcar como inativo (admin)
- ✅ Guardar histórico (nunca deletar)

---

## 9. Checklist de Implementação Frontend

### Phase 1: Requisição de Compra
- [ ] Tela criar PO
- [ ] Formulário com items dinâmicos
- [ ] Validação de campos
- [ ] Save rascunho
- [ ] Submeter a Procurement

### Phase 2: Cotações (Procurement Manager)
- [ ] Tela adicionar cotação
- [ ] Form fornecedor inline
- [ ] Upload PDF (validação)/Imagem
- [ ] Preview PDF/Imagem
- [ ] Listar 3 cotações

### Phase 3: Seleção Mista
- [ ] Tela comparação (3 colunas)
- [ ] Botões selecionar por item
- [ ] Cálculo total automático
- [ ] Salvar seleção

### Phase 4: Aprovações
- [ ] Views para cada aprovador
- [ ] Botões aprovar/rejeitar
- [ ] Comentários (opcional)
- [ ] Histórico de aprovações

### Phase 5: Armazém
- [ ] Dashboard com alertas
- [ ] Lista stock atual
- [ ] Histórico transações
- [ ] Registrar recebimento

---

## 10. Status & Próximos Passos

**Banco de Dados**: ✅ PRONTO  
`PROCUREMENT_SETUP_PT.md` - Setup rápido (<5 min)

**Especificação**: ✅ COMPLETO  
Este documento + endpoints

**Frontend**: 🎨 INICIAR AGORA  
Use tabelas de dados real para testar

---

**Última Atualização**: 2026-06-01  
**Versão**: 1.0  
**Mantido por**: Frontend Team
