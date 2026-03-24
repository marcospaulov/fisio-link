import { IsEmail, IsNotEmpty, IsString, MinLength, IsEnum, IsOptional } from 'class-validator';

export enum UserRole {
  FISIOTERAPEUTA = 'fisioterapeuta',
  PACIENTE = 'paciente',
}

export class RegisterDto {
  @IsEmail({}, { message: 'E-mail inválido' })
  @IsNotEmpty()
  email: string;

  @IsString()
  @MinLength(8, { message: 'Senha must be at least 8 characters long' })
  password: string;

  @IsString()
  @IsNotEmpty({ message: 'O nome é obrigatório' })
  nome: string;

  @IsEnum(UserRole, { message: 'Role deve ser fisioterapeuta ou paciente' })
  @IsOptional()
  role?: UserRole; // Padrão será paciente se não informado
}

export class LoginDto {
  @IsEmail({}, { message: 'E-mail inválido' })
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}
