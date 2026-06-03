# Requirements Document

## Introduction

Este documento define os requisitos do frontend React para o sistema de **Procurement & Warehouse**. O sistema permite que qualquer departamento crie requisições de compra (Purchase Orders), que o Procurement Manager recolha obrigatoriamente três cotações de fornecedores distintos com anexo PDF/Imagem, compare e selecione itens por item (seleção mista de fornecedores), e que Admins e Contabilidade aprovem. O Armazém regista a receção de mercadorias e mantém o stock atualizado.

O frontend consome uma API REST existente (Express.js + PostgreSQL) em `http://localhost:3001` e é construído com React + Vite, React Router v6, TanStack Query e Tailwind CSS.

---

## Glossary

- **Sistema**: O frontend React do Procurement & Warehouse.
- **API**: O servidor backend Express.js em `http://localhost:3001`.
- **PO**: Documento formal de pedido de compra (Purchase Order / Ordem de Compra) criado por um departamento.
- **Rascunho**: Estado inicial de uma PO antes de ser submetida.
- **Cotação**: Proposta de preço enviada por um fornecedor para uma PO, incluindo obrigatoriamente um ficheiro PDF ou imagem.
- **Fornecedor**: Entidade externa que submete cotações. Campos: nome, telefone, morada (obrigatórios), NUIT e email (opcionais).
- **Selecao_Mista**: Capacidade de selecionar itens de cotações de fornecedores diferentes dentro da mesma PO.
- **Procurement_Manager**: Utilizador responsável por recolher cotações, fazer a seleção mista e aprovar ao nível de procurement.
- **Admin**: Utilizador responsável pela aprovação de budget.
- **Contabilidade**: Utilizador responsável pela aprovação de pagamento.
- **Armazem**: Utilizador responsável pela receção de mercadorias e atualização de stock.
- **Stock_Critico**: Estado em que a quantidade atual de um artigo é inferior à quantidade mínima definida.
- **TanStack_Query**: Biblioteca de gestão de estado assíncrono usada para todas as chamadas à API.
- **React_Router**: Biblioteca de roteamento v6 usada para navegação entre ecrãs.
- **Multipart_Form**: Formato de submissão de formulários HTTP que suporta upload de ficheiros.

---

## Requirements

### Requirement 1: Navegação e Estrutura da Aplicação

**User Story:** Como utilizador do sistema, quero uma navegação clara e consistente, para que possa aceder rapidamente a qualquer módulo sem me perder.

#### Acceptance Criteria

1. THE Sistema SHALL disponibilizar um layout com barra de navegação persistente em todas as páginas autenticadas.
2. THE Sistema SHALL apresentar as rotas: `/procurement/orders`, `/procurement/orders/new`, `/procurement/orders/:id`, `/procurement/orders/:id/quotations/new`, `/procurement/orders/:id/quotations/select`, `/warehouse`.
3. WHEN o utilizador navega para uma rota inexistente, THE Sistema SHALL apresentar uma página de erro 404 com ligação para a página inicial.
4. WHEN uma chamada à API retorna um erro HTTP 5xx, THE Sistema SHALL apresentar uma mensagem de erro legível ao utilizador sem mostrar detalhes técnicos (stack traces, URLs de endpoint ou objetos de erro raw) em nenhuma parte da interface; WHEN uma chamada à API retorna um erro HTTP 4xx inesperado (não previsto pelo fluxo normal), THE Sistema SHALL apresentar a mensagem de erro devolvida pela API sem mostrar detalhes técnicos.
5. WHILE uma chamada à API estiver em curso, THE Sistema SHALL apresentar indicadores de carregamento (skeleton ou spinner, conforme definido no Requirement 11).

---

### Requirement 2: Listagem de Ordens de Compra

**User Story:** Como utilizador, quero ver todas as ordens de compra com filtros por estado e departamento, para que possa encontrar rapidamente as ordens relevantes.

#### Acceptance Criteria

