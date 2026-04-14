# Avaliação atual do site

## 1. Arquitetura geral

O projeto está organizado como um mono-repositório com duas aplicações principais:

- `apps/backend`: NestJS + Prisma + Clerk.
- `apps/frontend`: Next.js (App Router) com UI em React.
- `docker-compose.yml`: orquestra o `db`, `backend` e `frontend`.

### Backend

O backend é modularizado em `apps/backend/src/modules` com os seguintes domínios:

- `auth`: autenticação usando Clerk e JWT.
- `users`: atualização de perfil / dados do usuário.
- `prisma`: cliente Prisma para Postgres.
- `webhooks`: endpoint de webhook Clerk para sincronizar usuários.
- `health`: checagem de status.

### Frontend

O frontend usa componentes React e hooks personalizados para autenticação:

- `useAuthCookie`: gerencia token em cookie, login, cadastro e estado de sessão.
- `Header`: escolhe navegação por role e busca role via JWT ou `/auth/session`.
- Modal de auth: `AuthModal`, `LoginForm`, `RegisterForm`.
- `useDashboardData`: busca dados do dashboard em `/dashboard`.

## 2. Organização do código

### Backend

- `AuthController` expõe as rotas:
  - `POST /auth/register`
  - `POST /auth/login`
  - `GET /auth/session`
  - `PATCH /auth/role`

- `AuthService` contém a lógica de criação/validação de Clerk e manipulação local do banco.
- `AuthGuard` valida JWT Bearer usando Clerk e injeta `req.user`.
- `UsersController` expõe atualizações parciais de perfil:
  - `PATCH /users/profile/endereco`
  - `PATCH /users/profile/paciente`
  - `PATCH /users/profile/fisioterapeuta`

- `ClerkWebhookController`/`ClerkWebhookService` existem para receber eventos de Clerk e sincronizar `Usuario` local.

### Frontend

- `useAuthCookie` realiza `POST /auth/login` e `POST /auth/register`, grava o token no cookie e expõe `removeToken`.
- O `Header` utiliza `getRoleFromJwtToken(token)` para evitar chamada extra, mas cai em `/auth/session` se não encontrar role no payload.
- `RegisterForm` possui cadastro em múltiplos passos e gera payload para `useAuthCookie.register`.
- `LoginForm` chama `useAuthCookie.login` com email e senha.
- `useDashboardData` espera um endpoint `/dashboard` no backend.

## 3. Usecases prontos no site

### Prontos ou quase prontos

- Autenticação através de modal no frontend.
- Cadastro de usuário com role `PACIENTE` ou `FISIOTERAPEUTA`.
- Login com email e senha.
- Persistência de token via cookie (`fisiolink_auth_token`).
- Nav dinâmica baseada em role no `Header`.
- Endpoint backend `POST /auth/register` que cria usuário Clerk e também grava registro local em `Usuario`, `Endereco`, `Paciente` ou `Fisioterapeuta`.
- Endpoint backend `POST /auth/login` que autentica via Clerk e retorna token.
- `PATCH /auth/role` para alterar role no Clerk e no DB local.
- Endpoints de atualização parcial de perfil.

### Parcialmente prontos / com risco

- `GET /auth/session` existe, mas depende de `AuthGuard` e de token válido.
- A sincronização completa com o banco depende de webhook Clerk configurado corretamente.
- O frontend já espera `/dashboard`, mas o backend não tem rota `dashboard` implementada.
- Não há evidência de rota de leitura de perfil completo (`GET /users/profile` ou similar) no backend.
- Não há rota de leitura/listagem de profissionais, pesquisa ou CRUD completo de usuários.

## 4. Modificações atuais para subir no git

Arquivos modificados no stage atual:

- `apps/backend/src/modules/auth/auth.controller.ts`
- `apps/backend/src/modules/auth/auth.service.ts`
- `apps/backend/src/modules/users/users.controller.ts`
- `apps/frontend/src/hooks/useAuthCookie.ts`
- `apps/frontend/src/hooks/useDashboardData.ts`
- `apps/frontend/src/utils/api.ts`
- `docker-compose.yml`
- `apps/backend/src/modules/auth/dto/auth.dto.ts` (novo arquivo)
- `auth-backend-frontend-plan.md` (novo arquivo de planejamento)

