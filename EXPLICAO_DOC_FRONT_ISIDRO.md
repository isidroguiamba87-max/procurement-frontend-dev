EXPLICAO_DO_FRONTEND — ISIDRO

Este documento explica a plataforma frontend (procurement-ui), descreve a arquitectura, as decisões técnicas e fornece instruções completas para instalar, executar e avaliar o projecto noutro computador. O layout e conteúdo seguem o estilo do `frontend-smartbp.md` fornecido pelo docente.

Conteúdo:
- Visão geral
- Pré-requisitos
- Estrutura do repositório e mapping para implementação
- Como executar localmente (dev & build)
- Configuração com Docker Compose (ambiente de desenvolvimento)
- Variáveis de ambiente necessárias
- Fluxos principais e rotas (mapa para o frontend)
- Upload de ficheiros: validações e endpoints
- Testes, CI e recomendações
- Boas práticas de commits e documentação
- Como estender o projecto
- Transparência: uso de IA e ferramentas auxiliares

---

## 1. Visão geral

O frontend é uma aplicação React + TypeScript construída com Vite. Utiliza Tailwind para estilos e React Query para gestão de dados do servidor. O projecto implementa módulos para Procurement (criação de POs, cotações, comparação e selecção) e Warehouse (stock, alertas, transações).

Principais componentes e responsabilidades:
- `src/components/ui`: componentes UI reutilizáveis (`Button`, `FileUpload`, `Card`, etc.).
- `src/components/layout`: App shell (`DashboardLayout`, `Navbar`).
- `src/pages`: páginas por domínio (procurement, warehouse, dashboard).
- `src/hooks`: hooks de negócio que usam React Query (`useOrders`, `useQuotations`, `useWarehouse`).
- `src/api`: wrappers HTTP (`client.ts`, `quotations.ts`, etc.).
- `src/context/RoleContext.tsx`: gestão de roles e permissões.

## 2. Pré-requisitos (máquina alvo)

- Node.js 18+ (LTS recomendada)
- npm 8+ ou pnpm/yarn
- Git
- Docker + Docker Compose (para arrancar backend e DB em dev, opcional mas recomendado)
- Acesso de rede a `API_BASE_URL` (se backend remoto)

## 3. Preparar o ambiente (passo a passo)

1. Clonar o repositório:

```bash
git clone <repo-url> procurement-frontend-dev
cd procurement-frontend-dev
```

2. Instalar dependências do frontend:

```bash
cd procurement-ui
npm install
```

3. (Opcional) Preparar ambiente backend local com Docker Compose:

```bash
cd ../procurement-dev-env
docker compose up -d
```

Se usar Docker Compose local, certifique-se de criar um ficheiro `.env` em `procurement-dev-env/` com as variáveis necessárias (ver secção 6).

## 4. Variáveis de ambiente importantes

O frontend usa `API_BASE_URL` definido em `src/api/client.ts` (por enquanto o valor padrão é `http://localhost:3001`). Para apontar para outro backend defina a variável e recompile.

Variáveis essenciais (backend / docker-compose):
- `NODE_ENV` — environment (development/production)
- `PORT` — porta do servidor API
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` — base de dados Postgres
- `JWT_SECRET` — secret para tokens (se aplicável)
- `UPLOADS_DIR` — directoria para ficheiros carregados
- `API_BASE_URL` — URL base que frontend deve usar para chamadas HTTP

Nota: não comitar ficheiros `.env`. Use `procurement-dev-env/.gitignore` que já ignora `.env`.

## 5. Executar em desenvolvimento (frontend)

Na pasta `procurement-ui`:

```bash
npm run dev
```

Ponto de atenção: se o backend estiver em `localhost:3001` (padrão), as chamadas em `src/api/client.ts` vão para `http://localhost:3001`. Se mudar a URL, atualize esse ficheiro ou use uma variável de build process.

## 6. Build para produção

Na pasta `procurement-ui`:

```bash
npm run build
```

Os assets finais ficam em `dist/`. Servir esses ficheiros com um servidor estático (Nginx, Vercel, Netlify, etc.).

## 7. Docker Compose (desenvolvimento)

O directório `procurement-dev-env` contém `docker-compose.yml` para orquestrar API + Postgres. Exemplo básico de uso:

```bash
cd procurement-dev-env
# criar .env local com as variáveis necessárias
docker compose up --build -d
```

