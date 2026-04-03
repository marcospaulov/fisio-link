# Design System

Este documento define os padrões de implementação para o projeto **FisioLink**. O objetivo é garantir uma interface **acessível, confiável e moderna**, assegurando consistência visual, previsibilidade e independência de framework para a plataforma de fisioterapia domiciliar.

------------------------------------------------------------------------

## 1. Core Tokens (Variáveis de Sistema)

### 1.1 Cores Semânticas

``` json
{
  "theme": "light",
  "colors": {
    "brand": {
      "primary": "#00E5D1",
      "primary-hover": "#00C4B3",
      "accent": "#00A896",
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
      "success": "#10B981",
      "error": "#EF4444",
      "warning": "#F59E0B"
    }
  }
}
```

#### Diretrizes

- Tokens são a única fonte de verdade para cores.
- Evitar valores hardcoded na implementação.
- Estados interativos devem derivar de tokens semânticos.

------------------------------------------------------------------------

### 1.2 Geometria e Elevação

``` json
{
  "rounding": {
    "standard": "12px",
    "pill": "9999px",
    "card": "20px"
  },
  "elevation": {
    "soft": "0 2px 10px rgba(0,0,0,0.05)",
    "premium": "0 10px 25px -5px rgba(0,0,0,0.08)",
    "hover": "0 15px 30px -10px rgba(0,229,209,0.15)"
  }
}
```

#### Diretrizes

- Elevação comunica hierarquia.
- Hover deve sempre aumentar percepção de profundidade.
- Evitar sombras excessivas fora dos padrões definidos.

------------------------------------------------------------------------

## 2. Componentes de Alta Fidelidade

### 2.1 Card de Profissional / Especialidade

#### Container

- Background: `neutral.canvas`
- Borda: `1px solid neutral.border`
- Border-radius: `rounding.card`
- Sombra padrão: `elevation.soft`

#### Hover

- Transição para `elevation.premium`
- Duração recomendada: `300ms`
- Transição suave e não abrupta

#### Imagem

- Padding interno: `0px` (para cards de profissional) ou `8px` (para ícones)
- Border-radius interno: `rounding.standard`
- Selos de "CREFITO Verificado" devem estar posicionados sobre a imagem com contraste alto.

#### Badges

Exemplo: "Sessão a partir de R$ 180" - Fundo: `brand.primary-soft` - Texto: `brand.accent` - Sempre utilizar tokens de status ou marca quando aplicável.

------------------------------------------------------------------------

### 2.2 Botões (Actions)

#### Estilo Primário

- Background: `brand.primary`
- Sem borda
- Texto: `text-strong` (para garantir contraste de 4.5:1)
- Peso tipográfico: `600`

#### Interação

- Hover com leve aumento de profundidade ou alteração de brilho.
- Transição suave entre 200ms e 300ms.
- Estados obrigatórios: hover, focus, disabled.

------------------------------------------------------------------------

### 2.3 Header (Glassmorphism)

#### Efeito Visual

- Aplicar `backdrop-filter: blur(12px)`
- Fundo derivado de `brand.glass-bg`

#### Borda

- Apenas borda inferior.
- Cor baseada em `neutral.border`.

------------------------------------------------------------------------

## 3. Regras de Layout e UX

### Grid

- Espaçamento fixo de `32px` entre colunas principais no desktop.

### Container

- Centralizado.
- Largura máxima recomendada: `1280px`.

### Empty States

- Ícones lineares leves em `neutral.text-muted`.
- Texto centralizado.
- Linguagem clara e humana ("Nenhum profissional encontrado nesta região").

### Loading

- Utilizar Skeleton Screens para listas de busca e dashboard.
- Gradiente pulsante discreto de `neutral.surface` para `neutral.border`.
- Estrutura deve refletir exatamente o layout final dos cards.

------------------------------------------------------------------------

## 4. Tipografia

### Font Family

`'Outfit', 'Inter', system-ui, sans-serif`

### Headings (H1/H2)

- Peso: `700`
- Letter-spacing: `-0.01em`

### Body

- Peso: `400`
- Tamanho mínimo: `16px` para garantir acessibilidade.
- Line-height: `1.6`

------------------------------------------------------------------------

## 5. Princípios Estruturais

1. Tokens são obrigatórios e centralizados.
2. Componentes devem ser semanticamente nomeados.
3. Estados visuais são obrigatórios (hover, focus, loading, disabled).
4. Acessibilidade (contraste e áreas de toque) é prioridade máxima.
5. O sistema deve ser escalável para futuras especialidades e fluxos.

------------------------------------------------------------------------