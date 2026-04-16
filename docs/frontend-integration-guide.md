# Guia de Integração Frontend — Novos Endpoints

> Backend base URL: `NEXT_PUBLIC_API_URL` (ex: `http://localhost:3001`)  
> Endpoints autenticados exigem header: `Authorization: Bearer <token>`

---

## 1. Perfil do Profissional (fix do bug "Perfil não encontrado")

### `GET /professionals/:id`

Retorna o perfil completo de um profissional pelo `idUsuario`.

**O frontend já chama este endpoint em `useProfile.ts`** — agora ele existe e vai funcionar.

```ts
// Exemplo de response
{
  idUsuario: 42,
  nome: "Dr. João Silva",
  email: "joao@email.com",
  telefone: "11999998888",
  endereco: { cidade: "São Paulo", estado: "SP", cep: "01310-100", ... },
  fisioterapeuta: {
    idFisioterapeuta: 7,
    crefito: "123456-F",
    especialidade: "Ortopedia",
    bio: "Especialista em reabilitação pós-cirúrgica...",
    fotoPerfil: "https://...",
    valorAtendimento: "150.00",
    raioAtendimento: 15,
    statusVerificacao: "APROVADO",   // PENDENTE | APROVADO | REJEITADO
    mediaAvaliacao: 4.8,
    totalAvaliacoes: 23,
    disponibilidades: [
      { idDisponibilidade: 1, diaSemana: "SEGUNDA", horaInicio: "08:00", horaFim: "17:00" }
    ],
    avaliacoes: [
      { nota: 5, comentario: "Excelente!", createdAt: "2026-04-10T..." }
    ]
  }
}
```

**Atenção:** a listagem `GET /professionals` agora só retorna profissionais com `statusVerificacao: "APROVADO"`. Para desenvolvimento/testes, atualize diretamente no banco: `UPDATE fisioterapeutas SET status_verificacao = 'APROVADO' WHERE id_fisioterapeuta = X`.

---

## 2. Agendamentos

### `POST /agendamentos` — Paciente solicita sessão
**Auth:** Paciente

```ts
// Body
{ idFisioterapeuta: 7, dataHora: "2026-05-10T09:00:00", observacoes?: "Dor no joelho" }

// Response: objeto Agendamento com status "PENDENTE"
// O profissional tem 2h para aceitar (campo expiresAt)
```

### `GET /agendamentos/me` — Histórico do paciente
**Auth:** Paciente

```ts
// Response: array de agendamentos com dados do fisioterapeuta e avaliação
[{
  idAgendamento: 1,
  dataHora: "2026-05-10T09:00:00",
  status: "PENDENTE",            // PENDENTE | CONFIRMADO | CANCELADO | CONCLUIDO | EXPIRADO
  observacoes: "Dor no joelho",
  fisioterapeuta: { usuario: { nome: "Dr. João", email: "..." } },
  avaliacao: null                // preenchido após avaliar
}]
```

### `GET /agendamentos/profissional` — Agenda do fisioterapeuta
**Auth:** Fisioterapeuta

```ts
// Response: array de agendamentos com dados do paciente
[{
  idAgendamento: 1,
  dataHora: "2026-05-10T09:00:00",
  status: "PENDENTE",
  paciente: { usuario: { nome: "Maria", email: "...", telefone: "..." } }
}]
```

### `PATCH /agendamentos/:id/status` — Aceitar/recusar/cancelar
**Auth:** Fisioterapeuta (CONFIRMADO ou CANCELADO) | Paciente (apenas CANCELADO)

```ts
// Body
{ status: "CONFIRMADO" }  // ou "CANCELADO"
```

---

## 3. Disponibilidade do Profissional

### `POST /disponibilidade` — Fisioterapeuta adiciona slot
**Auth:** Fisioterapeuta

```ts
// Body
{ diaSemana: "SEGUNDA", horaInicio: "08:00", horaFim: "17:00" }
// diaSemana: "SEGUNDA" | "TERCA" | "QUARTA" | "QUINTA" | "SEXTA" | "SABADO" | "DOMINGO"
```

### `GET /disponibilidade/me` — Grade do fisioterapeuta logado
**Auth:** Fisioterapeuta

```ts
// Response
[{ idDisponibilidade: 1, diaSemana: "SEGUNDA", horaInicio: "08:00", horaFim: "17:00" }]
```

### `DELETE /disponibilidade/:id` — Remove slot
**Auth:** Fisioterapeuta

---

## 4. Avaliações

### `POST /avaliacoes` — Paciente avalia sessão concluída
**Auth:** Paciente

```ts
// Body — só funciona se o agendamento tiver status "CONCLUIDO"
{ idAgendamento: 1, nota: 5, comentario?: "Excelente profissional!" }
```

### `GET /avaliacoes/profissional/:id` — Lista pública de avaliações
**Auth:** Não obrigatório

```ts
// :id = idFisioterapeuta (não idUsuario)
// Response: array de avaliações com nome do paciente
```

---

## 5. Campos novos no perfil do fisioterapeuta

### `PATCH /users/profile/fisioterapeuta`
**Auth:** Fisioterapeuta — agora aceita campos adicionais:

```ts
{
  crefito: "123456-F",
  especialidade: "Ortopedia",
  valorAtendimento: 150,
  raioAtendimento: 15,
  bio: "Texto sobre o profissional...",        // NOVO
  fotoPerfil: "https://url-da-foto.jpg",       // NOVO
  fotoDocumentoCrefito: "https://url-doc.jpg"  // NOVO
}
```

---

## 6. Como rodar a migration e gerar o client

Após fazer pull desta branch, execute dentro de `apps/backend`:

```bash
# Aplica as migrations e cria as tabelas novas
npx prisma migrate dev --name add-agendamentos-avaliacoes-disponibilidade

# Regenera o Prisma Client
npx prisma generate

# Reinicia o backend
npm run start:dev
```

---

## 7. Fluxo completo: Paciente → Perfil → Agendamento

```
1. GET /professionals?especialidade=ortopedia&cep=01310100
   → lista profissionais aprovados

2. GET /professionals/42
   → perfil completo com disponibilidades e avaliações

3. POST /agendamentos  { idFisioterapeuta: 7, dataHora: "...", observacoes: "..." }
   → cria agendamento PENDENTE (fisio tem 2h para responder)

4. GET /agendamentos/me
   → paciente acompanha status do agendamento

5. PATCH /agendamentos/1/status  { status: "CONFIRMADO" }  (pelo fisio)
   → agendamento confirmado

6. [após sessão] POST /avaliacoes  { idAgendamento: 1, nota: 5 }
   → avaliação registrada e média do fisio atualizada
```