1. WHEN o utilizador acede a `/procurement/orders`, THE Sistema SHALL carregar e apresentar as ordens de compra provenientes de `GET /procurement/orders` ordenadas por data de criação descendente.
2. THE Sistema SHALL apresentar por cada ordem: número da PO, departamento, estado com cor e ícone distintivos, valor total e ações contextualmente disponíveis de acordo com o estado da ordem.
3. WHEN o utilizador seleciona um filtro de estado, THE Sistema SHALL enviar o parâmetro `status` à API e atualizar a lista apresentada.
4. WHEN o utilizador seleciona um filtro de departamento, THE Sistema SHALL enviar o parâmetro `departamento_id` à API e atualizar a lista apresentada.
5. WHEN o utilizador clica numa ordem, THE Sistema SHALL navegar para a página de detalhe dessa ordem.
6. WHILE o estado de uma ordem for `AGUARDANDO_COTACOES`, THE Sistema SHALL apresentar o progresso de cotações no formato `(N/3)`; WHEN o estado transita para `AGUARDANDO_COTACOES`, THE Sistema SHALL inicializar o progresso com `(0/3)`.
7. WHEN a lista de ordens estiver vazia após aplicar filtros, THE Sistema SHALL apresentar uma mensagem informativa indicando que não existem resultados.
8. WHEN `GET /procurement/orders` falhar, THE Sistema SHALL apresentar uma mensagem de erro com botão "Tentar novamente".
9. WHEN múltiplos filtros estiverem ativos, THE Sistema SHALL enviar todos os parâmetros ativos em simultâneo na mesma chamada à API.

---

### Requirement 3: Criar Requisição de Compra

**User Story:** Como colaborador de qualquer departamento, quero criar uma requisição de compra com múltiplos itens, para que o Procurement possa iniciar o processo de aquisição.

#### Acceptance Criteria

1. WHEN o utilizador acede a `/procurement/orders/new`, THE Sistema SHALL apresentar um formulário com campos: departamento (seletor carregado via API), data de entrega esperada, observações e lista de itens.
2. THE Sistema SHALL permitir adicionar dinamicamente itens ao formulário, sendo cada item composto por: descrição (obrigatório, máx. 255 caracteres), código do item (opcional), quantidade (obrigatório, inteiro > 0), preço unitário (obrigatório, > 0), IVA aplicado (booleano) e percentagem de IVA (visível e obrigatória apenas quando IVA aplicado = true, valor entre 0 e 100).
3. THE Sistema SHALL permitir remover qualquer item da lista desde que reste pelo menos um item; WHEN a lista contém apenas um item, THE Sistema SHALL tratar a ação de remover como uma operação sem efeito (no-op).
4. WHEN o utilizador clica em "Salvar Rascunho" e o formulário tiver pelo menos um item válido, THE Sistema SHALL enviar `POST /procurement/orders` com estado `RASCUNHO` e apresentar confirmação de sucesso.
5. WHEN o utilizador clica em "Submeter" e todas as validações passarem, THE Sistema SHALL primeiro guardar a ordem via `POST /procurement/orders` e depois chamar `PUT /procurement/orders/:id/submit`, transitando o estado para `AGUARDANDO_COTACOES`.
6. IF o formulário for submetido sem pelo menos um item, THEN THE Sistema SHALL apresentar uma mensagem de validação a impedir o envio.
7. IF um item tiver quantidade igual a zero ou inferior, THEN THE Sistema SHALL apresentar uma mensagem de validação a impedir o envio.
8. IF um item tiver preço unitário igual a zero ou inferior, THEN THE Sistema SHALL apresentar uma mensagem de validação a impedir o envio.
9. IF a data de entrega esperada for anterior à data atual, THEN THE Sistema SHALL apresentar uma mensagem de validação a impedir o envio.
10. THE Sistema SHALL calcular e apresentar em tempo real o total da linha (quantidade × preço unitário, excluindo IVA) e o total geral de todos os itens; o valor de IVA SHALL ser apresentado separadamente quando aplicável.
11. WHEN a criação ou submissão for bem-sucedida, THE Sistema SHALL redirecionar o utilizador para a página de detalhe da ordem criada.
12. WHEN `POST /procurement/orders` ou `PUT /procurement/orders/:id/submit` falhar, THE Sistema SHALL apresentar a mensagem de erro devolvida pela API sem redirecionar o utilizador.

---

### Requirement 4: Detalhe de Ordem de Compra

