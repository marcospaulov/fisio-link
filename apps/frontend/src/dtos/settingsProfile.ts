import type { UserRole } from "@/dtos/auth";

export type SettingsAddressDto = {
    cep?: string;
    rua?: string;
    numero?: string;
    bairro?: string;
    cidade?: string;
    estado?: string;
    complemento?: string;
};

export type SettingsProfileDto = {
    role: UserRole;
    name: string;
    email: string;
    telefone?: string;
    bio?: string;
    cpf?: string;
    convenio?: string;
    cuidados?: string;
    crefito?: string;
    especialidade?: string;
    raioAtendimento?: number;
    valorSessao?: string;
    endereco?: SettingsAddressDto;
};

export type SettingsProfileUpdateDto = {
    name?: string;
    email?: string;
    telefone?: string;
    bio?: string;
    password?: string;
    role?: UserRole;
    cpf?: string;
    convenio?: string;
    cuidados?: string;
    crefito?: string;
    especialidade?: string;
    raioAtendimento?: number;
    valorSessao?: string;
    endereco?: SettingsAddressDto;
};

export type SettingsProfileResponseDto = SettingsProfileDto & {
    message?: string;
};
