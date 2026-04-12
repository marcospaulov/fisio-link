export type Professional = {
  id: string;
  name: string;
  specialties: string;
  image: string;
  imageAlt: string;
  rating: string;
  reviews: string;
  distance: string;
  isAvailable: boolean;
  sessionPrice: string;
  nextSlot?: string;
  nextSlotAvailable?: boolean;
  serviceType?: string;
  cep?: string;
};

export const BUSCA_CONTENT = {
  filters: {
    title: "Filtros",
    icon: "tune",
    specialty: {
      label: "Especialidade",
      options: ["Traumato-Ortopedia", "Fisioterapia Esportiva", "RPG", "Geriatria"],
    },
    price: {
      label: "Preço por Sessão",
      min: "R$ 80",
      max: "R$ 450+",
    },
    distance: {
      label: "Distância Máxima",
      options: ["Até 5 km", "Até 10 km", "Até 20 km", "Qualquer distância"],
    },
    cep: {
      label: "CEP ou Endereço",
      placeholder: "Ex: 01310-100",
    },
    clearButton: "Limpar Filtros",
  },
  promo: {
    title: "Seja FisioLink Premium",
    description: "Destaque seu perfil nas buscas e ganhe 2x mais visibilidade.",
    cta: "Saber Mais",
    icon: "workspace_premium",
  },
  feed: {
    title: "Profissionais Disponíveis",
    empty: "Nenhum profissional encontrado para os filtros selecionados.",
    errorMessage: "Erro ao carregar profissionais. Tente novamente.",
    retryLabel: "Tentar novamente",
    sortLabel: "Ordenar por:",
    sortValue: "Relevância",
    loadMore: "Carregar mais profissionais",
    sessionFrom: "Sessão a partir de",
    nextSlot: "Próximo horário",
    serviceType: "Atendimento",
    viewProfile: "Ver Perfil",
    availableNow: "Disponível agora",
  },
};