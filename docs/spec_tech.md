# Especificação Técnica

## Visão Geral Técnica

Este documento define a arquitetura, a stack tecnológica e as diretrizes de segurança para a plataforma de marketplace que conecta pacientes a fisioterapeutas autônomos. O objetivo é garantir que as decisões técnicas do MVP (Versão 1) não criem gargalos para a evolução das Versões 2 e 3, mantendo alta coesão, baixo acoplamento e estrita conformidade com a LGPD.

---

## Arquitetura de Referência

A plataforma adotará uma arquitetura inicial de **Monolito Modular**, evoluindo para microsserviços à medida que a carga e os times crescerem. O NestJS é ideal para essa abordagem devido à sua estrutura baseada em módulos.

- **Estilo arquitetural**: API-First com Monolito Modular baseado em Domain-Driven Design (DDD).
- **Componentes principais**:
  - _Client Facing_: Web App (Painel do Profissional) e  App (App do Paciente/Profissional).
  - _API Gateway/Proxy_: Ponto único de entrada, responsável por roteamento, rate limiting e terminação SSL (ex: Nginx ou AWS API Gateway).
  - _Core Services_: Módulos NestJS isolados internamente (IdentityModule, CatalogModule, BookingModule, PaymentModule).
- **Serviço de observabilidade**: Rastreamento distribuído e coleta de métricas para monitoramento proativo de performance e detecção de anomalias no tempo de resposta (RNF-002).
- **Autenticação e autorização**: Centralizada via Identity Provider (IdP) utilizando tokens JWT. O NestJS utilizará Guards para interceptar e validar essas requisições.
- **Protocolos de Comunicação**: REST/JSON no tráfego externo e, para futuras quebras de módulos, gRPC (nativamente suportado pelo NestJS) para comunicação interna entre microsserviços.
- **Infraestrutura de deployment**: Contêineres Docker orquestrados em nuvem pública, garantindo escalabilidade horizontal.

---

## Stack Tecnológica

### Frontend

