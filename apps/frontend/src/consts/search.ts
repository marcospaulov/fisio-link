export type Professional = {
  id: string;
  databaseId: number;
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

export type DistanceOption = {
  label: string;
  value: string;
};

export type SortOption = {
  label: string;
  value: "relevance" | "price" | "rating";
};

export const BUSCA_CONTENT = {
  filters: {
    title: "Filtros",
    specialty: {
      label: "Especialidade",
      options: [
        "Traumato-Ortopedia",
        "Neurofuncional",
        "Respiratória",
        "Geriatria",
        "Pediatria",
        "Esportiva",
        "Outra",
      ],
    },
    price: {
      label: "Preço por Sessão",
      min: "R$ 80",
      max: "R$ 1000+",
    },
    distance: {
      label: "Distância Máxima",
      options: [
        { label: "Até 5 km", value: "5" },
        { label: "Até 10 km", value: "10" },
        { label: "Até 20 km", value: "20" },
        { label: "Qualquer distância", value: "any" },
      ],
    },
    cep: {
      label: "CEP",
      placeholder: "Ex: 01310100",
    },
    clearButton: "Limpar Filtros",
  },
  promo: {
    title: "Seja FisioLink Premium",
    description: "Destaque seu perfil nas buscas e ganhe 2x mais visibilidade.",
    cta: "Saber Mais",
  },
  feed: {
    title: "Profissionais Disponíveis",
    empty: "Nenhum profissional encontrado para os filtros selecionados.",
    errorMessage: "Erro ao carregar profissionais. Tente novamente.",
    retryLabel: "Tentar novamente",
    sortLabel: "Ordenar por:",
    sortOptions: [
      { label: "Relevância", value: "relevance" },
      { label: "Menor valor", value: "price" },
      { label: "Melhor avaliação", value: "rating" },
    ],
    loadMore: "Carregar mais profissionais",
    sessionFrom: "Sessão a partir de",
    nextSlot: "Próximo horário",
    serviceType: "Atendimento",
    viewProfile: "Ver Perfil",
    scheduleAppointment: "Agendar",
    availableNow: "Disponível agora",
  },
};