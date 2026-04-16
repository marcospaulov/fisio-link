# Frontend — O que falta implementar

> Referência: PRD MVP v1 + estado atual da branch `develop`

---

## 🔴 Bugs críticos (quebram fluxo existente)

### 1. ID do profissional errado na listagem

**Arquivo:** `src/utils/api.ts` → `normalizeProfessionalsResponse()`

O backend retorna `idUsuario` (número inteiro), mas o normalizador tenta ler:
```ts
record.id ?? record.userId ?? record.clerkId
```
Nenhum desses campos existe. Como resultado, o `id` fica sendo o **nome do profissional** em kebab-case, e o link `/perfil/dr-joao-silva` retorna 404 no backend.

**Fix:**
```ts
// Em normalizeProfessionalsResponse(), linha do id:
const id =
  asString(record.idUsuario) ??
  asString(record.id) ??
  asString(record.userId) ??
  name.toLowerCase().replace(/\s+/g, "-");
```

### 2. Perfil não lê dados aninhados do fisioterapeuta

**Arquivo:** `src/utils/api.ts` → `normalizeProfileResponse()`

O backend retorna os dados do profissional assim:
```json
{ "idUsuario": 42, "nome": "...", "fisioterapeuta": { "mediaAvaliacao": 4.8, "bio": "..." } }
```

Mas o normalizador lê direto do root (`data.rating`, `data.bio`) sem mergear com `data.fisioterapeuta`. Os campos ficam todos `null` / fallback.

**Fix:** mergear o objeto `fisioterapeuta` antes de normalizar:
```ts
// No início de normalizeProfileResponse():
const fisio = asRecord(data.fisioterapeuta);
const merged = { ...data, ...fisio }; // fisioterapeuta.bio sobrescreve root.bio etc.
// usar merged no lugar de data no restante da função
```

### 3. Mapeamentos de campo errados no perfil

Campos que o frontend procura vs o que o backend envia:

| Frontend procura | Backend envia | Fix |
|---|---|---|
| `data.rating` | `fisioterapeuta.mediaAvaliacao` | usar `merged.mediaAvaliacao` |
| `data.reviews` | `fisioterapeuta.totalAvaliacoes` | usar `merged.totalAvaliacoes` |
| `data.valorSessao` | `fisioterapeuta.valorAtendimento` | usar `merged.valorAtendimento` |
| `data.crefito` | `fisioterapeuta.crefito` | já resolve após merge |
| `data.especialidade` | `fisioterapeuta.especialidade` | já resolve após merge |

---

## 🟡 Páginas / funcionalidades ausentes

### 4. Sidebar do Dashboard — links sem rota

**Arquivo:** `src/consts/dashboard.ts`

```ts
{ href: "#", label: "Pacientes", icon: "group" },    // ← href="#", vai a lugar nenhum
{ href: "#", label: "Financeiro", icon: "payments" }, // ← idem
```

As páginas `/pacientes` e `/financeiro` não existem no Next.js ainda. Enquanto não forem criadas, substituir por links reais ou remover da sidebar.

### 5. Botão "Novo Agendamento" sem ação

**Arquivo:** `src/components/dashboard/organisms/DashboardSidebar.tsx` (ou similar)

O botão existe no layout mas não chama nenhum endpoint nem abre nenhum modal. Precisa:
- Abrir modal/drawer de seleção de profissional, ou
- Redirecionar para `/search`

### 6. Histórico de agendamentos do paciente

Endpoint disponível: `GET /agendamentos/me` 🔒

Não há página ou hook que consuma este endpoint. O paciente não consegue ver suas sessões agendadas.

**Sugestão de implementação:**
- Hook: `useAgendamentos()` → `GET /agendamentos/me`
- Página: `/historico` ou seção dentro do dashboard do paciente

### 7. Agendamento pelo perfil do profissional

Endpoint disponível: `POST /agendamentos` 🔒

A página `/perfil/[id]` exibe um `ProfileBookingCard` com calendário e horários, mas o botão de confirmar não envia nada para o backend.

**O que falta:**
- Ler `fisioterapeuta.disponibilidades` da response do `GET /professionals/:id` para popular o calendário com dias/horários reais
- Ao confirmar, chamar `POST /agendamentos` com `{ idFisioterapeuta, dataHora }`

### 8. Dashboard do fisioterapeuta — dados reais

Endpoint disponível: `GET /agendamentos/profissional` 🔒

O dashboard exibe "0 atendimentos confirmados hoje" com dados mockados. Precisa:
- Consumir `GET /agendamentos/profissional` para preencher a timeline
- Filtrar por data de hoje para "atendimentos do dia"
- Exibir solicitações pendentes (`status: "PENDENTE"`) no card "Novas solicitações"
- Implementar aceite/recusa via `PATCH /agendamentos/:id/status`

### 9. Avaliação pós-sessão

Endpoint disponível: `POST /avaliacoes` 🔒

Não existe nenhuma UI para o paciente avaliar uma sessão concluída. Sugestão: botão/modal na listagem do histórico quando `status === "CONCLUIDO"` e `avaliacao === null`.

### 10. Disponibilidade do fisioterapeuta

Endpoints disponíveis: `POST /disponibilidade`, `GET /disponibilidade/me`, `DELETE /disponibilidade/:id` 🔒

Nas Configurações do dashboard, o fisioterapeuta precisa conseguir definir sua grade semanal. Hoje a tela de configurações não tem esta seção.

---

## 🟢 O que já funciona (não mexer)

| Funcionalidade | Status |
|---|---|
| Registro de paciente | ✅ Integrado |
| Registro de fisioterapeuta | ✅ Integrado |
| Login | ✅ Integrado |
| Busca de profissionais (`GET /professionals`) | ✅ Integrado (com bug do ID acima) |
| Perfil do profissional (`GET /professionals/:id`) | ✅ Backend OK — frontend precisa dos fixes acima |
| Guard de autenticação (token no header) | ✅ Implementado |

---

## Como enviar o token nas chamadas autenticadas

O token vem na response do login/registro. Guardar no cookie/localStorage e enviar assim:

```ts
const token = getCookie("auth_token"); // ou localStorage.getItem(...)

fetch(`${process.env.NEXT_PUBLIC_API_URL}/agendamentos`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`,
  },
  body: JSON.stringify({ idFisioterapeuta: 7, dataHora: "2026-05-10T09:00:00" }),
});
```

O hook `useAuthCookie.ts` já existe no projeto — verificar se expõe o token para reutilizar.

---

## Prioridade sugerida

1. **Fix do ID** na `normalizeProfessionalsResponse` — desbloqueia o perfil
2. **Fix do merge** do `fisioterapeuta` no `normalizeProfileResponse` — exibe dados reais
3. **Agendamento pelo perfil** — fluxo principal do MVP
4. **Histórico do paciente** — segunda prioridade do MVP
5. **Dashboard do fisioterapeuta com dados reais** — terceira prioridade
6. Avaliação, disponibilidade, páginas Pacientes/Financeiro — pós-MVP
