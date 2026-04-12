export const HEADER_CONTENT = {
    brandName: "FisioLink",
    actions: {
        notificationsLabel: "Notificacoes",
        openAuthLabel: "Entrar",
        userMenu: {
            settingsLabel: "Configuracoes",
            logoutLabel: "Sair",
            triggerAriaLabel: "Abrir menu do usuario",
        },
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
            role: "Perfil",
            cpf: "CPF",
            convenio: "Convenio medico (opcional)",
            cuidados: "Cuidados especiais",
            crefito: "Numero do CREFITO",
            especialidade: "Especialidade principal",
            raioAtendimento: "Raio de atendimento (km)",
            valorSessao: "Valor da sessao",
            cep: "CEP",
            rua: "Rua",
            numero: "Numero",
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
            address: "Endereco",
            review: "Revisao",
            next: "Proximo",
            back: "Voltar",
            create: "Concluir cadastro",
        },
        mockCredentials: {
            title: "Credenciais mock para teste",
            pacienteLabel: "Paciente",
            fisioterapeutaLabel: "Fisioterapeuta",
        },
    },
} as const;

export const HEADER_NAV_ITEMS = {
    guest: [
        { href: "/", label: "Inicio" },
        { href: "/search", label: "Busca" },
    ],
    fisioterapeuta: [
        { href: "/", label: "Inicio" },
        { href: "/dashboard", label: "Agenda" },
        { href: "/dashboard", label: "Dashboard" },
    ],
    paciente: [
        { href: "/", label: "Inicio" },
        { href: "/search", label: "Busca" },
        { href: "/dashboard", label: "Historico" },
    ],
} as const;

export type UserRole = "FISIOTERAPEUTA" | "PACIENTE";
export type HeaderNavItem =
    | (typeof HEADER_NAV_ITEMS.guest)[number]
    | (typeof HEADER_NAV_ITEMS.fisioterapeuta)[number]
    | (typeof HEADER_NAV_ITEMS.paciente)[number];