**User Story:** Como utilizador, quero ver todos os detalhes de uma ordem de compra, para que possa acompanhar o seu progresso e tomar as ações necessárias.

#### Acceptance Criteria

1. WHEN o utilizador acede a `/procurement/orders/:id`, THE Sistema SHALL carregar os dados da ordem via `GET /procurement/orders/:id` incluindo os seus itens e cotações.
2. THE Sistema SHALL apresentar o estado atual da ordem com destaque visual (estado ativo distinguido dos restantes) e a progressão completa dos estados do ciclo de vida da PO em ordem sequencial.
3. THE Sistema SHALL apresentar a lista de itens da ordem com quantidades, preços e totais.
4. THE Sistema SHALL apresentar as cotações existentes com o nome do fornecedor, valor total e indicador de ficheiro anexado.
5. WHEN o estado da ordem for `RASCUNHO`, THE Sistema SHALL apresentar o botão "Editar" e o botão "Submeter".
6. WHEN o estado for `AGUARDANDO_COTACOES` e existirem menos de 3 cotações, THE Sistema SHALL apresentar o botão "Adicionar Cotação" e indicar quantas cotações faltam no formato "(3 − número atual de cotações) cotação(ões) em falta".
7. WHEN o estado for `AGUARDANDO_COTACOES` e existirem exatamente 3 cotações, THE Sistema SHALL apresentar o botão "Comparar e Selecionar Cotações".
8. WHEN o estado for `APROVADA_PROCUREMENT`, THE Sistema SHALL apresentar o botão "Aprovar (Admin)".
9. WHEN o estado for `APROVADA_ADMIN`, THE Sistema SHALL apresentar o botão "Aprovar (Contabilidade)".
10. WHEN o estado for `APROVADA_CONTABILIDADE`, `ENVIADA` ou `PARCIALMENTE_RECEBIDA`, THE Sistema SHALL apresentar o botão "Registar Receção".
11. WHEN o estado for `SUBMETIDA`, `RECEBIDA`, `PAGO` ou `FECHADA`, THE Sistema SHALL apresentar a página em modo de visualização apenas, sem botões de ação.
12. IF o identificador da ordem não existir na API (resposta 404), THEN THE Sistema SHALL apresentar uma mensagem de erro 404 e uma ligação para voltar à lista, ocultando todos os detalhes da ordem e os botões de ação.
13. WHEN `GET /procurement/orders/:id` falhar com erro que não seja 404, THE Sistema SHALL apresentar uma mensagem de erro com botão "Tentar novamente".

---

### Requirement 5: Adicionar Cotação

**User Story:** Como Procurement_Manager, quero adicionar uma cotação com dados do fornecedor e um ficheiro PDF ou imagem obrigatório, para que a seleção possa ser feita com base em propostas verificáveis.

#### Acceptance Criteria

1. WHEN o utilizador acede a `/procurement/orders/:id/quotations/new`, THE Sistema SHALL apresentar um formulário com secção de fornecedor (nome, NUIT, telefone, morada, email), secção de detalhes (moeda, prazo de entrega em dias, condições de pagamento, observações) e secção de preços por item.
2. WHEN o utilizador acede ao formulário, THE Sistema SHALL pré-popular a secção de itens com os itens da ordem, permitindo ao utilizador preencher o preço unitário (entre 0.01 e 999,999,999.99), IVA e quantidade cotada para cada item.
3. WHEN o utilizador arrasta um ficheiro para a área de upload OU clica na área de upload, THE Sistema SHALL apresentar a área de upload com suporte a arrastar-e-largar e seleção manual via diálogo do sistema.
4. IF o utilizador tentar submeter o formulário sem ficheiro anexado, THEN THE Sistema SHALL apresentar uma mensagem de validação a impedir o envio.
5. IF o ficheiro selecionado não for do tipo PDF ou imagem (JPEG, PNG, GIF, WebP), THEN THE Sistema SHALL apresentar uma mensagem de erro e rejeitar o ficheiro.
6. IF o ficheiro selecionado exceder 10 MB, THEN THE Sistema SHALL apresentar uma mensagem de erro indicando o limite máximo e rejeitar o ficheiro.
7. WHEN o ficheiro é aceite, THE Sistema SHALL apresentar o nome do ficheiro, o tamanho formatado e um ícone PDF ou pré-visualização de imagem consoante o tipo.
8. WHEN o utilizador digita 2 ou mais caracteres no campo nome do fornecedor e o campo perde foco, IF um fornecedor com nome correspondente existir no sistema, THEN THE Sistema SHALL sugerir o preenchimento automático dos restantes campos do fornecedor.
9. WHEN o formulário é submetido com todos os campos obrigatórios válidos e ficheiro presente, THE Sistema SHALL enviar `POST /procurement/orders/:id/quotations` com `Content-Type: multipart/form-data` incluindo o ficheiro no campo `ficheiro`.
10. IF o formulário for submetido sem nome do fornecedor, telefone ou morada, THEN THE Sistema SHALL apresentar mensagens de validação nos campos em falta (email é opcional).
11. WHEN a cotação for criada com sucesso, THE Sistema SHALL redirecionar para a página de detalhe da ordem e atualizar o contador de cotações apenas após confirmação de que a cotação foi guardada com sucesso.
12. THE Sistema SHALL apresentar ao utilizador o número sequencial da cotação que está a adicionar no formato "Adicionar Cotação N de 3".
13. WHEN `POST /procurement/orders/:id/quotations` falhar, THE Sistema SHALL apresentar a mensagem de erro devolvida pela API sem redirecionar o utilizador.

