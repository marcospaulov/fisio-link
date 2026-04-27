# Definição de Requisitos do Produto (PRD)

## Descrição do produto

**Problema**: Fisioterapeutas autônomos sofrem com a ineficiência na captação de pacientes para atendimento domiciliar, resultando em agendas ociosas, instabilidade financeira e forte dependência de canais orgânicos limitados ou de planos de saúde que repassam baixos valores.

**Solução**: Uma plataforma de marketplace (web/mobile) que conecta diretamente pacientes que necessitam de reabilitação domiciliar a fisioterapeutas autônomos verificados, oferecendo busca por geolocalização, agendamento facilitado e pagamentos seguros.

Para o **Fisioterapeuta Autônomo**, a plataforma oferece um canal de aquisição de clientes escalável, previsibilidade financeira, eliminação da inadimplência e gestão centralizada da sua agenda profissional, devolvendo o controle sobre sua rotina e rentabilidade.

Nossos Diferenciais:

- Verificação rigorosa de credenciais (CREFITO ativo) para garantir segurança aos pacientes.

- Sistema de match inteligente baseado em geolocalização e especialidade (ex: ortopedia, geriatria).

- Gestão de ponta a ponta: do descobrimento ao pagamento e reagendamento, tudo no mesmo ambiente.

- Sistema de avaliações e reputação, premiando profissionais com alta qualidade de atendimento.

## Perfis de Usuário

Fisioterapeuta Autônomo (Lado da Oferta - Foco Principal)

Paciente ou Familiar/Cuidador (Lado da Demanda)

Fisioterapeuta Autônomo
Problemas: Agenda ociosa, dificuldade em precificar e cobrar (inadimplência ou constrangimento), investimento sem retorno em marketing nas redes sociais, excesso de tempo gasto em deslocamentos mal planejados.

Objetivos: Aumentar a renda mensal, ter previsibilidade de pacientes, otimizar rotas de deslocamento e construir uma carteira de pacientes recorrentes sem depender de intermediários exploratórios.

Dados demográficos: 25 a 45 anos, ambos os sexos, com formação superior completa em Fisioterapia e registro ativo no conselho.

Motivações: Independência financeira, flexibilidade de horários, desejo de focar 100% no atendimento ao invés de vendas/marketing, propósito de promover saúde de qualidade.

Frustrações: Planos de saúde pagando valores irrisórios por sessão, concorrência desleal, pacientes desmarcando em cima da hora sem remuneração pela hora perdida.

## Principais Funcionalidades

Cadastro e Validação de Profissionais

Busca e Filtros por Especialidade e Localização

Agendamento Inteligente

Gateway de Pagamento e Split

### RFN-001 Cadastro (Fisioterapeuta)

- O sistema deve permitir que o profissional crie um perfil detalhado (biografia, especialidades, raio de atendimento em km e valor da sessão).
- *Atualização de Negócio:* A Validação do CREFITO foi movida para um status de 'Aprovação Manual Obrigatória' no banco de dados. Nenhum profissional aparece nas buscas até ser validado.

Critérios de Aceitação:

- O profissional deve poder definir os horários e dias da semana em que está disponível para atendimentos.

### RFN-002 Busca e Agendamento (Paciente)

- O sistema deve permitir que pacientes busquem profissionais baseados no seu CEP, especialidade desejada e disponibilidade de agenda, permitindo a solicitação de uma sessão.

Critérios de Aceitação:

- Os resultados da busca devem ser ordenados primariamente pela distância (menor para maior) e secundariamente pela avaliação (estrelas).

- O paciente deve conseguir selecionar um horário livre na agenda do profissional escolhido e enviar uma solicitação.

## Requisitos Não Funcionais

Segurança e Privacidade de Dados

Desempenho e Escalabilidade

Disponibilidade

### RNF-001 - Segurança e Conformidade (LGPD)

O sistema lidará com dados sensíveis de saúde e informações pessoais de pacientes. Toda a arquitetura de dados deve estar em conformidade estrita com a LGPD (Lei Geral de Proteção de Dados).
- *Atualização LGPD:* Travas de privacidade da LGPD foram aplicadas à rota de busca (ocultando telefone, e-mail e endereço detalhado), e os dados sensíveis dos pacientes (CPF e motivo da consulta) são criptografados em repouso.

O sistema deve possuir logs de auditoria para rastrear quem acessou quais informações e quando.

### RNF-002 - Desempenho (Tempo de Resposta)

O algoritmo de busca e match geolocalizado não pode gerar atrito na experiência do usuário.

O tempo de carregamento da lista de profissionais após uma busca por CEP não deve ultrapassar 2 segundos em conexões 4G padrão.

## Métricas de Sucesso

Liquidez do Marketplace (Match Rate): Porcentagem de buscas feitas por pacientes que resultam em um agendamento confirmado.

Taxa de Retenção/Recorrência: Porcentagem de pacientes que agendam a segunda sessão com o mesmo fisioterapeuta.

Tempo Médio de Ociosidade: Redução no percentual de horários vagos na agenda dos profissionais ativos na plataforma.

## Premissas e restrições

Premissas: Existe demanda reprimida por atendimento domiciliar que pode pagar o valor particular das sessões. Os profissionais possuem smartphones com acesso à internet estável durante seus deslocamentos.

Restrições: A plataforma não fará intermediação de equipamentos de grande porte (apenas os transportáveis pelo profissional). O lançamento inicial será restrito geograficamente para garantir liquidez de oferta e demanda (ex: apenas uma cidade ou estado no início).

## Escopo

### Versão 1 (MVP - "Conectar e Agendar")

Cadastro de profissionais e pacientes.

### Versão 2 (Busca)

Busca por especialidade e região.

Perfil básico de avaliação (1 a 5 estrelas).

### Versão 3 (Agendamento, IA e Terraform)

Sistema de agendamento.

Integração com a IA.

Terraform.
