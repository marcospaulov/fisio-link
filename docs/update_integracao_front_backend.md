# Update de Integracao Frontend x Backend

Data: 2026-03-28

## Status de implementacao

Implementado nesta iteracao:

1. Cliente de API unificado no frontend em `apps/frontend/src/lib/api.ts`.
2. Modulo de integracao de agendas em `apps/frontend/src/lib/agendas-api.ts`.
3. `AuthProvider` migrado para usar o cliente unificado (`/auth/me`).
4. Primeira tela conectada ao backend: `apps/frontend/src/app/agendamento/page.tsx` agora envia `POST /agendas`.

Pendente para completar o plano:

1. Integrar listagem e acoes de agenda no dashboard do fisioterapeuta.
2. Integrar listagem/cancelamento/avaliacao no fluxo de paciente.
3. Refinar UX de selecao de profissional para preencher `fisioterapeutaId` sem depender de query string manual.

## Resumo executivo

A autenticacao com Clerk esta integrada e funcionando no frontend via `AuthProvider` e `ProtectedRoute`.
O backend tambem esta funcional com rotas novas de agenda e documentacao OpenAPI.

Principal gap atual: o frontend ainda nao consome as novas rotas de agenda. Hoje o front usa apenas `GET /auth/me`.

## Estado atual da integracao

### Frontend (consumo de API)

- Consome `GET /auth/me` em `apps/frontend/src/app/auth-provider.tsx`.
- Envia JWT no header `Authorization: Bearer <token>` usando `getToken()` do Clerk.
- `dashboard`, `agendamento` e demais telas nao fazem chamadas para `/agendas`.

### Backend (contratos disponiveis)

- `GET /auth/me`
- `GET /agendas/mine`
- `POST /agendas`
- `PATCH /agendas/:id/confirm`
- `PATCH /agendas/:id/cancel`
- `PATCH /agendas/:id/conclude`
- `POST /agendas/:id/avaliacoes`

Documentacao:

- Swagger: `/docs`
- Scalar: `/reference`
- OpenAPI JSON: `/openapi.json`

## Gaps de integracao identificados

1. **Sem consumo das rotas de agenda no frontend**

- Impacto: funcionalidades de negocio de agenda ainda estao apenas no backend.

2. **Padrao de URL de API inconsistente**

- Front usa `NEXT_PUBLIC_BACKEND_URL`.
- Infra tambem define `NEXT_PUBLIC_API_URL`.
- Risco: ambientes diferentes apontarem para endpoints distintos.

3. **Cliente HTTP nao centralizado**

- Atualmente o token e headers sao montados no `AuthProvider`.
- Risco: duplicacao de logica quando novas telas consumirem API.

4. **Fluxo de auth do front e backend parcialmente duplicado**

- Front usa componentes `SignIn/SignUp` do Clerk.
- Backend tambem expoe `/auth/login` e `/auth/register`.
- Risco: confusao sobre qual fluxo e oficial para UI web.

5. **Tratamento de erro e estados de loading nao padronizados para API de negocio**

- Necessario para agenda (ex.: conflito de horario, permissao, not found).

## Proposta de update (plano de execucao)

### Fase 1 - Base de consumo de API (rapido)

1. Criar `apps/frontend/src/lib/api.ts` com:

- baseURL unificada (`NEXT_PUBLIC_API_URL` com fallback para `NEXT_PUBLIC_BACKEND_URL`).
- helper para anexar token Clerk.
- tratamento padrao de erro (401/403/404/400).

2. Criar `apps/frontend/src/lib/agendas-api.ts` com funcoes:

- `listMine()`
- `createAgenda(payload)`
- `confirmAgenda(id)`
- `cancelAgenda(id, payload)`
- `concludeAgenda(id, payload)`
- `createAvaliacao(id, payload)`

### Fase 2 - Integracao das telas existentes

1. `agendamento/page.tsx`

- Trocar dados mock por `POST /agendas`.
- Adicionar feedback de sucesso/erro com mensagens do backend.

2. `dashboard/page.tsx` (fisio)

- Consumir `GET /agendas/mine`.
- Adicionar acoes de confirmar/cancelar/concluir conforme status.

3. Tela de paciente (`busca`/ou nova tela de historico)

- Consumir `GET /agendas/mine`.
- Permitir cancelamento e avaliacao.

### Fase 3 - Qualidade e observabilidade

1. Adicionar tipos TypeScript baseados no OpenAPI (`/openapi.json`).
2. Padronizar estados de UI: `idle/loading/success/error`.
3. Cobrir fluxos criticos com testes de integracao frontend.

## Contrato minimo recomendado para o frontend

### Autenticacao

- Front web oficial: Clerk UI (`SignIn/SignUp`) + `GET /auth/me` para perfil local.
- Endpoints `/auth/login` e `/auth/register`: manter para uso programatico/mobile, com nota na documentacao.

### Agenda

- Paciente:
  - criar agenda
  - listar minhas agendas
  - cancelar agenda propria
  - avaliar apos conclusao
- Fisioterapeuta:
  - listar minhas agendas
  - confirmar agenda propria
  - cancelar agenda propria
  - concluir atendimento

## Decisao sugerida (curto prazo)

Adotar o backend novo como fonte de verdade para agenda imediatamente e implementar Fase 1 + Fase 2.
Isso reduz risco de divergencia entre UI mock e regras reais de negocio.

## Checklist de pronto para release

- [ ] Front consumindo `/agendas/*` sem mocks
- [ ] Variavel de ambiente da API unificada
- [ ] Tratamento padrao de erros de API
- [ ] Fluxos de paciente e fisioterapeuta validados manualmente
- [ ] QA usando Swagger/Scalar como referencia de contrato
