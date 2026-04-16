# Backend — O que está implementado

> Base URL: `NEXT_PUBLIC_API_URL` (ex: `http://localhost:3001`)  
> Autenticação: header `Authorization: Bearer <token>` (token JWT do Clerk)

---

## Autenticação

### `POST /auth/register`
Cria usuário no Clerk e no banco local.

```json
// Body
{
  "name": "João Silva",
  "email": "joao@email.com",
  "password": "senha123",
  "role": "PACIENTE",              // ou "FISIOTERAPEUTA"
  "telefone": "11999998888",
  "cpf": "123.456.789-00",        // só PACIENTE
  "convenio": "Unimed",           // só PACIENTE
  "cuidados": "Pós-operatório",   // só PACIENTE
  "crefito": "123456-F",          // só FISIOTERAPEUTA
  "especialidade": "Ortopedia",   // só FISIOTERAPEUTA
  "valorSessao": "150.00",        // só FISIOTERAPEUTA
  "raioAtendimento": 15,          // só FISIOTERAPEUTA, em km
  "endereco": {
    "cep": "01310-100",
    "rua": "Av. Paulista",
    "numero": "1000",
    "bairro": "Bela Vista",
    "cidade": "São Paulo",
    "estado": "SP",
    "complemento": "Apto 42"      // opcional
  }
}

// Response 201
{
  "token": "eyJ...",
  "role": "PACIENTE",
  "clerkId": "user_abc123",
  "email": "joao@email.com",
  "name": "João Silva"
}
```

### `POST /auth/login`
```json
// Body
{ "email": "joao@email.com", "password": "senha123" }

// Response 200 — mesmo formato do register
{ "token": "eyJ...", "role": "PACIENTE", "clerkId": "...", ... }
```

---

## Usuário logado

### `GET /users/me` 🔒
Retorna os dados completos do usuário autenticado.

```json
// Response
{
  "idUsuario": 42,
  "clerkId": "user_abc123",
  "nome": "João Silva",
  "email": "joao@email.com",
  "telefone": "11999998888",
  "role": "PACIENTE",
  "endereco": { "cidade": "São Paulo", "estado": "SP", "cep": "01310-100", ... },
  "paciente": { "idPaciente": 1, "cpf": "...", "convenio": "Unimed" },
  "fisioterapeuta": null
}
```

### `PATCH /users/profile/fisioterapeuta` 🔒
Atualiza dados profissionais do fisioterapeuta.
```json
// Body (todos opcionais exceto crefito)
{
  "crefito": "123456-F",
  "especialidade": "Ortopedia",
  "valorAtendimento": 150,
  "raioAtendimento": 15,
  "bio": "Especialista em reabilitação...",
  "fotoPerfil": "https://url-da-foto.jpg",
  "fotoDocumentoCrefito": "https://url-doc.jpg"
}
```

### `PATCH /users/profile/paciente` 🔒
```json
{ "cpf": "123.456.789-00", "convenio": "Unimed", "descricao": "Pós-op joelho" }
```

### `PATCH /users/profile/endereco` 🔒
```json
{ "cep": "01310-100", "rua": "Av. Paulista", "numero": "1000", "bairro": "Bela Vista", "cidade": "São Paulo", "estado": "SP" }
```

---

## Busca de Profissionais

### `GET /professionals`
Lista profissionais **aprovados**. Todos os filtros são opcionais.

```
GET /professionals?especialidade=Ortopedia&cep=01310100&precoMax=200&ordenar=rating
```

| Parâmetro | Tipo | Valores |
|---|---|---|
| `especialidade` | string | texto livre, busca insensível a maiúsculas |
| `cep` | string | busca por CEP do profissional |
| `precoMax` | number | valor máximo da sessão em reais |
| `ordenar` | string | `relevance` \| `price` \| `rating` |

```json
// Response — array de usuários com dados aninhados
[
  {
    "idUsuario": 42,
    "nome": "Dr. João Silva",
    "email": "joao@email.com",
    "endereco": { "cidade": "São Paulo", "estado": "SP", "cep": "01310-100" },
    "fisioterapeuta": {
      "idFisioterapeuta": 7,
      "crefito": "123456-F",
      "especialidade": "Ortopedia",
      "valorAtendimento": "150.00",
      "raioAtendimento": 15,
      "statusVerificacao": "APROVADO",
      "mediaAvaliacao": 4.8,
      "totalAvaliacoes": 23
    }
  }
]
```

> ⚠️ **Campo ID:** O backend retorna `idUsuario` (número inteiro), não `id`.  
> O frontend deve usar `idUsuario` como identificador nas rotas de perfil.

### `GET /professionals/:id`
Perfil completo de um profissional. `:id` = `idUsuario`.

