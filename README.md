# Fisio Link

*Plataforma inteligente de conexão entre fisioterapeutas autônomos e pacientes domiciliares.*

## 📝 Sobre o Projeto

Fisioterapeutas autônomos enfrentam desafios significativos na captação e conversão de pacientes para atendimento domiciliar (Home Care). O **Fisio Link** é uma solução tecnológica criada para eliminar a barreira de descoberta entre pacientes e profissionais, gerando um canal de aquisição eficiente, seguro e previsível. Nosso objetivo é simplificar o acesso à saúde e ajudar os fisioterapeutas na independência de convênios/clínicas, otimização de suas agendas e alcance de sucesso financeiro.

## 🚀 Principais Funcionalidades

- **Conexão Rápida:** Buscas dinâmicas de profissionais para atendimentos em casa (Home Care).
- **Gestão de Agendamentos:** Facilita o agendamento de consultas com menos fricção.
- **Autonomia para Profissionais:** Fisioterapeutas definem sua área de cobertura e agenda livremente.

## 🛠 Tecnologias e Ferramentas

A aplicação adota uma organização do código baseada em monorepo e utiliza ferramentas modernas:

- **Frontend:** [Next.js](https://nextjs.org/) (React)
- **Backend:** [NestJS](https://nestjs.com/) (Node.js)
- **Banco de Dados:** PostgreSQL
- **Infra e Deploy:** [Docker](https://www.docker.com/) e Docker Compose

## 📁 Estrutura do Repositório

```text
/
├── apps/
│   ├── backend/      # API em NestJS
│   └── frontend/     # Interface SSR em Next.js
├── docs/             # PRD, Guias de Design System e Especificações Técnicas
├── docker-compose.yml 
└── README.md
```

## ⚙️ Pré-requisitos

Para executar este projeto localmente para fins de desenvolvimento, garanta que você tenha instalado:

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) (versão >= 20.x preferencialmente)
- [Docker](https://www.docker.com/) 
- [Docker Compose](https://docs.docker.com/compose/)

## 🏃 Como Rodar o Projeto (Ambiente Local)

A maneira mais prática de orquestrar a infraestrutura contendo o Front, a API e o Banco de Dados é pela execução com Docker Compose na raiz do projeto:

1. Modifique variáveis de ambiente locais (caso necessário, no arquivo `.env` na raiz do projeto).
2. Construa e suba os contêineres do projeto em "background":

```bash
docker-compose up -d --build
```
    
Os serviços ficarão disponíveis em:
- **Frontend App:** `http://localhost:3000`
- **Backend API:** `http://localhost:3333`
- **Banco de Dados (PostgreSQL):** Porta `5432`

Para interromper de forma limpa, utilize:
```bash
docker-compose down
```

## 📖 Documentação Adicional

Saiba mais sobre a finalidade, decisões técnicas e arquitetura do Fisio Link verificando a pasta `/docs`:

- [Definição do Problema](./docs/definicao_problema.md)
- [Documento de Requisitos (PRD)](./docs/prd.md)
- [Especificação de UI/UX](./docs/spec_ui.md) e [Design System](./docs/design_system.md)
- [Especificação Técnica](./docs/spec_tech.md)

## 🤝 Como Contribuir

Siga as instruções abaixo se desejar ajudar no crescimento do Fisio Link:

1. Faça um *Fork* deste repositório.
2. Crie uma Branch para a sua nova funcionalidade ou correção: `git checkout -b feature/minha-nova-funcionalidade`
3. Salve e efetue o Commit de suas mudanças: `git commit -m 'feat: adiciona minha-nova-funcionalidade'`
4. Faça o Push para a Branch: `git push origin feature/minha-nova-funcionalidade`
5. Acesse o seu repositório no GitHub e inicie um *Pull Request* referenciando este projeto.

## 📄 Licença

Este projeto é protegido pela licença vigente do seu administrador. Acesse os arquivos para restrições ou permissões exatas.

## 📫 Dúvidas e Questões

Mantenha-se em contato abrindo *issues* no repositório do projeto ou comunicando-se ativamente com os mantenedores.
