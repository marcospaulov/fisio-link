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
    { href: "/dashboard", label: "Agenda do dia", icon: "calendar_month", isActive: true },
    { href: "#", label: "Pacientes", icon: "group" },
    { href: "#", label: "Financeiro", icon: "payments" },
];

export const DASHBOARD_CONTENT = {
    sidebar: {
        brand: "FisioLink Pro",
        subtitle: "Visao geral da sua rotina",
        actions: {
            newSchedule: "Novo Agendamento",
            settings: "Configuracoes",
            logout: "Encerrar sessao",
            addIcon: "add",
            settingsIcon: "settings",
            logoutIcon: "logout",
        },
        navItems: DASHBOARD_SIDEBAR_NAV_ITEMS,
    },
    header: {
        title: "Sua agenda de hoje",
        greetingPrefix: "Bom dia",
        appointmentMiddle: "voce tem",
        appointmentSuffix: "atendimentos confirmados para hoje.",
    },
    timeline: {
        title: "Atendimentos do dia",
        currentTag: "Em andamento",
        routeButton: "Rota",
        whatsappButton: "Contato",
    },
    map: {
        eyebrow: "Proxima visita",
    },
    requests: {
        title: "Novas solicitacoes",
        distanceIcon: "distance",
        reject: "Dispensar",
        accept: "Confirmar",
        history: "Abrir historico de solicitacoes",
    },
    stats: {
        defaultLabel: "Sem dados",
    },
    states: {
        loading: "Carregando seu painel...",
        error: "Nao foi possivel carregar seu painel agora.",
        retry: "Tentar novamente",
        emptyTimeline: "Nenhum atendimento agendado para hoje.",
        emptyRequests: "Nenhuma solicitacao pendente no momento.",
    },
} as const;