### Impacto no app

- Backend: adiciona rotas de auth e cria/atualiza registro local no banco ao registrar um usuário.
- Backend: `AuthService` agora tem rota de register/login completa e lógica para criar usuários locais.
- Frontend: passou a ter fallback para `NEXT_PUBLIC_API_URL` e base URL segura.
- Frontend: `useDashboardData` continua esperando `/dashboard`, mas esse endpoint ainda não existe no backend.
- Docker Compose: ajusta caminhos de build e volume para `./apps/backend` e `./apps/frontend`, além de usar `FRONTEND_PORT` na porta do frontend.

## 5. Como isso afeta o app hoje

### O que já funciona presumivelmente

- O fluxo de cadastro/login pode funcionar se o backend estiver rodando e Clerk configurado.
- A navegação por role no frontend funciona para usuários autenticados.
- O backend salva informação de endereço e detalhes de `Paciente` ou `Fisioterapeuta` no cadastro.

### O que ainda está incompleto / quebrado

- O dashboard tem frontend que depende de `/dashboard`, mas o backend não oferece.
- O frontend ainda não possui rotas explícitas para buscar usuário/profissional ou para CRUD completo.
- A integração com o banco Postgres precisa ser validada com migration e dados existentes.
- Se o banco local não tiver as tabelas, as rotas Prisma vão falhar.
- O webhook de Clerk existe, mas não garante que o evento esteja registrado ou que a assinatura esteja válida sem configuração extra.

## 6. Integração com o banco de dados

### Status atual da integração

- A `schema.prisma` define modelos:
  - `Usuario`
  - `Endereco`
  - `Fisioterapeuta`
  - `Paciente`
  - enum `UserRole`
- O backend usa `PrismaService` para gravar e ler esses modelos.
- `AuthService.registerUser` cria localmente `Usuario` + `Endereco` e se necessário `Paciente` ou `Fisioterapeuta`.
- `UsersService` faz updates de endereço, paciente e fisioterapeuta.
- `AuthGuard` chama `getLoggedUser(payload.sub)` para buscar o usuário local.

### O que precisa ser feito

1. Verificar se a instância Postgres do Docker tem as tabelas do Prisma.
   - Se não tiver, rodar `npx prisma migrate dev` ou `npx prisma db push`.
   - Confirmar `DATABASE_URL` em `.env`.

2. Garantir que o backend consiga se conectar ao banco.
   - Testar `PrismaService` isoladamente ou iniciar backend com `npm run start:dev`.

3. Confirmar o estado da sincronização Clerk/DB.
   - Se for usar webhook, registrar `CLERK_WEBHOOK_SECRET` e endereçar `api/webhooks/clerk` para Clerk.
   - Se for usar fluxo custom de cadastro, garantir que `registerUser` sempre crie a entrada local.

4. Separar claramente dois papéis:
   - `POST /auth/register`: cria user Clerk e local.
   - Webhook Clerk: mantém dados atualizados caso a pessoa seja alterada fora do fluxo custom.

## 7. Rotas do frontend que interagem (ou deveriam interagir) com o banco de dados

### Interações já presentes hoje

- `POST /auth/login` — autentica usuário via Clerk.
- `POST /auth/register` — cria usuário via Clerk e também no banco local.
- `GET /auth/session` — lê o usuário local pelo `clerkId` para obter role/dados.
- `PATCH /auth/role` — altera role no Clerk e no banco local.
- `PATCH /users/profile/endereco` — atualiza ou cria endereço para usuário.
- `PATCH /users/profile/paciente` — atualiza dados do paciente.
- `PATCH /users/profile/fisioterapeuta` — atualiza dados do fisioterapeuta.

### Rotas que deveriam existir para CRUD completo

Para um CRUD completo de usuários / perfis, o backend deveria oferecer pelo menos:

