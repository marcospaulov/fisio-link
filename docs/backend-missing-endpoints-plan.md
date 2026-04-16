# Planejamento: Endpoints e Schema Faltantes no Backend

> Branch: `feat/backend-planning-missing-endpoints`  
> Referência: PRD v1 (MVP "Conectar e Agendar") + análise da branch `develop`

---

## 1. Bug Crítico: Perfil do Profissional retorna vazio ("Perfil não encontrado")

### Causa raiz

O frontend chama `GET /professionals/:id` ao entrar na página de perfil (`/perfil/[id]`).  
**Este endpoint não existe no backend.** O controller atual expõe apenas:

```
GET /professionals          → lista todos os profissionais (com filtros)
```

Não existe `GET /professionals/:id`, então qualquer clique em um perfil gera 404 e o frontend exibe "Perfil não encontrado".

### Fix necessário

Adicionar ao `ProfessionalsController`:

```ts
@Get(':id')
async findProfessionalById(@Param('id') id: string) {
  return await this.usersService.findProfessionalById(Number(id));
}
```

E em `UsersService`:

```ts
async findProfessionalById(idUsuario: number) {
  const user = await this.prisma.usuario.findFirst({
    where: {
      idUsuario,
      role: UserRole.FISIOTERAPEUTA,
    },
    include: {
      endereco: true,
      fisioterapeuta: true,
    },
  });

  if (!user) throw new NotFoundException('Profissional não encontrado');
  return user;
}
```

---

## 2. Histórico de Agendamentos ("ainda não consigo ver histórico")

O modelo `Agendamento` não existe no schema. Sem ele, não há como registrar sessões, exibir histórico para paciente ou profissional, nem aceitar/recusar solicitações conforme o PRD (RFN-002).

---

## 3. Gaps do Schema vs PRD MVP

### 3.1 Campos faltantes no modelo `Fisioterapeuta`

| Campo | Motivo (PRD) |
|---|---|
| `bio` / `descricao` | RFN-001: "perfil detalhado com biografia" |
| `fotoPerfil` | RFN-001: "foto do profissional" |
| `statusVerificacao` | RFN-001: perfil só público após validação do CREFITO |
| `fotoDocumentoCrefito` | RFN-001: "profissional deve anexar foto do registro" |

### 3.2 Modelos inteiramente ausentes

| Modelo | Por quê é necessário (PRD) |
|---|---|
| `Agendamento` | RFN-002: paciente solicita sessão, profissional aceita/recusa em 2h |
| `Disponibilidade` | RFN-001/002: profissional define dias e horários disponíveis |
| `Avaliacao` | MVP Escopo v1: "perfil básico de avaliação 1 a 5 estrelas" |

---

## 4. Migrations de Schema Necessárias

### 4.1 Alterações em `Fisioterapeuta`

```prisma
enum StatusVerificacao {
  PENDENTE
  APROVADO
  REJEITADO
}

model Fisioterapeuta {
  // ... campos existentes ...
  bio                  String?
  fotoPerfil           String?   @map("foto_perfil")
  fotoDocumentoCrefito String?   @map("foto_documento_crefito")
  statusVerificacao    StatusVerificacao @default(PENDENTE) @map("status_verificacao")
  mediaAvaliacao       Float?    @default(0) @map("media_avaliacao")
  totalAvaliacoes      Int       @default(0) @map("total_avaliacoes")

  // novos relacionamentos
  disponibilidades     Disponibilidade[]
  agendamentosRecebidos Agendamento[]
  avaliacoes           Avaliacao[]
}
```

### 4.2 Novo modelo `Disponibilidade`

```prisma
enum DiaSemana {
  SEGUNDA
  TERCA
  QUARTA
  QUINTA
  SEXTA
  SABADO
  DOMINGO
}

model Disponibilidade {
  idDisponibilidade Int            @id @default(autoincrement()) @map("id_disponibilidade")
  idFisioterapeuta  Int            @map("id_fisioterapeuta")
  diaSemana         DiaSemana      @map("dia_semana")
  horaInicio        String         @map("hora_inicio")  // ex: "08:00"
  horaFim           String         @map("hora_fim")     // ex: "17:00"

  fisioterapeuta    Fisioterapeuta @relation(fields: [idFisioterapeuta], references: [idFisioterapeuta], onDelete: Cascade)

  @@map("disponibilidades")
}
```

### 4.3 Novo modelo `Agendamento`

