# FisioLink 🔗

<p align="center">
  <img src="https://img.shields.io/badge/Status-Development-yellow" alt="Status Badge">
  <img src="https://img.shields.io/badge/Frontend-Next.js%2016-black?logo=next.js" alt="Frontend Badge">
  <img src="https://img.shields.io/badge/Backend-NestJS%2011-e0234e?logo=nestjs" alt="Backend Badge">
  <img src="https://img.shields.io/badge/Database-PostgreSQL-336791?logo=postgresql" alt="Database Badge">
  <img src="https://img.shields.io/badge/Auth-Clerk-6C47FF?logo=clerk" alt="Auth Badge">
</p>

FisioLink é uma ecossistema digital de saúde (HealthTech) desenhado para transformar a relação entre fisioterapeutas e pacientes. Uma plataforma robusta e escalável que centraliza agendamentos, prontuários eletrônicos e acompanhamento de evolução terapêutica em um único lugar.

Este repositório utiliza uma arquitetura de **Monorepo**, proporcionando uma experiência de desenvolvimento unificada e garantindo que o frontend e o backend evoluam em perfeita sincronia.

---

## 🌟 Diferenciais da Plataforma

- **⚡ Alta Performance**: Construído com o que há de mais moderno no ecossistema JavaScript (Next.js 16 + React 19).
- **🔒 Segurança de Dados**: Autenticação de nível bancário via [Clerk](https://clerk.com/) e isolamento de dados.
- **📱 Experiência Mobile-First**: Interface responsiva desenvolvida com Tailwind CSS 4 para máxima fluidez.
- **🤖 Pronto para IA**: Integrado com agentes inteligentes para auxiliar na tomada de decisão clínica.
- **🛠️ Infraestrutura como Código**: Ambiente totalmente containerizado com Docker.

---

## 🛠️ Stack Tecnológica de Elite

### 💻 Frontend (The Visual Experience)
- **Framework**: [Next.js 16](https://nextjs.org/) (Server Components & App Router)
- **UI & Estilização**: [React 19](https://react.dev/) + [Tailwind CSS 4](https://tailwindcss.com/)
- **Linguagem**: [TypeScript](https://www.typescriptlang.org/)
- **Auth**: [Clerk](https://clerk.com/)

### ⚙️ Backend (The Engine)
- **Framework**: [NestJS 11](https://nestjs.com/) (Arquitetura modular e escalável)
- **Database**: [PostgreSQL](https://www.postgresql.org/)
- **ORM**: [Prisma](https://www.prisma.io/) (Data modeling & protection)
- **Storage**: [Supabase](https://supabase.com/)

### 🚀 DevOps & IA
- **Infra**: [Docker](https://www.docker.com/) & [Docker Compose](https://docs.docker.com/compose/)
- **Integração**: [Stitch](https://stitch.com/) & [GitHub Actions](https://github.com/features/actions)
- **IA**: Agentic Runtime configurado em `.agent/`

---

## 📁 Arquitetura do Repositório

A estrutura é organizada para facilitar a escalabilidade e a separação de responsabilidades:

```bash
FisioLink/
├── apps/
│   ├── frontend/        # Portal Web em Next.js (Next 16)
│   └── backend/         # API REST/GraphQL em NestJS (Nest 11)
├── infra/               # Configurações de Deploy, CI/CD e Nginx
├── docs/                # Regras de negócio e especificações técnicas
├── .agent/              # Workflows e instruções para agentes de IA
├── docker-compose.yml   # Orquestração de serviços (App, DB, Adminer)
└── package.json         # Gerenciamento de workspace e scripts root
```

---

## 🏁 Como Rodar o Projeto

### 📋 Pré-requisitos
- [Docker & Docker Compose](https://www.docker.com/get-started) instalado.
- [Node.js 20+](https://nodejs.org/) (Para desenvolvimento local e scripts helpers).

### 🚀 Guia Rápido

1. **Clone e prepare o ambiente:**
   ```bash
   git clone https://github.com/usuário/FisioLink.git
   cd FisioLink
   cp .env.example .env
   ```

2. **Suba os containers:**
   ```bash
   docker-compose up --build
   ```

3. **Acesse as aplicações:**
   - **Interface**: [http://localhost:3000](http://localhost:3000)
   - **API (Swagger)**: [http://localhost:3001/api](http://localhost:3001/api) (quando disponível)

---

## 🤝 Fluxo de Contribuição

Valorizamos muito sua ajuda! Siga o padrão abaixo:

1. **Fork** o projeto.
2. Crie uma branch para sua Feature (`git checkout -b feature/minha-melhoria`).
3. Commit suas mudanças seguindo o padrão [Conventional Commits](https://www.conventionalcommits.org/).
4. Push para a branch (`git push origin feature/minha-melhoria`).
5. Abra um **Pull Request**.

---

## 📄 Licença & Notas

Este projeto foi desenvolvido por e para a FisioLink. 
Para mais informações sobre direitos de uso, entre em contato com a equipe de desenvolvimento.

---

<p align="center">
  <b>Elevando a fisioterapia ao próximo nível com tecnologia brasileira. 🇧🇷</b><br>
  Desenvolvido com ❤️ pela equipe FisioLink.
</p>
