# Especificação de UI

## Interfaces gráficas

1. INT-001 - Home e Busca (Paciente)
2. INT-002 - Resultados da Busca (Paciente)
3. INT-003 - Perfil do Profissional e Agendamento (Paciente)
4. INT-004 - Dashboard e Agenda (Fisioterapeuta)
5. INT-005 - Cadastro e Configuração de Perfil (Fisioterapeuta)

### INT-001 - Home e Busca (Paciente)

- **Tipo de contêiner:** Página Principal (Mobile/Web)
- **Campos:** - Input de Texto: CEP ou Endereço atual (com ícone de autocompletar via GPS).
  - Dropdown/Select: Especialidade desejada (Ortopedia, Neurologia, Geriatria, Respiratória, etc.).
- **Botões:** - `Buscar Fisioterapeutas` (Botão primário, alta visibilidade).
  - `Usar minha localização atual` (Botão secundário/ícone).
- **Links:** - "Sou fisioterapeuta e quero me cadastrar".
- **Considerações:** A interface deve ser extremamente limpa. O foco principal é fazer o paciente preencher a localização e a dor/especialidade no menor tempo possível.

### INT-002 - Resultados da Busca (Paciente)

- **Tipo de contêiner:** Lista de Cards (Feed)
- **Campos:** - _No Card do Profissional:_ Foto de perfil, Nome completo, Especialidades principais, Distância (ex: "a 2.5 km"), Nota de avaliação (estrelas 1-5), Valor da sessão.
- **Botões:** - `Filtrar` (Abre modal para refinar por preço ou gênero do profissional).
  - `Ordenar por` (Distância, Maior Avaliação, Menor Preço).
  - `Ver Perfil` (Em cada card, botão primário ou área clicável do card).
- **Links:** - "Voltar para a busca".
- **Considerações:** Os resultados devem carregar progressivamente (lazy loading) para respeitar o RNF-002 (Tempo de Resposta < 2s). A ordenação padrão deve ser sempre por menor distância (match inteligente).

### INT-003 - Perfil do Profissional e Agendamento (Paciente)

- **Tipo de contêiner:** Página de Detalhes + Modal/Grelha de Calendário
- **Campos:** - Cabeçalho: Foto, Nome, CREFITO (com selo visual de "Verificado"), Avaliações.
  - Texto: Biografia/Apresentação profissional.
  - Seletor de Data: Calendário horizontal com os próximos dias disponíveis.
  - Seletor de Horário: Chips/Tags clicáveis com os horários livres no dia selecionado (ex: [14:00], [15:30]).
- **Botões:** - `Solicitar Agendamento` (Ativado apenas após a seleção de data e hora. Deve conter um ícone do WhatsApp, indicando o fluxo do MVP).
- **Links:** - "Voltar para resultados".
- **Considerações:** Deve ficar claro para o paciente (através de um tooltip ou microcópia próxima ao botão) que o agendamento é uma _solicitação_ e que a confirmação e o pagamento serão combinados diretamente com o profissional.

### INT-004 - Dashboard e Agenda (Fisioterapeuta)

- **Tipo de contêiner:** Painel de Controle (Tab Navigation mobile)
- **Campos:** - Cards de Solicitação Pendente: Nome do paciente, Endereço/Distância, Data e Hora solicitada, Motivo/Especialidade.
  - Lista de Atendimentos do Dia: Cronograma ordenado por horário.
- **Botões:** - Em Solicitações Pendentes: `Aceitar` (Primário, verde) / `Recusar` (Secundário, vermelho/cinza).
  - Em Atendimentos do Dia: `Abrir Rota` (Integração com maps), `Entrar em contato via WhatsApp`.
- **Links:** - Abas de navegação inferior: "Agenda", "Solicitações", "Meu Perfil".
- **Considerações:** O design deve focar em operações de "um clique". Como o profissional está em trânsito, botões de aceitar/recusar e iniciar rota devem ter áreas de toque (touch targets) grandes (mínimo de 44x44px).

### INT-005 - Cadastro e Validação (Fisioterapeuta)

- **Tipo de contêiner:** Formulário Multi-step (Wizard)
- **Campos:** - Step 1 (Dados): Nome, CPF, Telefone.
  - Step 2 (Profissional): Número CREFITO, Especialidades.
  - Step 3 (Uploads): Input de arquivo para Foto de Perfil, Input de arquivo/câmera para Foto da Carteira do CREFITO.
  - Step 4 (Atendimento): Slider numérico para Raio de Atendimento (ex: 1 a 20 km), Input monetário para Valor da Sessão.
  - Step 5 (Disponibilidade): Checkboxes para dias da semana e inputs de tempo (Início/Fim do expediente).
- **Botões:** - `Avançar` / `Voltar` em cada etapa.
  - `Enviar Perfil para Aprovação` (No último step).
- **Links:** - "Termos de Uso" e "Política de Privacidade (LGPD)".
- **Considerações:** O sistema deve exibir um _Status Banner_ no topo após o envio ("Perfil em Análise", "Aprovado", "Rejeitado - Refazer Upload da Foto").

---

## Fluxo de Navegação

O fluxo macro divide-se em duas jornadas independentes que se encontram no momento da solicitação (Match):

**Jornada do Paciente:**

1. Acessa a Home (INT-001) e insere a localização e a dor.
2. Navega pela lista de profissionais próximos (INT-002).
3. Seleciona um card e visualiza o Perfil do Profissional (INT-003).
4. Escolhe um horário livre e clica em "Solicitar".
5. É redirecionado para o WhatsApp do profissional ou recebe um modal de sucesso informando que o profissional entrará em contato em até 2 horas.

**Jornada do Fisioterapeuta:**

1. Realiza o Cadastro e Configuração (INT-005).
2. Aguarda aprovação. Após aprovação, acessa o Dashboard (INT-004).
3. Recebe notificação push de nova solicitação.
4. Abre a aba de solicitações no Dashboard (INT-004), visualiza a distância e horários.
5. Clica em "Aceitar" e inicia a conversa de confirmação via WhatsApp.
6. No dia do atendimento, usa o botão "Abrir Rota" no card do paciente na Agenda.

---

## Diretrizes para IA

Ao interpretar este documento para a geração de protótipos de alta fidelidade (via código ou ferramentas de design), siga as seguintes regras:

- **Design System:** Utilize componentes de interface inspirados no Material Design 3 ou Apple Human Interface Guidelines, priorizando espaçamentos amplos e tipografia legível (mínimo 16px para textos de corpo), considerando a acessibilidade para pacientes mais velhos.
- **Paleta de Cores:** Assuma tons que transmitam saúde, limpeza e confiança (ex: azul turquesa, verde menta, branco e cinza claro). Use cores semânticas estritas para estados (verde para aceitar/sucesso, vermelho para recusar/erro).
- **Geração de Código Frontend:** Ao gerar componentes React ou React Native a partir destas interfaces, encapsule a lógica de agendamento e os modais de forma modular. Inclua sempre os estados de _Loading_ (esqueletos/shimmer effects) e _Empty States_ (ex: "Nenhum fisioterapeuta encontrado nesta região").
- **Conformidade:** Garanta que todos os formulários incluam consentimento explícito para o tratamento de dados (checkboxes não marcados por padrão), respeitando o RNF-001 (LGPD).