```prisma
enum StatusAgendamento {
  PENDENTE
  CONFIRMADO
  CANCELADO
  CONCLUIDO
  EXPIRADO
}

model Agendamento {
  idAgendamento    Int               @id @default(autoincrement()) @map("id_agendamento")
  idPaciente       Int               @map("id_paciente")
  idFisioterapeuta Int               @map("id_fisioterapeuta")
  dataHora         DateTime          @map("data_hora")
  status           StatusAgendamento @default(PENDENTE)
  observacoes      String?
  expiresAt        DateTime?         @map("expires_at") // profissional tem 2h para responder

  paciente         Paciente          @relation(fields: [idPaciente], references: [idPaciente])
  fisioterapeuta   Fisioterapeuta    @relation(fields: [idFisioterapeuta], references: [idFisioterapeuta])
  avaliacao        Avaliacao?

  createdAt        DateTime          @default(now()) @map("created_at")
  updatedAt        DateTime          @updatedAt @map("updated_at")

  @@map("agendamentos")
}
```

### 4.4 Novo modelo `Avaliacao`

```prisma
model Avaliacao {
  idAvaliacao      Int          @id @default(autoincrement()) @map("id_avaliacao")
  idAgendamento    Int          @unique @map("id_agendamento")
  idFisioterapeuta Int          @map("id_fisioterapeuta")
  nota             Int          // 1 a 5
  comentario       String?

  agendamento      Agendamento  @relation(fields: [idAgendamento], references: [idAgendamento])
  fisioterapeuta   Fisioterapeuta @relation(fields: [idFisioterapeuta], references: [idFisioterapeuta])

  createdAt        DateTime     @default(now()) @map("created_at")

  @@map("avaliacoes")
}
```

---

## 5. Endpoints a Implementar

### 5.1 Profissionais (resolve bug do perfil)

| Método | Rota | Descrição | Auth |
|---|---|---|---|
| `GET` | `/professionals/:id` | Perfil público do profissional | Não |
| `GET` | `/professionals/:id/disponibilidade` | Slots disponíveis por mês | Não |
| `PATCH` | `/users/profile/fisioterapeuta` | Atualiza bio, foto, CREFITO | Sim |

### 5.2 Agendamentos (resolve bug do histórico)

| Método | Rota | Descrição | Auth |
|---|---|---|---|
| `POST` | `/agendamentos` | Paciente solicita sessão | Sim (PACIENTE) |
| `GET` | `/agendamentos/me` | Histórico do paciente logado | Sim (PACIENTE) |
| `GET` | `/agendamentos/profissional` | Agenda do fisioterapeuta logado | Sim (FISIO) |
| `PATCH` | `/agendamentos/:id/status` | Aceita ou recusa solicitação | Sim (FISIO) |
| `DELETE` | `/agendamentos/:id` | Cancela agendamento | Sim |

### 5.3 Avaliações

| Método | Rota | Descrição | Auth |
|---|---|---|---|
| `POST` | `/avaliacoes` | Paciente avalia sessão concluída | Sim (PACIENTE) |
| `GET` | `/professionals/:id/avaliacoes` | Lista avaliações do profissional | Não |

### 5.4 Disponibilidade

| Método | Rota | Descrição | Auth |
|---|---|---|---|
| `POST` | `/disponibilidade` | Fisioterapeuta cadastra disponibilidade | Sim (FISIO) |
| `GET` | `/disponibilidade/me` | Fisioterapeuta vê sua grade | Sim (FISIO) |
| `DELETE` | `/disponibilidade/:id` | Remove um slot | Sim (FISIO) |

---

## 6. Ordem de Implementação Sugerida

1. **[URGENTE] Fix bug perfil** — `GET /professionals/:id` (30 min)
2. **Migration schema** — adicionar campos em Fisioterapeuta + criar Agendamento, Disponibilidade, Avaliacao
3. **Módulo Agendamento** — CRUD + lógica de expiração em 2h (cron job ou campo `expiresAt`)
4. **Módulo Disponibilidade** — grade semanal do profissional
5. **Módulo Avaliação** — post-sessão, recalcula `mediaAvaliacao` no Fisioterapeuta
6. **Busca por geolocalização** — ordenar por distância real usando `latitude`/`longitude` (hoje ordena por data)

---

## 7. O Que Já Está Funcionando

- ✅ Registro de usuário (Paciente e Fisioterapeuta) via `/auth/register`
- ✅ Login via `/auth/login`
- ✅ Guard de autenticação com Clerk JWT
- ✅ Webhook Clerk para sincronização de usuário
- ✅ `GET /professionals` com filtros de especialidade, CEP e preço
- ✅ `PATCH /users/profile/fisioterapeuta` (crefito, especialidade, valor, raio)
- ✅ `PATCH /users/profile/paciente`
- ✅ `PATCH /users/profile/endereco`
- ✅ `GET /users/me`
