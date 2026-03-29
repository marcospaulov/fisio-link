import { IsEmail, IsNotEmpty, IsString, MinLength, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum UserRole {
  FISIOTERAPEUTA = 'fisioterapeuta',
  PACIENTE = 'paciente',
}

export class RegisterDto {
  @ApiProperty({ example: 'paciente@fisiolink.com', description: 'E-mail do usuário' })
  @IsEmail({}, { message: 'E-mail inválido' })
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'SenhaForte123', minLength: 8, description: 'Senha inicial da conta' })
  @IsString()
  @MinLength(8, { message: 'Senha must be at least 8 characters long' })
  password: string;

  @ApiProperty({ example: 'Maria Oliveira', description: 'Nome completo do usuário' })
  @IsString()
  @IsNotEmpty({ message: 'O nome é obrigatório' })
  nome: string;

  @ApiPropertyOptional({ enum: UserRole, example: UserRole.PACIENTE, description: 'Perfil inicial do usuário' })
  @IsEnum(UserRole, { message: 'Role deve ser fisioterapeuta ou paciente' })
  @IsOptional()
  role?: UserRole; // Padrão será paciente se não informado
}

export class LoginDto {
  @ApiProperty({ example: 'paciente@fisiolink.com', description: 'E-mail cadastrado no Clerk' })
  @IsEmail({}, { message: 'E-mail inválido' })
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'SenhaForte123', description: 'Senha da conta' })
  @IsString()
  @IsNotEmpty()
  password: string;
}
