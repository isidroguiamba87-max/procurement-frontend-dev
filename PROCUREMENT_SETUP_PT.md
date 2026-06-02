# 🚀 Setup Rápido: Procurement & Warehouse

**Objetivo**: Ter banco de dados local rodando em <5 minutos. Desafio restante: apenas frontend.

---

## 1️⃣ Setup do Banco de Dados (2 minutos)

### Pré-requisitos
- Docker e Docker Compose instalados
- Terminal/CLI aberto no diretório do projeto

### Passo 1: Iniciar PostgreSQL Local

```bash
# Usar o docker compose existente ou criar rapidamente:
docker run -d \
  --name igo-postgres \
  -e POSTGRES_USER=igo_user \
  -e POSTGRES_PASSWORD=igo_pass \
  -e POSTGRES_DB=igo_platform \
  -p 5432:5432 \
  -v igo_postgres_data:/var/lib/postgresql/data \
  postgres:16-alpine

# Verificar se está rodando
docker ps | grep igo-postgres
```

### Passo 2: Configurar .env Local

```bash
# Criar arquivo .env.local na raiz do projeto
cat > .env.local << 'EOF'
# DATABASE
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=igo_user
DB_PASSWORD=igo_pass
DB_NAME=igo_platform

# APP
NODE_ENV=development
PORT=3000
LOG_LEVEL=debug
EOF
```

### Passo 3: Rodar Migrations

```bash
# Instalar dependências (se não feito)
npm install

# Executar migrations
npm run typeorm migration:run

# Verificar se OK
echo "✅ Banco pronto!"
```

---

## 2️⃣ Estrutura de Dados - SQL Direto

### Se preferir rodar SQL manualmente:

```bash
# Acessar PostgreSQL
docker exec -it igo-postgres psql -U igo_user -d igo_platform

# Colar scripts abaixo...
```

### Tabelas Principais (SQL)

