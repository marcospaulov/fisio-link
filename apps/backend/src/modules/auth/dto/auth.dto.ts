export type AuthLoginDto = {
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

export type AuthRegisterDto = {
  name: string;
  email: string;
  password: string;
  telefone?: string;
  role: 'PACIENTE' | 'FISIOTERAPEUTA';
  cpf?: string;
  convenio?: string;
  cuidados?: string;
  crefito?: string;
  especialidade?: string;
  raioAtendimento?: number;
  valorSessao?: string;
  endereco: RegisterAddressDto;
};

export type AuthResponseDto = {
  token: string;
  role: 'PACIENTE' | 'FISIOTERAPEUTA' | 'ADMIN';
  clerkId: string;
  email: string;
  name: string;
};