---

### Requirement 6: Visualizar e Descarregar Ficheiro de Cotação

**User Story:** Como qualquer utilizador, quero visualizar e descarregar o ficheiro PDF ou imagem de uma cotação, para que possa verificar a proposta original do fornecedor.

#### Acceptance Criteria

1. THE Sistema SHALL apresentar um botão "Ver" e um botão "Descarregar" para cada cotação que tenha ficheiro associado.
2. WHEN o utilizador clica em "Ver" numa cotação com ficheiro PDF, THE Sistema SHALL abrir o ficheiro numa nova aba do navegador.
3. WHEN o utilizador clica em "Ver" numa cotação com ficheiro de imagem, THE Sistema SHALL apresentar a imagem em sobreposição modal ou nova aba.
4. WHEN o utilizador clica em "Descarregar", THE Sistema SHALL iniciar o download do ficheiro com o nome original preservado.
5. IF uma cotação não tiver ficheiro associado, THEN THE Sistema SHALL apresentar a indicação "Sem ficheiro" em vez dos botões de ação.

---

### Requirement 7: Comparar e Selecionar Cotações

**User Story:** Como Procurement_Manager, quero comparar as três cotações lado a lado por item e selecionar o fornecedor mais vantajoso para cada item individualmente, para que a empresa obtenha o melhor custo e prazo de entrega.

#### Acceptance Criteria

1. WHEN o utilizador acede a `/procurement/orders/:id/quotations/select`, THE Sistema SHALL apresentar uma tabela comparativa com uma coluna por fornecedor (máximo 3) e uma linha por item da ordem.
2. THE Sistema SHALL apresentar por célula: preço unitário cotado, quantidade, total da linha, prazo de entrega e condições de pagamento do fornecedor.
3. THE Sistema SHALL destacar visualmente o preço mais baixo por linha de item.
4. THE Sistema SHALL apresentar o botão "Selecionar" em cada célula, permitindo escolher esse fornecedor para esse item específico.
5. WHEN o utilizador seleciona um fornecedor para um item, THE Sistema SHALL marcar visualmente a seleção e atualizar o total geral calculado.
6. THE Sistema SHALL permitir alterar a seleção de um item enquanto o utilizador não confirmar, substituindo a seleção anterior.
7. THE Sistema SHALL apresentar os botões "Ver" e "Descarregar" para o ficheiro PDF ou imagem de cada cotação na coluna do fornecedor.
8. WHEN o utilizador clica em "Salvar Seleção", THE Sistema SHALL verificar que todos os itens da ordem têm um fornecedor selecionado.
9. IF existirem itens sem fornecedor selecionado ao clicar em "Salvar Seleção", THEN THE Sistema SHALL apresentar uma mensagem de validação identificando os itens sem seleção; THE Sistema SHALL sempre apresentar estas mensagens de validação quando itens sem seleção forem identificados.
10. WHEN todos os itens têm seleção e o utilizador confirma, THE Sistema SHALL enviar `PUT /procurement/orders/:id/quotations/select` com o array `selections` mapeando `orderItemId`, `quotationId` e `quotationItemId`.
11. WHEN a seleção for guardada com sucesso, THE Sistema SHALL navegar para a página de detalhe da ordem com o estado atualizado para `APROVADA_PROCUREMENT`.
12. THE Sistema SHALL apresentar o total geral da Selecao_Mista antes de o utilizador confirmar, calculado como a soma dos totais de linha selecionados.

