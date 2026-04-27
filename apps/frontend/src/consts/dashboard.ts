export type DashboardTone = "brand" | "success" | "accent";

export type DashboardUser = {
    fullName: string;
    role: string;
    imageUrl: string;
    firstName: string;
};

export type DashboardAppointment = {
    id: string;
    timeLabel: string;
    patientName: string;
    details: string;
    location?: string;
    patientPhone?: string;
    isCurrent?: boolean;
};

export type DashboardRequest = {
    id: string;
    name: string;
    service: string;
    distanceLabel: string;
    avatarUrl?: string;
    initials?: string;
};

export type DashboardStat = {
    id: string;
    label: string;
    value: string;
    icon: string;
    tone: DashboardTone;
};

export type DashboardRouteInfo = {
    destination: string;
    distanceLabel: string;
    imageUrl: string;
    imageAlt: string;
};

export type DashboardSidebarNavItem = {
    href: string;
    label: string;
    icon: string;
    isActive?: boolean;
};

export type DashboardData = {
    user: DashboardUser;
    todayAppointmentsCount: number;
    todayLabel: string;
    timeline: DashboardAppointment[];
    pendingRequests: DashboardRequest[];
    stats: DashboardStat[];
    route: DashboardRouteInfo;
};

const DASHBOARD_SIDEBAR_NAV_ITEMS: readonly DashboardSidebarNavItem[] = [
    { href: "/dashboard", label: "Agenda do dia", icon: "calendar_month" },
    { href: "/dashboard/disponibilidade", label: "Horários", icon: "schedule" },
    { href: "/dashboard/pacientes", label: "Pacientes", icon: "group" },
];

export const DASHBOARD_CONTENT = {
    sidebar: {
        brand: "FisioLink Pro",
        subtitle: "Visão geral da sua rotina",
        actions: {
            newSchedule: "Novo Agendamento",
            settings: "Configurações",
            logout: "Encerrar sessão",
            addIcon: "add",
            settingsIcon: "settings",
            logoutIcon: "logout",
        },
        navItems: DASHBOARD_SIDEBAR_NAV_ITEMS,
    },
    header: {
        title: "Sua agenda de hoje",
        greetingPrefix: "Bom dia",
        appointmentMiddle: "você tem",
        appointmentSuffix: "atendimentos confirmados para hoje.",
    },
    timeline: {
        title: "Atendimentos do dia",
        currentTag: "Em andamento",
        routeButton: "Rota",
        whatsappButton: "Contato",
    },
    map: {
        eyebrow: "Próxima visita",
    },
    requests: {
        title: "Novas solicitações",
        distanceIcon: "distance",
        reject: "Dispensar",
        accept: "Confirmar",
        history: "Abrir histórico de solicitações",
    },
    stats: {
        defaultLabel: "Sem dados",
    },
    states: {
        loading: "Carregando seu painel...",
        error: "Não foi possível carregar seu painel agora.",
        retry: "Tentar novamente",
        emptyTimeline: "Nenhum atendimento agendado para hoje.",
        emptyRequests: "Nenhuma solicitação pendente no momento.",
    },
} as const;
