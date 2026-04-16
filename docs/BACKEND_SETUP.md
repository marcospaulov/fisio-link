# Backend — Guia de Instalação e Execução

## Stack

- **Runtime:** Node.js 20+
- **Framework:** NestJS 10
- **ORM:** Prisma 7 (driver adapter `@prisma/adapter-pg`)
- **Banco:** PostgreSQL 15
- **Autenticação:** Clerk (JWT)
- **Infraestrutura local:** Docker Compose

---

## Pré-requisitos

- Node.js >= 20
- Docker Desktop rodando
- Conta no [Clerk](https://clerk.dev) com um projeto criado

---

## 1. Clonar e instalar

```bash
git clone <repo>
cd fisiolink
npm install          # instala workspaces (raiz + apps/backend + apps/frontend)
```

---

## 2. Variáveis de ambiente

### `apps/backend/.env` — usado no Docker / produção

```env
DATABASE_URL=postgresql://postgres:senha123@db:5432/fisiolink
POSTGRES_USER=postgres
POSTGRES_PASSWORD=senha123
POSTGRES_DB=fisiolink
CLERK_SECRET_KEY=sk_test_...
CLERK_PUBLISHABLE_KEY=pk_test_...
```

### `apps/backend/.env.local` — usado em desenvolvimento local (sobrescreve `.env`)

```env
DATABASE_URL=postgresql://postgres:senha123@localhost:5432/fisiolink
CLERK_SECRET_KEY=sk_test_...
CLERK_PUBLISHABLE_KEY=pk_test_...
```

> As chaves do Clerk ficam em: Dashboard → Configure → API Keys

---

## 3. Subir o banco de dados

```bash
# Na raiz do projeto — sobe só o PostgreSQL em Docker
docker-compose up db -d

# Verificar se subiu
docker ps | grep fisiolink_db
```

---

## 4. Gerar o cliente Prisma e criar as tabelas

```bash
cd apps/backend

# Gera os tipos TypeScript do Prisma (obrigatório após qualquer mudança no schema)
npx prisma generate

# Cria as tabelas no banco
npx prisma migrate dev --name init
```

> Se der erro de rede durante o `generate`, use:
> ```bash
> PRISMA_ENGINES_CHECKSUM_IGNORE_MISSING=1 npx prisma generate
> ```

---

## 5. Iniciar o backend

```bash
cd apps/backend
npm run start:dev
```

O servidor sobe em **http://localhost:3001**

Confirme com: `curl http://localhost:3001/health`

---

## 6. Verificar banco com Prisma Studio (opcional)

```bash
cd apps/backend
npx prisma studio
```

Abre em http://localhost:5555 — interface visual para ver/editar tabelas.

---

## 7. Rodar os testes

```bash
cd apps/backend
npm test              # unit tests (não precisam do banco, usam mocks)
npm run test:cov      # com cobertura
```

---

## Variável de ambiente no frontend

O frontend precisa saber a URL do backend:

```env
# apps/frontend/.env.local
NEXT_PUBLIC_API_URL=http://localhost:3001
```

---

## Scripts disponíveis

| Comando | O que faz |
|---|---|
| `npm run start:dev` | Sobe com hot-reload |
| `npm run build` | Compila (roda `prisma generate` + `nest build`) |
| `npm run lint` | ESLint com fix automático |
| `npm test` | Testes unitários |
| `npx prisma generate` | Regenera tipos do Prisma após mudança no schema |
| `npx prisma migrate dev` | Aplica migrations pendentes |
| `npx prisma studio` | Interface visual do banco |

---

## Estrutura de pastas relevante

```
apps/backend/
├── prisma/
│   ├── schema.prisma          # definição dos modelos
│   └── migrations/            # histórico de migrations
├── prisma.config.ts           # config do Prisma 7 (URL do banco)
├── src/
│   ├── modules/
│   │   ├── auth/              # login, registro, guard JWT
│   │   ├── users/             # perfil, listagem de profissionais
│   │   ├── agendamentos/      # agendamento de sessões
│   │   ├── disponibilidade/   # grade semanal do fisioterapeuta
│   │   ├── avaliacoes/        # avaliações pós-sessão
│   │   ├── webhooks/          # sync Clerk → banco local
│   │   └── prisma/            # PrismaService (singleton)
│   ├── generated/client/      # cliente Prisma gerado (não editar)
│   └── test/
│       └── prisma-mock.ts     # factory de mock para testes
└── .env.local                 # variáveis locais (não commitado)
```