---

### Requirement 8: Aprovações

**User Story:** Como Procurement_Manager, Admin ou Contabilidade, quero aprovar ou rejeitar ordens de compra nas etapas que me competem, para que o fluxo de aquisição avance de forma controlada.

#### Acceptance Criteria

1. THE Sistema SHALL apresentar na página de listagem uma vista filtrada "Para Aprovar" que mostra apenas as ordens no estado relevante para o papel do utilizador.
2. WHEN o Procurement_Manager clica em "Aprovar Procurement" numa ordem em estado `AGUARDANDO_COTACOES` com 3 cotações e seleção feita, THE Sistema SHALL chamar `PUT /procurement/orders/:id/approve/procurement`.
3. WHEN o Admin clica em "Aprovar Admin" numa ordem em estado `APROVADA_PROCUREMENT`, THE Sistema SHALL chamar `PUT /procurement/orders/:id/approve/admin`.
4. WHEN a Contabilidade clica em "Aprovar Contabilidade" numa ordem em estado `APROVADA_ADMIN`, THE Sistema SHALL chamar `PUT /procurement/orders/:id/approve/accounting`.
5. WHEN qualquer aprovador clica em "Rejeitar", THE Sistema SHALL apresentar um diálogo de confirmação antes de chamar `PUT /procurement/orders/:id/reject`.
6. WHEN a aprovação ou rejeição for bem-sucedida, THE Sistema SHALL atualizar o estado apresentado na página de detalhe sem necessidade de recarregar a página.
7. IF uma chamada de aprovação falhar com erro da API, THEN THE Sistema SHALL apresentar uma mensagem de erro com a razão devolvida pela API.

---

### Requirement 9: Dashboard do Armazém

**User Story:** Como colaborador do Armazem, quero uma visão consolidada do stock atual, alertas críticos e histórico de transações, para que possa gerir eficazmente as mercadorias.

#### Acceptance Criteria

1. WHEN o utilizador acede a `/warehouse`, THE Sistema SHALL carregar e apresentar os dados de alertas via `GET /warehouse/alerts` e os artigos de stock via `GET /warehouse/items`.
2. THE Sistema SHALL apresentar os alertas ativos no topo da página, com destaque visual diferenciado por tipo de alerta (crítico, reabastecimento e excesso).
3. THE Sistema SHALL apresentar a tabela de stock com colunas: código, nome, quantidade atual, quantidade mínima e máxima e estado (Crítico, OK, Excesso).
4. THE Sistema SHALL colorir cada linha de stock de acordo com o estado: vermelho para stock abaixo do mínimo, amarelo para stock acima do máximo e verde para stock dentro dos limites.
5. WHEN o utilizador clica num artigo da tabela de stock, THE Sistema SHALL carregar os detalhes do artigo via `GET /warehouse/items/:id` incluindo o histórico de transações.
6. THE Sistema SHALL apresentar o histórico de transações com colunas: data, tipo de movimento (ENTRADA ou SAÍDA), quantidade e referência do documento.
7. THE Sistema SHALL apresentar o número total de alertas ativos como badge no ícone de navegação do módulo Armazem, incluindo o valor `0` quando não existirem alertas.

---

### Requirement 10: Registar Receção de Mercadorias

**User Story:** Como colaborador do Armazem, quero registar a receção de mercadorias associada a uma ordem de compra aprovada, para que o stock seja atualizado automaticamente.

#### Acceptance Criteria

