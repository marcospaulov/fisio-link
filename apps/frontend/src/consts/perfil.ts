export type ProfileIconName =
    | "location_on"
    | "star"
    | "chat"
    | "person"
    | "list_alt"
    | "calendar_today"
    | "chevron_left"
    | "chevron_right"
    | "verified";

export type ProfileProfessional = {
    id: string;
    name: string;
    title: string;
    location: string;
    ratingLabel: string;
    avatarAlt: string;
    avatarUrl: string;
    coverImageUrl: string;
    verificationLabel: string;
    verificationIcon: ProfileIconName;
    messageLabel: string;
};

export type ProfileDetail = {
    id: string;
    label: string;
    value: string;
};

export type ProfileBooking = {
    monthLabel: string;
    weekDays: string[];
    days: ProfileCalendarDay[];
    timeSlots: ProfileTimeSlot[];
};

export type ProfileData = {
    id: string;
    bio: string;
    professional: ProfileProfessional;
    details: ProfileDetail[];
    services: ProfileService[];
    booking: ProfileBooking;
};

export type ProfileService = {
    id: string;
    name: string;
    price: string;
};

export type ProfileCalendarDay = {
    id: string;
    label: string;
    isAvailable: boolean;
    isSelected?: boolean;
};

export type ProfileTimeSlot = {
    id: string;
    label: string;
    isAvailable: boolean;
    isSelected?: boolean;
};

export const PROFILE_CONTENT = {
    hero: {
        locationIcon: "location_on",
        ratingIcon: "star",
        messageIcon: "chat",
    },
    about: {
        title: "Sobre",
        icon: "person",
    },
    services: {
        title: "Servicos",
        icon: "list_alt",
    },
    booking: {
        title: "Agendar Atendimento",
        titleIcon: "calendar_today",
        previousMonthIcon: "chevron_left",
        nextMonthIcon: "chevron_right",
        requestIcon: "chat",
        previousMonthLabel: "Mes anterior",
        nextMonthLabel: "Proximo mes",
        availableTimesLabel: "Horarios disponiveis",
        whatsappLabel: "Solicitar Agendamento via WhatsApp",
        whatsappHelper:
            "Ao clicar, voce sera redirecionado para o chat direto com o profissional.",
    },
    whatsapp: {
        iconLabel: "WhatsApp",
    },
    states: {
        loading: "Carregando perfil...",
        error: "Nao foi possivel carregar o perfil agora.",
        retry: "Tentar novamente",
        notFound: "Perfil nao encontrado.",
        backToSearch: "Voltar para busca",
    },
} as const;

export const DEFAULT_PROFILE_BOOKING: ProfileBooking = {
    monthLabel: "Outubro 2026",
    weekDays: ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sab"],
    days: [
        { id: "24", label: "24", isAvailable: true, isSelected: true },
        { id: "25", label: "25", isAvailable: true },
        { id: "26", label: "26", isAvailable: true },
        { id: "27", label: "27", isAvailable: true },
        { id: "28", label: "28", isAvailable: true },
        { id: "29", label: "29", isAvailable: false },
        { id: "30", label: "30", isAvailable: false },
    ],
    timeSlots: [
        { id: "09:00", label: "09:00", isAvailable: true, isSelected: true },
        { id: "10:30", label: "10:30", isAvailable: true },
        { id: "14:00", label: "14:00", isAvailable: true },
        { id: "15:30", label: "15:30", isAvailable: true },
        { id: "17:00", label: "17:00", isAvailable: true },
        { id: "18:30", label: "18:30", isAvailable: false },
    ],
};