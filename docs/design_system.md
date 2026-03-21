# Design System: FisioLink

Este documento define os padrões de design e implementação para o projeto **FisioLink**. O objetivo é garantir uma interface acessível, confiável e moderna para conectar pacientes e fisioterapeutas, assegurando consistência visual e alta performance (HealthTech focus).

---

## 1. Core Tokens (Variáveis de Sistema)

### 1.1 Cores Semânticas

As cores foram escolhidas para transmitir higiene, saúde e tranquilidade.

```json
{
  "theme": "light",
  "colors": {
    "brand": {
      "primary": "#00E5D1", // Turquesa Vibrante
      "primary-soft": "#E0F9F6", // Verde Menta Suave (fundo de cards)
      "secondary": "#00A896", // Turquesa Escuro (interações)
      "glass-bg": "rgba(255, 255, 255, 0.85)"
    },
    "neutral": {
      "surface": "#F8FAFC",
      "canvas": "#FFFFFF",
      "border": "#E2E8F0",
      "text-strong": "#1E293B",
      "text-muted": "#64748B"
    },
    "status": {
      "success": "#10B981", // Aceitar solicitação
      "error": "#EF4444", // Recusar/Erro
      "warning": "#F59E0B"
    }
  }
}
```

### 1.2 Geometria e Elevação

Foco em formas amigáveis (arredondadas) para transmitir acolhimento.

```json
{
  "rounding": {
    "standard": "16px",
    "pill": "9999px",
    "card": "24px",
    "input": "12px"
  },
  "elevation": {
    "soft": "0 2px 10px rgba(0,0,0,0.05)",
    "premium": "0 10px 25px -5px rgba(0,0,0,0.08)",
    "active": "0 15px 30px -10px rgba(0,229,209,0.2)"
  }
}
```

---

## 2. Componentes de Alta Fidelidade

### 2.1 Card de Especialidade / Profissional

- **Container**: Fundo `neutral.canvas` com bordas suaves.
- **Destaque**: Uso de `brand.primary-soft` em ícones ou fundos secundários para indicar categoria selecionada.
- **Acessibilidade**: Touch targets de no mínimo 48px.

### 2.2 Botões de Ação (CTAs)

- **Primário**: Background `brand.primary`, texto em cor de alto contraste (`text-strong` ou branco conforme legibilidade).
- **Feedback Visual**: Sombra `elevation.active` ao interagir ou selecionar.
- **Micro-copy**: Instruções claras como "Solicitar Agendamento" ou "Buscar".

### 2.3 Seletor de Horários (Chips)

- **Estado Inativo**: Borda fina e fundo neutro.
- **Estado Ativo**: Fundo `brand.primary` com texto em negrito.
- **Layout**: Grid responsiva (2 colunas no mobile, 4+ no desktop).

---

## 3. Regras de Layout e UX

### Mobile-First vs. Desktop

- **Mobile**: Navegação via `Bottom Tab Bar` para uso com uma mão (em trânsito).
- **Desktop**: Navegação superior (`Header`) e layouts de 2 colunas (Filtros à esquerda, Resultados à direita).

### Estados de Carregamento (Loading)

- **Skeleton Screens**: Obrigatório para listas de busca. Deve refletir a geometria dos cards finais com um gradiente pulsante de `neutral.surface` para `neutral.border`.

### Acessibilidade (RNF-001)

- **Contraste**: Mínimo de 4.5:1 para textos informativos.
- **Tipografia**: Uso de pesos variados (400, 600, 700) para hierarquia clara sem depender apenas de cores.

---

## 4. Tipografia

### Font Family

`'Outfit', 'Inter', system-ui, sans-serif` (Foco em legibilidade e modernidade).

- **Headings (H1/H2)**: Peso 700, Letter-spacing -0.01em.
- **Body**: Peso 400, Tamanho mínimo 16px para garantir leitura por idosos.

---

## 5. Princípios do FisioLink

1. **Confiança**: Selos de "CREFITO Verificado" em destaque.
2. **Clareza**: Informações de preço e distância visíveis antes do clique.
3. **Agilidade**: Fluxo de agendamento reduzido ao mínimo de passos possíveis.
4. **Humanização**: Uso extensivo de fotos reais e avatares amigáveis.
