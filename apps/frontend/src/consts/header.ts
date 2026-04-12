export const HEADER_CONTENT = {
    brandName: "FisioLink",
    navItems: [
        { href: "/", label: "Inicio", isActive: true },
        { href: "/dashboard", label: "Agenda" },
        { href: "/dashboard", label: "Mensagens" },
        { href: "/perfil", label: "Perfil" },
    ],
    actions: {
        notificationsLabel: "Notificacoes",
        openAuthLabel: "Entrar",
    },
    authModal: {
        login: {
            title: "Entrar na sua conta",
            description: "Acesse sua agenda, mensagens e perfil em poucos segundos.",
            submitLabel: "Entrar",
            switchPrompt: "Ainda nao tem conta?",
            switchLabel: "Criar conta",
        },
        register: {
            title: "Crie sua conta",
            description: "Cadastre-se para encontrar especialistas e gerenciar seu atendimento.",
            submitLabel: "Criar conta",
            switchPrompt: "Ja possui uma conta?",
            switchLabel: "Fazer login",
        },
        fields: {
            name: "Nome completo",
            email: "Email",
            password: "Senha",
        },
    },
} as const;

export type HeaderNavItem = (typeof HEADER_CONTENT.navItems)[number];
