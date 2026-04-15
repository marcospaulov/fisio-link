# Plano de Conclusão do CRUD e Banco Local

## Objetivo
Registrar o diagnóstico do sistema e um plano de ação prático para terminar o CRUD do projeto, habilitar o banco local e permitir testes locais completos.

---

## 1. Situação atual

### Backend existente
- `/auth/register` está implementado em `apps/backend/src/modules/auth/auth.controller.ts`
- `/auth/login` está implementado
- `/auth/session` está implementado
- `PATCH /users/profile/*` existe para atualizar dados de fisioterapeuta, paciente e endereço
- Não existe rota para `/professionals`
- Não existe rota para `/dashboard`
- Não existe rota de leitura de perfil do usuário, apenas atualizações

### Frontend existente
- `hooks/useAuthCookie.ts` consome `/auth/login` e `/auth/register`
- `hooks/useProfessionals.ts` consome `/professionals`
- `hooks/useDashboardData.ts` consome `/dashboard`
- A busca é ativada em `apps/frontend/src/app/search/page.tsx`
- O cadastro envia payload compatível com `AuthRegisterDto`

### Banco de dados local
- `docker-compose.yml` já cria o serviço `db` com Postgres
- `apps/backend/prisma/schema.prisma` descreve os modelos, mas não utiliza `url = env("DATABASE_URL")`
- O banco local pode estar vazio, então as tabelas precisam ser criadas

---

## 2. Principais problemas identificados

### Erro 500 ao registrar
- Pode ser causado por Falta de configuração do Clerk (`CLERK_SECRET_KEY`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`)
- Pode ser causado por falha na criação local do registro no banco (Prisma / banco não inicializado)
- O fluxo atual depende de Clerk e de criação de registros locais em sequência
Adição do usuário: estamos usando supabase e o banco de dados estava todando, então pode ser que o 500 seja algum erro de código, essas variáveis já estão definidas em .env

### Busca não implementada
- O frontend usa `GET /professionals`
- O backend não tem nenhum controller ou rota equivalente
Adição do usuário: avalie como o frontend espera receber os dados do backend para manter o contrato, se precisar de fotos pegue links aleatórios de perfis de desenho

### Dashboard não implementado
- O frontend usa `GET /dashboard`
- O backend não tinha rota de dashboard
Adição do usuário: a rota `/dashboard` foi criada como stub leve no backend para suportar a UI de dashboard e manter a integração consistente.

### Requisitos da PRD não cumpridos
- Cadastro completo de fisioterapeuta com validação de CREFITO não existe. Adicione porém com fallback para caso seja complicado demais essa parte, ex se precisar de cadastrar ou criar serviço
- Publicação de perfil pendente/rejeitado não existe
- Busca por CEP e ordenação por distância/avaliação não existe no backend
- Agendamento não existe
- Notificações de aceite/recusa não existem
- Logs de auditoria e controles de LGPD não estão evidentes

---

## 3. Plano de ação recomendado

### 3.1 Preparar o banco local
1. Ajustar `apps/backend/prisma/schema.prisma` ou, para o Prisma 7, manter a conexão no `prisma.config.ts`:
```prisma
datasource db {
  provider = "postgresql"
}
```
O `DATABASE_URL` fica configurado em `apps/backend/prisma.config.ts`, já que o Prisma 7 não aceita `url` dentro do schema.
2. Criar arquivo `.env` local ou usar `.env.example` com valores:
```env
POSTGRES_USER=fisiolink_user
POSTGRES_PASSWORD=fisiolink_pass
POSTGRES_DB=fisiolink
DATABASE_URL=postgresql://fisiolink_user:fisiolink_pass@localhost:5432/fisiolink?schema=public
BACKEND_PORT=3001
NEXT_PUBLIC_API_URL=http://localhost:3001
PORT=3000
```
Adição do usuário: todas essas variáveis .env já existem, só NEXT_PUBLIC_API_URL que não estava aqui e coloquei agora
3. Iniciar banco local:
```bash
docker compose up -d db
```
4. Criar as tabelas com Prisma:
```bash
cd apps/backend
npx prisma migrate dev --name init
```
ou, se preferir:
```bash
npx prisma db push
```

### 3.2 Corrigir o backend de autenticação
- Verificar variáveis de ambiente do Clerk localmente
- Adicionar logs de debug temporários em `AuthService.registerUser()` para identificar se o erro vem do Clerk ou do Prisma
- Confirmar que `registerUser` falha antes ou depois da criação do registro local
- Se o banco não estiver pronto, ajustar para falhar com mensagem clara

### 3.3 Implementar rotas faltantes
- `GET /professionals`
  - incluir informações de `Usuario`, `Fisioterapeuta` e `Endereco`
  - aceitar query params: `especialidade`, `cep`, `distancia`, `precoMax`, `ordenar`
- `GET /dashboard`
  - retornar dados usados pela UI: `user`, `todayAppointmentsCount`, `timeline`, `pendingRequests`, `stats`, `route`
- `GET /users/me` ou equivalente para leitura de perfil do usuário logado
- `GET /professionals/:id` para detalhamento, se necessário para próximo passo

### 3.4 Ajustar frontend/local
- Confirmar `NEXT_PUBLIC_API_URL=http://localhost:3001`
- Confirmar backend rodando local antes de iniciar frontend
- Ajustar os testes para apontar para o ambiente local e não para cache
- Verificar se a busca no frontend usa apenas `/professionals` e não depende de APIs inexistes

### 3.5 Testes e validação
- Criar testes de integração mínimos:
  - `POST /auth/register`
  - `POST /auth/login`
  - `GET /professionals`
  - `GET /dashboard`
- Testar em ambiente local com banco rodando
- Validar que o frontend consegue consumir os endpoints locais corretamente

---

## 4. Prioridade de entrega

1. Garantir banco local e migração de tabelas
2. Validar cadastro/login localmente
3. Implementar `/professionals`
4. Implementar `/dashboard`
5. Criar leitura de perfil e refinamento dos filtros de busca
6. Evoluir para agenda e validação de CREFITO

---

## 5. Observações da PRD

Os requisitos do MVP em `docs/prd.md` ainda não estão completos. O plano acima foca nos pontos imediatamente necessários para fazer o CRUD mínimo funcionar no local e habilitar a busca, que são as dependências diretas do frontend atual. Dashboard não será implementado.
