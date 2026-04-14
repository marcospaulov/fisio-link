# Plano de integração de auth entre frontend e backend

## Objetivo
Criar um fluxo de autenticação e cadastro funcionando entre o frontend Next.js e o backend NestJS, usando Clerk como identity provider, e garantir que as rotas e variáveis de ambiente estejam alinhadas.

## Situação atual identificada
- O frontend já usa `process.env.NEXT_PUBLIC_API_URL` para definir o `API_BASE_URL`.
- O hook `useAuthCookie` chama `/auth/login`, `/auth/register` e `/auth/session`.
- O backend atualmente expõe apenas:
  - `GET /auth/session`
  - `PATCH /auth/role`
- Não há rota `/auth/register` nem `/auth/login` no backend.
- O backend já tem integração com Clerk via `AuthService` e `verifyToken`.
- O projeto atual apresenta um desalinhamento entre o que o frontend espera e o que o backend oferece.

## Problemas principais a resolver
1. Falta de rotas de auth no backend para cadastro e login.
2. O frontend já tem lógica de registro/login, mas o backend não responde a essas requests.
3. O ambiente deve ser configurado para enviar o backend correto em `NEXT_PUBLIC_API_URL`.
4. Pode haver necessidade de unificar o padrão de `API_BASE_URL`/`NEXT_PUBLIC_API_URL`.
5. É preciso revisar se o fluxo deve ser custom (`/auth/register`) ou nativo Clerk no frontend.

## Planejamento de alterações

### 1. Backend — adicionar rotas de auth faltantes

1.1. Inspecionar o exemplo do professor (`core/auth`) e entender a arquitetura de auth que ele usou.

1.2. No backend, criar DTOs para:
- `LoginPayload` (email + password)
- `RegisterPayload` (nome, email, senha, role, dados adicionais, endereço)
- `AuthResponse` (token, role, user)

1.3. Implementar `POST /auth/register` em `AuthController`:
- Criar método no `AuthService` para cadastro.
- Se for necessário usar Clerk, registrar o usuário via Clerk e/ou aceitar um token Clerk.
- Retornar `AuthResponse` com token válido para o frontend.

1.4. Implementar `POST /auth/login` em `AuthController`:
- Validar credenciais ou token Clerk.
- Retornar `AuthResponse` com token e dados de sessão.

1.5. Confirmar se a rota de registro deve:
- criar apenas usuário no Clerk e deixar webhook criar o `usuario` local, ou
- criar também o registro local imediatamente.

1.6. Atualizar `AuthService` para suportar estas operações de auth.

1.7. Atualizar o `AuthGuard` para validar o token enviado pelo frontend nos headers `Authorization: Bearer ...`.

1.8. Garantir que `AuthModule` exporte e registre corretamente os novos controladores/serviços.

### 2. Frontend — ajustar env e chamadas de API

2.1. Definir `NEXT_PUBLIC_API_URL` no `.env` do frontend (por exemplo `http://localhost:3001` ou a URL do backend em container).

2.2. No frontend, unificar a leitura do base URL:
- preferir `process.env.NEXT_PUBLIC_API_URL`
- opcional: também suportar `NEXT_PUBLIC_API_BASE_URL` se necessário ser mais explícito

2.3. Verificar o hook `useAuthCookie`:
- ele já chama `POST ${getApiBaseUrl()}/auth/login`
- ele já chama `POST ${getApiBaseUrl()}/auth/register`
- ele já chama `GET ${getApiBaseUrl()}/auth/session`

2.4. Garantir que o registro no frontend use os campos corretos e envie JSON com `Content-Type: application/json`.

2.5. Rever o componente `RegisterForm`:
- confirmar campos e validação
- confirmar que `registerUser` chama o payload correto para `useAuthCookie`
- confirmar que a rota de destination está correta para o backend

2.6. Rever o componente `LoginForm` para garantir consistência com `/auth/login`.

2.7. Se for desejado, criar uma abstração em `src/utils/api.ts` para expor `getApiBaseUrl()` e remover duplicação.

### 3. Integração, testes e validação

3.1. Testar se o backend responde quando `NEXT_PUBLIC_API_URL` aponta para ele.

3.2. Testar manualmente o fluxo:
- `/auth/register`
- `/auth/login`
- `/auth/session`
- `PATCH /auth/role`

3.3. Verificar se o token retornado pelo backend é gravado no cookie e usado pelo frontend.

3.4. Validar se o backend aceita ou verifica o token do Clerk corretamente.

3.5. Confirmar se os dados do usuário ficam salvos no banco local via webhook ou direto na rota de registro.

### 4. Decisão de arquitetura necessária

4.1. Decidir se o fluxo deve ser:
- custom frontend -> backend `/auth/register` e `/auth/login` -> Clerk
- ou frontend usando Clerk SDK diretamente, e backend apenas validando token/via webhook

4.2. Se a decisão for manter o custom flow, a implementação deve garantir que o backend crie/valide usuários corretamente usando Clerk. 

4.3. Se a decisão for usar Clerk diretamente no frontend, então as rotas `/auth/register` e `/auth/login` podem ser removidas do frontend e substituídas por chamadas ao Clerk.
PS: não vamos deletar o que já temos no front, então vamos continuar com a decisão 4.2

## Resultados esperados
- O frontend tem um `NEXT_PUBLIC_API_URL` configurado corretamente.
- O backend fornece as rotas que o frontend já consome.
- O hook `useAuthCookie` funciona com as rotas e headers corretos.
- A tela de cadastro envia para `/auth/register` e recebe token válido.
- O login funciona com `/auth/login` e o token fica gravado no cookie.
- A sessão é validada em `/auth/session`.
- O backend mantém consistência com Clerk e com o banco local.

## Recomendação inicial
1. Começar pelo backend: implementar `/auth/register` e `/auth/login`.
2. Ajustar o frontend para usar `NEXT_PUBLIC_API_URL` e confirmar as rotas no `useAuthCookie`.
3. Validar o fluxo completo com o backend local.
4. Planejar o backend seguindo o exemplo do professorno reposítório https://github.com/valuedriven/devai/tree/main, pesquise e entenda o código