```sql
-- =====================================================
-- PROCUREMENT & WAREHOUSE - TABELAS ESSENCIAIS
-- =====================================================

-- Fornecedores (Suppliers) - MINIMAL DATA ONLY
CREATE TABLE IF NOT EXISTS supplier (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  nuit VARCHAR(11),                    -- NUIT Moçambique (opcional)
  telefone VARCHAR(20) NOT NULL,
  morada VARCHAR(255) NOT NULL,
  email VARCHAR(150),
  contato_principal VARCHAR(100),
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Órdenes de Compra (Purchase Orders)
CREATE TABLE IF NOT EXISTS purchase_order (
  id SERIAL PRIMARY KEY,
  numero VARCHAR(50) UNIQUE NOT NULL,  -- PO-YYYY-0001
  departamento_id INT,
  status VARCHAR(50) DEFAULT 'RASCUNHO', -- RASCUNHO|SUBMETIDA|AGUARDANDO_COTACOES|APROVADA_PROCUREMENT|APROVADA_ADMIN|APROVADA_CONTABILIDADE|ENVIADA|PARCIALMENTE_RECEBIDA|RECEBIDA|PAGO|CANCELADA
  requisitante_id INT,
  data_requisicao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  data_entrega_esperada DATE,
  observacoes TEXT,
  fornecedor_id INT,                   -- NULL se múltiplos fornecedores
  fornecedores_ids JSON,               -- Array de IDs se mixed-vendor
  valor_total DECIMAL(12,2),
  moeda VARCHAR(3) DEFAULT 'MZN',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (fornecedor_id) REFERENCES supplier(id)
);

-- Items da Ordem de Compra
CREATE TABLE IF NOT EXISTS purchase_order_item (
  id SERIAL PRIMARY KEY,
  ordem_id INT NOT NULL,
  codigo_item VARCHAR(50),
  descricao VARCHAR(255) NOT NULL,
  quantidade INT NOT NULL,
  quantidade_recebida INT DEFAULT 0,
  preco_unitario DECIMAL(10,2) NOT NULL,
  total_linha DECIMAL(12,2),
  iva_aplicado BOOLEAN DEFAULT false,
  iva_percentagem DECIMAL(5,2),
  
  -- Rastreio de cotação selecionada
  cotacao_id INT,
  cotacao_item_id INT,
  
  status VARCHAR(50) DEFAULT 'PENDENTE', -- PENDENTE|PARCIALMENTE_RECEBIDA|RECEBIDA|CANCELADA
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ordem_id) REFERENCES purchase_order(id) ON DELETE CASCADE
);

-- Cotações (Quotations) - 3 obrigatórias por ordem
CREATE TABLE IF NOT EXISTS procurement_quotation (
  id SERIAL PRIMARY KEY,
  ordem_id INT NOT NULL,
  fornecedor_id INT NOT NULL,
  
  -- Detalhes da cotação
  moeda VARCHAR(3) DEFAULT 'MZN',
  prazo_entrega_dias INT,
  condicoes_pagamento VARCHAR(100),
  observacoes TEXT,
  
  -- Arquivo PDF (NEW)
  file_url VARCHAR(500),
  file_name VARCHAR(255),
  file_size INT,                       -- Tamanho em bytes
  file_mime_type VARCHAR(50),          -- application/pdf
  file_uploaded_at TIMESTAMP,
  file_uploaded_by INT,
  
  status VARCHAR(50) DEFAULT 'PENDENTE', -- PENDENTE|VALIDADA|SELECIONADA|REJEITADA
  valor_total DECIMAL(12,2),
  
  -- Histórico de arquivo
  arquivo_anterior_url VARCHAR(500),
  arquivo_substituido_em TIMESTAMP,
  arquivo_substituido_por INT,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ordem_id) REFERENCES purchase_order(id) ON DELETE CASCADE,
  FOREIGN KEY (fornecedor_id) REFERENCES supplier(id)
);

-- Items da Cotação
CREATE TABLE IF NOT EXISTS procurement_quotation_item (
  id SERIAL PRIMARY KEY,
  cotacao_id INT NOT NULL,
  ordem_item_id INT,
  
  descricao VARCHAR(255),
  quantidade INT,
  preco_unitario DECIMAL(10,2),
  total_linha DECIMAL(12,2),
  iva_aplicado BOOLEAN DEFAULT false,
  iva_percentagem DECIMAL(5,2),
  
  selecionado BOOLEAN DEFAULT false,   -- Foi este item selecionado?
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (cotacao_id) REFERENCES procurement_quotation(id) ON DELETE CASCADE,
  FOREIGN KEY (ordem_item_id) REFERENCES purchase_order_item(id)
);

-- Opcional: Histórico de Arquivos (Audit Trail)
CREATE TABLE IF NOT EXISTS procurement_quotation_file (
  id SERIAL PRIMARY KEY,
  cotacao_id INT NOT NULL,
  file_name VARCHAR(255),
  file_url VARCHAR(500),
  file_size INT,
  mime_type VARCHAR(50),
  uploaded_by INT,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  replaced_at TIMESTAMP,
  replaced_by INT,
  deleted_at TIMESTAMP,
  deleted_by INT,
  notes TEXT,
  FOREIGN KEY (cotacao_id) REFERENCES procurement_quotation(id) ON DELETE CASCADE
);

-- Pagamentos
CREATE TABLE IF NOT EXISTS procurement_payment (
  id SERIAL PRIMARY KEY,
  ordem_id INT NOT NULL,
  fornecedor_id INT NOT NULL,
  referencia_fatura VARCHAR(50),
  valor DECIMAL(12,2),
  data_pagamento DATE,
  metodo_pagamento VARCHAR(50), -- TRANSFERENCIA|CHEQUE|DINHEIRO
  status VARCHAR(50) DEFAULT 'PENDENTE', -- PENDENTE|PROCESSADO|CANCELADO
  observacoes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ordem_id) REFERENCES purchase_order(id),
  FOREIGN KEY (fornecedor_id) REFERENCES supplier(id)
);

-- Armazém: Artigos/Produtos
CREATE TABLE IF NOT EXISTS warehouse_item (
  id SERIAL PRIMARY KEY,
  codigo VARCHAR(50) UNIQUE NOT NULL,
  nome VARCHAR(255) NOT NULL,
  descricao TEXT,
  categoria VARCHAR(100),
  quantidade_atual INT DEFAULT 0,
  quantidade_minima INT,
  quantidade_maxima INT,
  preco_unitario DECIMAL(10,2),
  unidade_medida VARCHAR(20),          -- unidade|litro|kg|etc
  localizacao_armazem VARCHAR(100),
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Transações de Armazém
CREATE TABLE IF NOT EXISTS warehouse_transaction (
  id SERIAL PRIMARY KEY,
  artigo_id INT NOT NULL,
  tipo_movimento VARCHAR(50),          -- ENTRADA|SAIDA|AJUSTE|TRANSFERENCIA
  quantidade INT,
  data_movimento TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  referencia_documento VARCHAR(100),   -- Numero PO, requisição interna, etc
  usuario_id INT,
  observacoes TEXT,
  FOREIGN KEY (artigo_id) REFERENCES warehouse_item(id)
);

-- Alertas de Armazém
CREATE TABLE IF NOT EXISTS warehouse_alert (
  id SERIAL PRIMARY KEY,
  artigo_id INT NOT NULL,
  tipo_alerta VARCHAR(50),             -- STOCK_CRITICO|STOCK_MAXIMO|REABASTECIMENTO_NECESSARIO
  status VARCHAR(50) DEFAULT 'ATIVO',
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  data_resolucao TIMESTAMP,
  FOREIGN KEY (artigo_id) REFERENCES warehouse_item(id)
);

-- Índices para Performance
CREATE INDEX idx_order_status ON purchase_order(status);
CREATE INDEX idx_order_departamento ON purchase_order(departamento_id);
CREATE INDEX idx_quotation_ordem ON procurement_quotation(ordem_id);
CREATE INDEX idx_quotation_status ON procurement_quotation(status);
CREATE INDEX idx_quotation_item_selecionado ON procurement_quotation_item(selecionado);
CREATE INDEX idx_warehouse_codigo ON warehouse_item(codigo);
CREATE INDEX idx_warehouse_qtd ON warehouse_item(quantidade_atual);

-- Triggers para updated_at automático
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_purchase_order_updated_at
BEFORE UPDATE ON purchase_order
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_procurement_quotation_updated_at
BEFORE UPDATE ON procurement_quotation
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_warehouse_item_updated_at
BEFORE UPDATE ON warehouse_item
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();
```

