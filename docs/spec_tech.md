# Especificação Técnica: Plataforma de Marketplace - Fisioterapia

## Visão Geral Técnica
Este documento define a arquitetura, a stack tecnológica e as diretrizes de segurança para a plataforma de marketplace que conecta pacientes a fisioterapeutas autónomos. O objetivo é garantir que as decisões técnicas do MVP (Versão 1) não criem gargalos para a evolução das Versões 2 e 3, mantendo alta coesão, baixo acoplamento e estrita conformidade com a LGPD.

---

## Arquitetura de Referência
A plataforma adotará uma arquitetura inicial de **Monolito Modular**, evoluindo para microsserviços à medida que a carga e os times crescerem. O NestJS é ideal para essa abordagem devido à sua estrutura baseada em módulos.

- **Estilo arquitetural**: API-First com Monolito Modular baseado em Domain-Driven Design (DDD).
- **Componentes principais**:
  - _Client Facing_: Web App (Painel do Profissional) e Mobile App (App do Paciente/Profissional).
  - _API Gateway/Proxy_: Ponto único de entrada para roteamento, rate limiting e terminação SSL (ex: Nginx ou AWS API Gateway).
  - _Core Services_: Módulos NestJS isolados (`IdentityModule`, `CatalogModule`, `BookingModule`, `PaymentModule`).
- **Observabilidade**: Rastreamento distribuído e coleta de métricas para monitoramento proativo de performance (RNF-002).
- **Autenticação**: Centralizada via Identity Provider (IdP) utilizando tokens JWT e Guards do NestJS.

---

## Stack Tecnológica

### Frontend & Mobile
- **Linguagem**: TypeScript
- **Frameworks**: React.js (Web) / React Native (App).
- **Estilização**: Tailwind CSS (Web) / StyleSheet API (Mobile).

### Backend
- **Linguagem**: TypeScript (Strict Mode ativado).
- **Runtime**: Node.js (v20+ LTS).
- **Framework**: NestJS.
- **Persistência**: 
  - *Relacional*: PostgreSQL (Supabase) para dados transacionais.
  - *Cache*: Redis para sessões e performance.
- **ORM**: Prisma ORM.

### Infraestrutura e Dev Environment
- **Gerenciamento**: `pnpm`.
- **Ambiente Local**: Docker e Docker Compose.
- **Cachy Linux**: Recomendado o uso de `asdf` no terminal **Fish**, com o arquivo `.tool-versions` versionado na raiz para garantir paridade entre os devs.
- **CI/CD**: GitHub Actions.

---

## Segurança

- **Autenticação**: OAuth 2.0 e OpenID Connect via Clerk.
- **Autorização**: RBAC (Role-Based Access Control) via Custom Guards no NestJS.
- **Validação**: `ValidationPipe` + `class-validator` para higienização de DTOs.
- **Criptografia (RNF-001)**: 
  - HTTPS em trânsito.
  - Encriptação em repouso (TDE) no RDS.
  - Dados sensíveis de saúde encriptados no nível da aplicação (`crypto` nativo do Node.js).

---

## Modelo de Dados (V3)

### Enums
```prisma
enum UserRole { PACIENTE; FISIOTERAPEUTA; ADMIN }
enum StatusVerificacao { PENDENTE; APROVADO; REJEITADO }
enum StatusAgendamento { PENDENTE; CONFIRMADO; CANCELADO; CONCLUIDO; EXPIRADO }