1. THE Sistema SHALL apresentar na página de detalhe de uma ordem com estado `APROVADA_CONTABILIDADE` ou superior um botão "Registar Receção".
2. WHEN o utilizador clica em "Registar Receção", THE Sistema SHALL apresentar um formulário com os itens da ordem e campos para quantidade recebida por item.
3. IF a quantidade recebida introduzida for superior à quantidade pendente do item, THEN THE Sistema SHALL apresentar uma mensagem de validação a impedir o envio.
4. IF a quantidade recebida introduzida resultar num stock negativo para o artigo de armazém correspondente, THEN THE Sistema SHALL apresentar um aviso ao utilizador antes de permitir o envio.
5. WHEN o utilizador confirma a receção, THE Sistema SHALL chamar `POST /warehouse/transactions` com `tipo_movimento` igual a `ENTRADA` para cada item recebido.
6. WHEN todos os itens forem recebidos na totalidade e a transação de armazém for registada com sucesso, THE Sistema SHALL atualizar o estado da ordem para `RECEBIDA`.
7. WHEN apenas parte dos itens forem recebidos e a transação de armazém for registada com sucesso, THE Sistema SHALL indicar o estado como `PARCIALMENTE_RECEBIDA`.
8. WHEN a transação for registada com sucesso, THE Sistema SHALL atualizar os dados de stock apresentados sem necessidade de recarregar a página.

---

### Requirement 11: Gestão de Estado e Comunicação com a API

**User Story:** Como utilizador, quero que a interface seja responsiva e apresente sempre dados atualizados, para que as minhas decisões sejam baseadas em informação correta.

#### Acceptance Criteria

1. THE Sistema SHALL utilizar TanStack_Query para todas as chamadas à API, com cache e invalidação automática após mutações.
2. WHEN uma mutação (criação, atualização ou aprovação) for bem-sucedida, THE Sistema SHALL invalidar as queries relevantes para forçar o recarregamento dos dados.
3. THE Sistema SHALL apresentar estados de carregamento (skeleton ou spinner) enquanto os dados estão a ser carregados pela primeira vez.
4. WHEN uma query falha após as tentativas de retry configuradas, THE Sistema SHALL apresentar uma mensagem de erro com botão "Tentar novamente".
5. THE Sistema SHALL tratar erros de rede (sem conexão) de forma distinta dos erros de servidor, apresentando mensagens adequadas a cada situação; WHEN ocorrem simultaneamente um erro de rede e um erro de servidor, THE Sistema SHALL apresentar a mensagem de erro de rede.
6. WHEN o utilizador submete um formulário, THE Sistema SHALL desativar o botão de submissão durante o processamento para evitar submissões duplicadas.

---

### Requirement 12: Validações de Negócio no Frontend

**User Story:** Como utilizador, quero receber feedback imediato sobre erros de preenchimento, para que possa corrigir os dados antes de enviar ao servidor.

#### Acceptance Criteria

1. THE Sistema SHALL validar todos os campos obrigatórios antes de enviar qualquer formulário à API.
2. IF uma ordem for submetida sem itens, THEN THE Sistema SHALL apresentar a mensagem "É necessário pelo menos um item".
3. IF o preço unitário de um item for zero ou negativo, THEN THE Sistema SHALL apresentar a mensagem "O preço deve ser superior a zero".
4. IF a quantidade de um item for zero ou negativa, THEN THE Sistema SHALL apresentar a mensagem "A quantidade deve ser superior a zero".
5. IF uma cotação for submetida sem ficheiro, THEN THE Sistema SHALL apresentar a mensagem "O ficheiro PDF ou imagem é obrigatório".
6. IF um ficheiro de cotação exceder 10 MB, THEN THE Sistema SHALL apresentar a mensagem "O ficheiro não pode exceder 10 MB".
7. IF um ficheiro de cotação não for do tipo PDF ou imagem, THEN THE Sistema SHALL apresentar a mensagem "Apenas ficheiros PDF ou imagem são aceites"; THE Sistema SHALL aceitar todos os ficheiros PDF independentemente do seu estado interno.
8. THE Sistema SHALL apresentar as mensagens de validação diretamente junto ao campo com erro sem ocultar o resto do formulário; o layout do formulário pode ajustar-se para acomodar as mensagens de erro.
9. WHEN o utilizador corrige um campo com erro, THE Sistema SHALL remover a mensagem de validação desse campo em tempo real.