- `GET /users/me` ou `GET /auth/session` (já existe, mas pode precisar de retorno mais completo).
- `GET /users/profile` ou `GET /users/:id` para ler perfil completo.
- `PATCH /users/profile` ou endpoints de update granular já existentes.
- `POST /users` apenas para admin ou flows especiais (registro via API).
- `DELETE /users/:id` se for necessário permitir remoção de conta.
- `GET /professionals` / `GET /search` para listar profissionais e suportar dashboard/search.
- `GET /dashboard` se o frontend exige isso.

### O que precisa ser conectado no frontend

- O header já está conectado a `/auth/session` se precisar descobrir a role.
- O cadastro/login está conectado ao backend por `useAuthCookie`.
- O dashboard usa `/dashboard`, mas tal rota precisa ser implementada.
- O frontend provavelmente precisa de um endpoint de busca/listagem para profissionais e de leitura de perfil.
- O `DashboardSettingsModal` e outras telas devem usar os endpoints de `users` para atualizar perfil.

## 8. Planejamento para terminar o CRUD

### Passo 1: estabilizar auth + banco

- Validar variáveis de ambiente:
  - `DATABASE_URL`
  - `CLERK_SECRET_KEY`
  - `CLERK_PUBLISHABLE_KEY`
  - `NEXT_PUBLIC_API_URL`
  - `PORT` / `FRONTEND_PORT`
- Rodar migrations do Prisma.
- Testar que `POST /auth/register` e `POST /auth/login` funcionam localmente.
- Confirmar que `GET /auth/session` retorna usuário local.

### Passo 2: completar endpoints faltantes de leitura

- Adicionar um endpoint claro de leitura de perfil:
  - `GET /users/me` ou `GET /users/profile`.
- Adicionar endpoint de listagem/profissionais:
  - `GET /professionals`
  - `GET /search?term=...`
- Adicionar `/dashboard` ou alterar `useDashboardData` para usar endpoint existente.

### Passo 3: alinhar frontend com backend

- Garantir que `useAuthCookie` usa o `API_BASE_URL` correto.
- Conectar telas de perfil/settings aos endpoints `users` existentes.
- Fazer o `DashboardSettingsModal` e telas de perfil consumirem `GET /users/me` e `PATCH /users/profile/*`.
- Remover ou corrigir dependência no frontend para `/dashboard` caso não seja necessária.

### Passo 4: completar CRUD de usuário/perfil

- `Create`: já há fluxo de registro via `/auth/register`.
- `Read`: criar endpoint `GET /users/me` e/ou `GET /professionals`.
- `Update`: usar os `PATCH /users/profile/*` existentes e criar um endpoint geral se fizer sentido.
- `Delete`: avaliar necessidade de `DELETE /users/:id` ou `DELETE /auth/session`/logout.

### Passo 5: testes e validação

- Testar manualmente:
  1. Cadastro de paciente.
  2. Cadastro de fisioterapeuta.
  3. Login e persistência de cookie.
  4. Leitura de sessão e role no `Header`.
  5. Atualização de endereço/paciente/fisioterapeuta.
  6. Dashboard / listagem de profissionais.
- Adicionar testes unitários/integrados se houver tempo.

## 9. Recomendações rápidas

- Atualizar o backend para servir o endpoint `/dashboard` ou fazer o frontend usar o endpoint correto.
- Criar um endpoint de leitura de usuário/perfil se quiser CRUD de fato.
- Validar o banco Postgres e executar Prisma migrations antes de subir.
- Pode ser útil marcar `auth-backend-frontend-plan.md` como plano de ações e seguir a ordem:
  1. backend auth
  2. frontend env/rotas
  3. dashboard/search
  4. perfil CRUD

## 10. Conclusão

O site já tem uma base de autenticação quase pronta e um fluxo de cadastro/login no frontend. O backend suporta criação local de usuário e atualização parcial de perfil. Porém o CRUD ainda está incompleto, principalmente em leitura/listagem de usuários e no endpoint de dashboard. A maior prioridade agora é validar o banco e implementar os endpoints ausentes que o frontend já espera.
