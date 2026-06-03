# Arquitetura - Aplicação Procurement UI

Este documento resume as decisões técnicas, organização e pontos relevantes para revisão do frontend.

## 1. Sumário
- Stack: React + TypeScript + Vite
- State: React Query para dados do servidor
- Styling: Tailwind CSS
- Autenticação/roles: `RoleContext`
- Uploads: componente `FileUpload` (valida tipo/size) e endpoints multipart no backend

## 2. Diagrama de alto nível
```mermaid
graph LR
  Browser[Browser / Client] -->|HTTP| App(Vite React App)
  App -->|REST| API[(Backend API)]
  API -->|SQL| DB[(PostgreSQL)]
  API -->|files| Storage[uploads/ directory]
  subgraph Frontend
    App --> FileUpload[FileUpload component]
    App --> Hooks[useQuotations / useOrders]
  end
```

## 3. Roles e Permissões
- Implementação no `RoleContext` com `ROLES` e `PERMISSIONS`.
- Fluxo resumido:
  - `DEPARTAMENTO`: cria e submete próprias POs
  - `PROCUREMENT_MANAGER`: adiciona cotações, faz upload, selecciona
  - `ADMIN` / `CONTABILIDADE`: comparação e aprovações de níveis superiores
  - `ARMAZEM`: acesso exclusivo ao módulo de armazém

## 4. Contratos de API usados (resumo)
- `GET /procurement/orders/:id` — detalhes da ordem
- `GET /procurement/orders/:id/quotations` — lista cotações
- `POST /procurement/orders/:id/quotations` — cria cotação (multipart/form-data com campo `ficheiro`)
- `PUT /procurement/orders/:id/quotations/:qid/file` — substitui ficheiro (multipart `ficheiro`)
- `GET /procurement/orders/:id/quotations/:qid/file` — download (blob)
- `GET /procurement/orders/:id/quotations/:qid/files` — histórico/audit trail

Observação: o frontend assume que o backend retorna JSON para erros e mensagens padrão; `apiRequestBlob` lida com respostas binárias.

## 5. Modelos de Dados relevantes
- `Quotation` / `QuotationFile` — tipados em `src/types/quotation.ts` (incluir `file_url`, `file_name`, `file_size`, `uploaded_by`, `uploaded_at`).

## 6. Estrutura de UI e Responsabilidades
- `src/components/ui/` — componentes simples e reutilizáveis (`Button`, `Badge`, `FileUpload`).
- `src/components/layout/` — app shell (`DashboardLayout`, `Navbar`).
- `src/pages/procurement/` — páginas de domínio: list, detail, new quotation, select.
- `src/hooks/` — encapsulam consultas (React Query) e mutações (`useQuotations`, `useOrders`).

Recomendação: extrair lógica de formulários (ex.: `QuotationNewPage`) para hook `useQuotationForm` para melhorar testabilidade e clareza.

## 7. State, Erros e Validações
- Dados do servidor: React Query com `queryClient`.
- Erros: `apiRequest` lança `ApiError` com `status` e mensagem; componentes capturam e exibem `apiError`.
- Validações: cliente faz validações como required e validação de ficheiro via `validateFile` (tipos e tamanho). 

Melhorias sugeridas:
- Mapear erros HTTP (400/422) para mensagens de campo quando backend devolve validações.
- Adicionar retries para operações idempotentes e feedback de retry UX.

## 8. Segurança e Configuração (.env)
- Variáveis esperadas (desenvolvimento): `NODE_ENV`, `PORT`, `DB_*`, `JWT_SECRET`, `UPLOADS_DIR`, `API_BASE_URL`.
- Nota: não guardar `.env` no repo — `procurement-dev-env/.gitignore` já ignora `.env`.

## 9. Testes & CI
- Estado atual: falta cobertura de testes automatizados.

Recomendações:
- Adicionar testes unitários para `FileUpload`, hooks (`useQuotations`) e lógica do formulário.
- Pipeline CI: `lint`, `type-check`, `test`, `build`.

## 10. Deploy / Docker
- `procurement-dev-env/docker-compose.yml` orquestra API + DB; frontend é um projecto Vite (serve / build). 

## 11. Limitações conhecidas e melhorias
1. Pouca documentação de contrato API detalhado (ex.: payloads de erro).  
2. Falta de testes automatizados.  
3. Lógica de formulário ainda no componente (refatorar para hook).  
4. Autenticação não centralizada no `apiRequest` (adicionar header `Authorization`).

## 12. Uso de AI / Ferramentas auxiliares
- Indique aqui se partes do código/commits/README foram geradas com o auxílio de ferramentas de IA e que revisões manuais foram aplicadas.

## 13. Como revisar e executar localmente
1. Instalar dependências: `npm install` em `procurement-ui` e `procurement-dev-env` quando aplicável.  
2. Rodar frontend em dev: `npm run dev` (na pasta `procurement-ui`).  
3. Build: `npm run build`.

---
Preencha a secção "Uso de AI" com detalhes relevantes antes de submeter/revisar.