---

## 3️⃣ Dados de Teste (Seed Data)

```sql
-- =====================================================
-- DADOS DE TESTE - COPIAR E EXECUTAR
-- =====================================================

-- Inserir fornecedores de teste
INSERT INTO supplier (nome, nuit, telefone, morada, email, contato_principal, ativo) VALUES
('Moz Auto Peças Lda', '400123456', '+258 84 123 4567', 'Av. Guerra Popular, 100, Maputo', 'contato@mozauto.mz', 'João Silva', true),
('Pneus & Suspensão', '400234567', '+258 82 234 5678', 'Rua da Indústria, 50, Maputo', 'vendas@pneumaticos.mz', 'Maria Costa', true),
('Combustíveis Premium', '400345678', '+258 87 345 6789', 'Zona Industrial, Matola', 'admin@combustivel.mz', 'Pedro Mabote', true),
('Equipamentos Industriais', '400456789', '+258 84 456 7890', 'Porto de Maputo, Navio', 'export@industrial.mz', NULL, true),
('Fornecedor Local (NUIT não obrigatório)', NULL, '+258 82 500 0000', 'Mercado Municipal, Inhambane', NULL, 'Zé da Loja', true);

-- Inserir artigos de armazém
INSERT INTO warehouse_item (codigo, nome, descricao, categoria, quantidade_minima, quantidade_maxima, unidade_medida, preco_unitario) VALUES
('FIL-001', 'Filtro de Óleo', 'Filtro de óleo para motores diesel', 'Filtros', 20, 100, 'unidade', 150.00),
('FIL-002', 'Filtro de Ar', 'Filtro de ar primário', 'Filtros', 15, 60, 'unidade', 145.00),
('SPARK-01', 'Velas de Ignição', 'Kit com 8 velas de ignição', 'Componentes', 5, 30, 'unidade', 50.00),
('COMB-100', 'Diesel 2D', 'Combustível diesel para frotas', 'Combustível', 1000, 5000, 'litro', 10.50),
('OLEO-SAE40', 'Óleo Motor SAE 40', 'Óleo mineral SAE 40 para motores', 'Óleos', 50, 200, 'litro', 25.00);

-- Inserir ordem de compra de teste
INSERT INTO purchase_order (numero, departamento_id, status, requisitante_id, data_entrega_esperada, valor_total, moeda) VALUES
('PO-2026-0001', 1, 'AGUARDANDO_COTACOES', 10, '2026-06-15', 0, 'MZN');

-- Inserir items da ordem
INSERT INTO purchase_order_item (ordem_id, codigo_item, descricao, quantidade, preco_unitario, iva_aplicado, iva_percentagem, status) VALUES
(1, 'FIL-001', 'Filtro de Óleo', 12, 150.00, true, 16, 'PENDENTE'),
(1, 'FIL-002', 'Filtro de Ar', 8, 145.00, true, 16, 'PENDENTE'),
(1, 'SPARK-01', 'Velas de Ignição', 24, 50.00, true, 16, 'PENDENTE');

-- Inserir cotações de teste (3 obrigatórias)
INSERT INTO procurement_quotation (ordem_id, fornecedor_id, moeda, prazo_entrega_dias, condicoes_pagamento, valor_total, status) VALUES
(1, 1, 'MZN', 2, '30 Net', 4825.00, 'VALIDADA'),   -- Moz Auto Peças
(1, 2, 'MZN', 3, '15 Net', 4650.00, 'VALIDADA'),   -- Pneus & Suspensão
(1, 3, 'MZN', 1, '7 Net', 5100.00, 'VALIDADA');    -- Combustíveis Premium

-- Inserir items das cotações
INSERT INTO procurement_quotation_item (cotacao_id, ordem_item_id, descricao, quantidade, preco_unitario, iva_aplicado, iva_percentagem) VALUES
-- Cotação 1 (Moz Auto Peças)
(1, 1, 'Filtro de Óleo (marca A)', 12, 150.00, true, 16),
(1, 2, 'Filtro de Ar (marca A)', 8, 145.00, true, 16),
(1, 3, 'Velas de Ignição (kit)', 24, 50.00, true, 16),

-- Cotação 2 (Pneus & Suspensão) - MAIS BARATO
(2, 1, 'Filtro de Óleo (marca B)', 12, 145.00, true, 16),
(2, 2, 'Filtro de Ar (marca B)', 8, 140.00, true, 16),
(2, 3, 'Velas de Ignição (kit premium)', 24, 52.50, true, 16),

-- Cotação 3 (Combustíveis Premium) - DELIVERY RÁPIDO
(3, 1, 'Filtro de Óleo (marca C premium)', 12, 160.00, true, 16),
(3, 2, 'Filtro de Ar (marca C premium)', 8, 155.00, true, 16),
(3, 3, 'Velas de Ignição (kit premium plus)', 24, 55.00, true, 16);
```