- **Linguagem**: TypeScript
- **Framework web/**: React.js (Web) / React Native ( App para ambos os perfis).
- **Estilização**: Tailwind CSS (Web) / StyleSheet API otimizada (React Native).

### Backend

- **Linguagem**: TypeScript (Strict Mode ativado).
- **Runtime**: Node.js (versão 20+ LTS).
- **Framework**: NestJS (escolhido por sua arquitetura fortemente opinativa, injeção de dependência nativa e suporte de primeira classe a TypeScript).
- **Persistência**:
  - _Relacional_: PostgreSQL (dados transacionais, perfis, agendamentos).
  - _Em Memória/Cache_: Redis (armazenamento de sessões e cache de buscas frequentes).
- **ORM**: Prisma ORM (excelente tipagem inferida e migrações declarativas) ou TypeORM (integrado nativamente ao NestJS).

### Stack de Desenvolvimento

- **IDE**: VS Code (com extensões para ESLint, Prettier e Prisma/TypeORM).
- **Gerenciamento de pacotes**: `pnpm` (recomendado pela velocidade e eficiência em monorepos/workspaces) ou `npm`.
- **Ambiente de desenvolvimento local**: Docker e Docker Compose para provisionar o PostgreSQL e o Redis. Para garantir a padronização das versões do Node.js de forma transparente no ambiente Cachy Linux, a recomendação é utilizar o `asdf` diretamente no terminal Fish, mantendo o arquivo `.tool-versions` versionado na raiz do repositório para o restante do time.
- **Infraestrutura como Código (IaC)**: Terraform.
- **Pipeline CI/CD**: GitHub Actions (linting, testes unitários via Jest, build de imagens e deploy automatizado).

### Integrações

- **Persistência**: Amazon RDS (PostgreSQL) e Amazon ElastiCache (Redis).
- **Deployment**: Amazon ECS (Fargate) ou Google Cloud Run.
- **Segurança**: Keycloak ou Auth0.
- **Observabilidade**: OpenTelemetry, Prometheus e Grafana. Sentry para rastreamento de erros.

---

## Segurança

### Autenticação e Gestão de Sessão

- Implementação de OAuth 2.0 e OpenID Connect.
- Sessões geridas via JWT com integração ao `@nestjs/passport` e `passport-jwt`.
- Refresh Tokens rotativos armazenados de forma segura.

### Controle de Acesso e Autorização

- Role-Based Access Control (RBAC) gerenciado através de Custom Guards no NestJS (`@Roles('PHYSIOTHERAPIST')`).
- Validação de propriedade no nível do recurso interceptando a requisição para garantir que os usuários só acessem os próprios dados.

### Segurança de Dados e Validação

- Uso do `ValidationPipe` do NestJS em conjunto com `class-validator` e `class-transformer` para validar e higienizar todos os payloads (DTOs) de entrada.
- Proteção contra XSS e injeção de código sanitizando inputs.
- Configuração do Helmet (middleware) para headers HTTP seguros.

#### Criptografia e Proteção de Dados (RNF-001)

- **Em trânsito**: Forçamento de HTTPS.
- **Em repouso**: Encriptação transparente de banco de dados (TDE) no RDS. Dados sensíveis de saúde devem ser encriptados no nível da aplicação utilizando as APIs criptográficas nativas do Node.js (`crypto`) antes da persistência.

### Segurança da Infraestrutura e Configuração

- Princípio do Menor Privilégio (PoLP) nas credenciais.
- Proteção contra ataques de força bruta utilizando o `@nestjs/throttler` (Rate Limiting).

---

## APIs

- **Padrão e Protocolo**: REST over HTTP.
- **Versionamento**: Feito via URI utilizando o `VersioningType.URI` nativo do NestJS (ex: `/api/v1/...`).
- **Nomenclatura**: Padrão de substantivos no plural para controladores (ex: `@Controller('physiotherapists')`).
- **Endpoints Públicos vs. Protegidos**:
  - Uso do decorator `@Public()` para ignorar o Global Auth Guard em rotas como login e busca inicial.
- **Paginação e Filtros**: Padronização de DTOs para query parameters (limit, offset, specialty, radius).

---

## Tenancy

- **Estratégia**: Arquitetura _Single Database, Shared Schema_.
- **Isolamento**: Implementado via Row-Level Security (RLS) no PostgreSQL ou escopos de query padrão no Prisma/TypeORM injetados dinamicamente em cada request.
- **Identificação**: O Tenant ID (ID do profissional/clínica) será extraído do token JWT pelo AuthGuard do NestJS e atachado ao objeto `Request`, ficando disponível em todo o ciclo de vida da chamada.

---

## Diretrizes para Desenvolvimento Assistido por IA

Ao utilizar IA para auxiliar na geração de código para este projeto, as seguintes diretrizes devem ser fornecidas no contexto do prompt:

1. **Contexto de Arquitetura**: "Você é um desenvolvedor Node.js Sênior trabalhando em um Monolito Modular utilizando NestJS e TypeScript."
2. **Padrão de Código**: Exija o uso estrito de tipagem, classes DTO com decorators do `class-validator`, e injeção de dependências limpa através de construtores.
3. **Tratamento de Erros**: Instrua a IA a criar e utilizar Custom Exception Filters do NestJS (`@Catch()`) para tratamento padronizado de exceções HTTP.
4. **Persistência**: Peça para gerar o schema do Prisma (ou Entidades do TypeORM) considerando os relacionamentos e índices corretos para geolocalização.
5. **Segurança e Testes**: Todo serviço gerado deve incluir arquivos de teste `*.spec.ts` utilizando o Jest e as ferramentas de teste do `@nestjs/testing`.


## Modelo de Banco de Dados (Atualizado)


PROPOSTA DE BANCO (RELACIONAL)

USUARIO {
	id (pk, varchar) // Clerk User ID
	email (unique, not null)
	nome (not null)
	data_nascimento (date)
	telefone
	role (enum: PACIENTE, FISIOTERAPEUTA, ADMIN)
	created_at
	updated_at
}

// Nota: Detalhes sensíveis e específicos de perfil como CPF, CREFITO e valor do atendimento
// são gerenciados primeiramente pelo Identity Provider (Clerk) utilizando a propriedade unsafeMetadata.

FISIOTERAPEUTA_CERTIFICACAO {
	id (pk, uuid)
	usuario_id (fk -> USUARIO.id, not null) // Refere-se apenas a usuários com role FISIOTERAPEUTA
	nome (not null)
	instituicao
	data_emissao
}

FISIOTERAPEUTA_DISPONIBILIDADE {
	id (pk, uuid)
	usuario_id (fk -> USUARIO.id, not null) // Refere-se apenas a usuários com role FISIOTERAPEUTA
	dia_semana (0-6)
	hora_inicio
	hora_fim
}

ENDERECO {
	id (pk, uuid)
	pais
	estado
	cidade
	rua
	numero
	bairro
	cep
	complemento
	latitude
	longitude
}

AGENDA {
	id (pk, uuid)
	paciente_id (fk -> USUARIO.id, not null) // User com role PACIENTE
	fisioterapeuta_id (fk -> USUARIO.id, not null) // User com role FISIOTERAPEUTA
	endereco_id (fk -> ENDERECO.id)
	descricao_atendimento
	data_hora_inicio (not null)
	data_hora_fim (not null)
	status (SOLICITADO | CONFIRMADO | CONCLUIDO | CANCELADO)
	origem_endereco_snapshot (json, opcional)
	created_at
	updated_at
}

ATENDIMENTO {
	id (pk, uuid)
	agenda_id (fk -> AGENDA.id, unique, not null)
	valor (not null)
	aprovado (boolean)
	status_pagamento (PENDENTE | APROVADO | ESTORNADO)
	observacoes
	realizado_em
	created_at
	updated_at
}

AVALIACAO {
	id (pk, uuid)
	atendimento_id (fk -> ATENDIMENTO.id, unique, not null)
	paciente_id (fk -> USUARIO.id, not null)
	fisioterapeuta_id (fk -> USUARIO.id, not null)
	nota (1..5, not null)
	descricao
	created_at
}

REGRAS E CONSTRAINTS
1) Relacao N:N entre Pacientes e Fisioterapeutas ocorre por AGENDA usando o ID do USUARIO.
2) UNIQUE: USUARIO.email. O IdP (Clerk) lida com a unicidade de CPF e CREFITO através do metadata validation ou hooks prévios.
3) CHECK: AVALIACAO.nota between 1 and 5.
4) CHECK: AGENDA.data_hora_fim > AGENDA.data_hora_inicio.
5) CHECK: ATENDIMENTO.valor >= 0. (Raio e valor do fisio são referenciados primariamente no metadado do Clerk).
6) Indices sugeridos:
	 - AGENDA(fisioterapeuta_id, data_hora_inicio)
	 - AGENDA(paciente_id, data_hora_inicio)
	 - AGENDA(status, data_hora_inicio)
7) Regra de negocio: impedir sobreposicao de horarios para o mesmo fisioterapeuta.