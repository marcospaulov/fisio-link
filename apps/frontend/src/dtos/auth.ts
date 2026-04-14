export enum UserRole {
    PACIENTE = "PACIENTE",
    FISIOTERAPEUTA = "FISIOTERAPEUTA",
}

export type LoginPayload = {
    email: string;
    password: string;
};

export type RegisterAddressDto = {
    cep: string;
    rua: string;
    numero: string;
    bairro: string;
    cidade: string;
    estado: string;
    complemento?: string;
};

export type RegisterPayload = {
    name: string;
    email: string;
    telefone?: string;
    password: string;
    role?: UserRole;
    cpf?: string;
    convenio?: string;
    cuidados?: string;
    crefito?: string;
    especialidade?: string;
    raioAtendimento?: number;
    valorSessao?: string;
    endereco?: RegisterAddressDto;
};

export type AuthResponse = {
    token?: string;
    role?: UserRole;
    [key: string]: unknown;
};

export type RoleLogPayload = {
    role?: string;
};

export function isUserRole(role: unknown): role is UserRole {
    return role === UserRole.PACIENTE || role === UserRole.FISIOTERAPEUTA;
}