```json
// Response — inclui disponibilidades e últimas 10 avaliações
{
  "idUsuario": 42,
  "nome": "Dr. João Silva",
  "fisioterapeuta": {
    "idFisioterapeuta": 7,
    "bio": "Especialista em...",
    "fotoPerfil": "https://...",
    "mediaAvaliacao": 4.8,
    "totalAvaliacoes": 23,
    "statusVerificacao": "APROVADO",
    "disponibilidades": [
      { "idDisponibilidade": 1, "diaSemana": "SEGUNDA", "horaInicio": "08:00", "horaFim": "17:00" }
    ],
    "avaliacoes": [
      { "nota": 5, "comentario": "Excelente!", "createdAt": "2026-04-10T..." }
    ]
  }
}
```

---

## Agendamentos

### `POST /agendamentos` 🔒 (PACIENTE)
```json
// Body
{
  "idFisioterapeuta": 7,
  "dataHora": "2026-05-10T09:00:00",
  "observacoes": "Dor no joelho direito"
}
// Response: agendamento criado com status "PENDENTE"
// O profissional tem 2h para aceitar (campo expiresAt)
```

### `GET /agendamentos/me` 🔒 (PACIENTE)
Histórico de agendamentos do paciente logado.
```json
[{
  "idAgendamento": 1,
  "dataHora": "2026-05-10T09:00:00",
  "status": "PENDENTE",
  "observacoes": "Dor no joelho",
  "fisioterapeuta": { "usuario": { "nome": "Dr. João", "email": "..." } },
  "avaliacao": null
}]
```

### `GET /agendamentos/profissional` 🔒 (FISIOTERAPEUTA)
Agenda do fisioterapeuta logado.
```json
[{
  "idAgendamento": 1,
  "dataHora": "2026-05-10T09:00:00",
  "status": "PENDENTE",
  "paciente": { "usuario": { "nome": "Maria", "telefone": "11..." } }
}]
```

### `PATCH /agendamentos/:id/status` 🔒
Atualiza status de um agendamento.
```json
// Body
{ "status": "CONFIRMADO" }   // fisio: CONFIRMADO ou CANCELADO
{ "status": "CANCELADO" }    // paciente: só CANCELADO

// Valores possíveis de status: PENDENTE | CONFIRMADO | CANCELADO | CONCLUIDO | EXPIRADO
```

---

## Disponibilidade

### `POST /disponibilidade` 🔒 (FISIOTERAPEUTA)
```json
// Body
{ "diaSemana": "SEGUNDA", "horaInicio": "08:00", "horaFim": "17:00" }
// diaSemana: SEGUNDA | TERCA | QUARTA | QUINTA | SEXTA | SABADO | DOMINGO
```

### `GET /disponibilidade/me` 🔒 (FISIOTERAPEUTA)
Retorna a grade do fisioterapeuta logado.

### `DELETE /disponibilidade/:id` 🔒 (FISIOTERAPEUTA)

---

## Avaliações

### `POST /avaliacoes` 🔒 (PACIENTE)
Só funciona para agendamentos com status `CONCLUIDO`.
```json
{ "idAgendamento": 1, "nota": 5, "comentario": "Excelente profissional!" }
```

### `GET /avaliacoes/profissional/:id`
Lista pública. `:id` = `idFisioterapeuta` (não `idUsuario`).

---

## Outros

### `GET /health`
Healthcheck. Retorna `{ status: "ok" }`.

### `POST /webhooks/clerk`
Endpoint para webhooks do Clerk (sync de usuário). **Não chamar diretamente.**

---

## Modelos do Banco

```
Usuario         → clerkId, email, nome, telefone, role (PACIENTE|FISIOTERAPEUTA|ADMIN)
Endereco        → cep, rua, numero, bairro, cidade, estado, latitude, longitude
Fisioterapeuta  → crefito, especialidade, bio, fotoPerfil, valorAtendimento,
                  raioAtendimento, statusVerificacao, mediaAvaliacao, totalAvaliacoes
Paciente        → cpf, convenio, descricao
Disponibilidade → diaSemana, horaInicio, horaFim
Agendamento     → dataHora, status, observacoes, expiresAt
Avaliacao       → nota (1-5), comentario
```

## Status de verificação do fisioterapeuta

| Valor | Significado |
|---|---|
| `PENDENTE` | Recém cadastrado, aguardando validação manual |
| `APROVADO` | Visível na busca, pode receber agendamentos |
| `REJEITADO` | CREFITO inválido, perfil bloqueado |

> Em desenvolvimento: aprovar manualmente via `npx prisma studio` ou SQL direto:
> ```sql
> UPDATE fisioterapeutas SET status_verificacao = 'APROVADO' WHERE id_fisioterapeuta = 1;
> ```