Parar e remover:

```bash
docker compose down
```

## 8. Rotas e fluxos principais (mapa rápido)

- `/` — role select / redireciona para dashboard por role
- `/dashboard/*` — dashboard conforme role
- `/procurement/orders` — listar ordens
- `/procurement/orders/new` — criar PO
- `/procurement/orders/:id` — detalhes da ordem
- `/procurement/orders/:id/quotations/new` — adicionar cotação (upload obrigatório)
- `/procurement/orders/:id/quotations/select` — comparar + selecionar
- `/warehouse` — painel do armazém

## 9. Upload de ficheiros — validações e implementação

- Componente: `src/components/ui/FileUpload.tsx` — aceita `.pdf,image/*` e valida tamanho <= 10 MB.
- Validação: `src/utils/fileUtils.ts` define `ALLOWED_FILE_TYPES` e `MAX_FILE_SIZE`.
- API endpoints usados (ver `src/api/quotations.ts`):
  - `POST /procurement/orders/:id/quotations` — cria cotação (multipart, campo `ficheiro`)
  - `PUT /procurement/orders/:id/quotations/:qid/file` — replace (multipart `ficheiro`)
  - `GET /procurement/orders/:id/quotations/:qid/file` — download (Blob)
  - `GET /procurement/orders/:id/quotations/:qid/files` — histórico/audit

Recomenda-se:
- Trabalhar com `FormData` no frontend para uploads (já implementado na API wrapper).
- Mostrar mensagens claras de erro se o backend retorna validações (400/422).

## 10. Testes, lint e CI

- Adicionar lint e type-check no pipeline CI: `npm run lint`, `npm run build` (type-check)
- Escrever testes unitários para:
  - `FileUpload` (drag/drop, validação, preview)
  - hooks (mocks para React Query)
  - `api/client` (mocks para fetch)

Comandos recomendados localmente:

```bash
npm run lint
npm run test
npm run build
```

## 11. Boas práticas de commits e PR

- Mensagens curtas e explícitas (ex: `feat(quotations): add file replace endpoint in api wrapper`).
- Um PR deve incluir: descrição do que muda, como testar, screenshots (UI), checklists (lint, tests, build).

## 12. Documentação e onde explicar as decisões

- `procurement-ui/README.md`: setup básico e dicas ESLint
- `procurement-ui/docs/ARCHITECTURE.md`: arquitectura e decisões (criado neste repositório)
- Adicionar em `procurement-ui/CHANGELOG.md` e `CONTRIBUTING.md` para regras sobre commits/PRs.

## 13. Como avaliar se tudo está implementado (checklist)

1. UI corresponde às especificações do `frontend-smartbp.md` (3 cotações por ordem, upload obrigatório, comparação mixed-vendor).
2. Upload valida tipo e tamanho; upload efetivamente chega ao backend e ficheiro é descarregável.
3. Roles (**RoleContext**) aplicam restrições nas rotas e ações.
4. `npm run build` roda sem erros.
5. Documentação `ARCHITECTURE.md` e este ficheiro existem e explicam fluxo.

## 14. Problemas comuns e resolução rápida

- Erro CORS nas chamadas à API: verificar `API_BASE_URL` e configurações CORS no backend.
- Upload falha com 413: ficheiro excede limite do servidor — reduzir tamanho ou aumentar limite no backend/nginx.
- Erros de autenticação: garantir `JWT_SECRET` e headers `Authorization` corretos.

## 15. Como estender a plataforma

- Extrair lógica de formulários em hooks (`useQuotationForm`) para testabilidade.
- Centralizar autorização em `api/client.ts` adicionando middleware para headers.
- Adicionar testes E2E (Playwright) para cenários críticos: criar PO → enviar 3 cotações → seleccionar → aprovar.

## 16. Transparência sobre uso de IA e ferramentas auxiliares

Se usar assistentes de IA durante o desenvolvimento, documente claramente:
- O que foi gerado automaticamente (ex.: patches, ficheiros, esboços de código).
- O que foi revisto manualmente (quais alterações foram feitas à mão).

---

Se quiser, posso adicionar exemplos concretos de payloads (JSON/multipart), uma amostra de `.env` segura (placeholders) ou um checklist PR/CI automatizado. Diga-me qual prefere e eu adiciono.
