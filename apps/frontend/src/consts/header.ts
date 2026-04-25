export const HEADER_CONTENT = {
    brandName: "FisioLink",
    actions: {
        notificationsLabel: "Notificações",
        openAuthLabel: "Entrar",
        userMenu: {
            settingsLabel: "Configurações",
            logoutLabel: "Sair",
            triggerAriaLabel: "Abrir menu do usuário",
        },
    },
    authModal: {
        login: {
            title: "Entrar na sua conta",
            description: "Acesse sua agenda, mensagens e perfil em poucos segundos.",
            submitLabel: "Entrar",
            switchPrompt: "Ainda não tem conta?",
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
            telefone: "Telefone",
            password: "Senha",
            role: "Perfil",
            cpf: "CPF",
            convenio: "Convênio médico (opcional)",
            cuidados: "Cuidados especiais",
            crefito: "Número do CREFITO",
            especialidade: "Especialidade principal",
            bio: "Bio profissional",
            raioAtendimento: "Raio de atendimento (km)",
            valorSessao: "Valor da sessão",
            cep: "CEP",
            rua: "Rua",
            numero: "Número",
            bairro: "Bairro",
            cidade: "Cidade",
            estado: "Estado",
            complemento: "Complemento (opcional)",
        },
        roles: {
            paciente: "Paciente",
            fisioterapeuta: "Fisioterapeuta",
        },
        stepper: {
            account: "Conta",
            profile: "Perfil",
            address: "Endereço",
            review: "Revisão",
            next: "Próximo",
            back: "Voltar",
            create: "Concluir cadastro",
        },
    },
} as const;

export const HEADER_NAV_ITEMS = {
    guest: [
        { href: "/", label: "Início" },
        { href: "/search", label: "Busca" },
    ],
    fisioterapeuta: [
        { href: "/", label: "Início" },
        { href: "/dashboard", label: "Agenda" },
        { href: "/dashboard", label: "Dashboard" },
    ],
    paciente: [
        { href: "/", label: "Início" },
        { href: "/search", label: "Busca" },
        { href: "/historico", label: "Histórico" },
    ],
} as const;

export type HeaderNavItem =
    | (typeof HEADER_NAV_ITEMS.guest)[number]
    | (typeof HEADER_NAV_ITEMS.fisioterapeuta)[number]
    | (typeof HEADER_NAV_ITEMS.paciente)[number];