---

## 4️⃣ Validações de Dados (Checklist)

Executar depois de inserir dados:

```sql
-- Verificar dados inseridos
SELECT COUNT(*) as total_fornecedores FROM supplier;
SELECT COUNT(*) as total_ordenes FROM purchase_order;
SELECT COUNT(*) as total_cotacoes FROM procurement_quotation;
SELECT COUNT(*) as total_artigos_armazem FROM warehouse_item;

-- Verificar que 3 cotações existem para a ordem 1
SELECT COUNT(*) as cotacoes_ordem_1 
FROM procurement_quotation 
WHERE ordem_id = 1;

-- Verificar estrutura de items mistos (mixed-vendor)
SELECT 
  poi.id as item_id,
  poi.descricao,
  pq.fornecedor_id,
  s.nome as fornecedor,
  pqi.preco_unitario
FROM purchase_order_item poi
LEFT JOIN procurement_quotation_item pqi ON poi.id = pqi.ordem_item_id
LEFT JOIN procurement_quotation pq ON pqi.cotacao_id = pq.id
LEFT JOIN supplier s ON pq.fornecedor_id = s.id
WHERE poi.ordem_id = 1
ORDER BY poi.id, s.nome;
```

---

## 5️⃣ Checklist: Banco Pronto ✅

- [ ] Docker Postgres rodando (`docker ps`)
- [ ] Database `igo_platform` criado
- [ ] Tabelas criadas (supplier, purchase_order, procurement_quotation, etc)
- [ ] Dados de teste inseridos
- [ ] Validação SQL executada com sucesso
- [ ] .env.local configurado

**Resultado**: Banco totalmente funcional com dados de teste para frontend trabalhar!

---

## 6️⃣ Limpar/Resetar (Se Necessário)

```bash
# Para resetar tudo e começar de novo:
docker stop igo-postgres
docker rm igo-postgres
docker volume rm igo_postgres_data

# Depois rodar o docker run novamente (passo 1)
```

---

## 7️⃣ Próximos Passos: Apenas Frontend! 🎨

Banco pronto ✅

Agora pode focar em:
- [ ] Criar componentes de formulário (Requisição de Compra)
- [ ] Listar Órdenes com filtros
- [ ] Modal de entrada de cotações (com upload PDF)
- [ ] Tela de comparação de cotações (side-by-side)
- [ ] Seleção mista de vendors
- [ ] Fluxo de aprovações
- [ ] Dashboard de armazém

**API Endpoints** para consumir estão documentados em `frontend-smartbp.md`

---

## 8️⃣ Troubleshooting Rápido

| Problema | Solução |
|---|---|
| `connection refused` | Verificar `docker ps`, rodar docker run novamente |
| `NUIT inválido` | Deixar NULL (opcional), padrão é 11 dígitos |
| `Foreign key constraint` | Inserir suppliers ANTES das orders |
| `Arquivo PDF null` | OK por enquanto (será preenchido pelo frontend) |
| `Banco vazio` | Rodar seed data (seção 3) |

---

**Status**: 🟢 PRONTO PARA FRONTEND DEVELOPMENT

Tempo de setup: ~3 minutos  
Próximo: Começar components React/Vue/Angular

Documentação em: `frontend-smartbp.md` (Português também)
