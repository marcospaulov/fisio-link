import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AgendaStatus, StatusPagamento } from '@prisma/client';
import { UserRole } from '../auth/dto/auth.dto';

export class ApiErrorResponseDto {
  @ApiProperty({ example: 400 })
  statusCode: number;

  @ApiProperty({
    oneOf: [
      { type: 'string', example: 'Dados inválidos.' },
      { type: 'array', items: { type: 'string' }, example: ['email must be an email'] },
    ],
  })
  message: string | string[];

  @ApiProperty({ example: 'Bad Request' })
  error: string;
}

export class RegisterResponseDto {
  @ApiProperty({ example: 'Usuário registrado com sucesso' })
  message: string;

  @ApiProperty({ example: 'user_2abc123' })
  userId: string;
}

export class LoginResponseDto {
  @ApiProperty({ example: 'Login realizado com sucesso' })
  message: string;

  @ApiProperty({ example: 'user_2abc123' })
  userId: string;

  @ApiProperty({ example: 'eyJhbGciOi...' })
  token: string;
}

export class MeResponseDto {
  @ApiProperty({ example: 'user_2abc123' })
  userId: string;

  @ApiProperty({ example: 'Maria Oliveira' })
  nome: string;

  @ApiProperty({ enum: UserRole, example: UserRole.PACIENTE })
  role: UserRole;

  @ApiProperty({ example: 'Você está autenticado!' })
  message: string;
}

export class DashboardStatsDto {
  @ApiProperty({ example: 12 })
  appointments: number;

  @ApiProperty({ example: 1500 })
  revenue: number;
}

export class DashboardDataResponseDto {
  @ApiProperty({ type: DashboardStatsDto })
  stats: DashboardStatsDto;

  @ApiProperty({ example: 'Dados confidenciais de fisioterapeuta' })
  message: string;
}

export class UsuarioResumoDto {
  @ApiProperty({ example: '04ee94d9-f4b1-498f-bfca-b0a27c40c516' })
  id: string;

  @ApiProperty({ example: 'Maria Oliveira' })
  nome: string;
}

export class PacienteResumoDto {
  @ApiProperty({ example: 'c566a253-fdb5-4a96-9696-f38c09565fb2' })
  id: string;

  @ApiProperty({ type: UsuarioResumoDto })
  usuario: UsuarioResumoDto;
}

export class FisioterapeutaResumoDto {
  @ApiProperty({ example: '0d6fd60d-6b07-459c-a4f3-e4366bc24232' })
  id: string;

  @ApiPropertyOptional({ example: 'Ortopedia' })
  especializacao?: string;

  @ApiProperty({ type: UsuarioResumoDto })
  usuario: UsuarioResumoDto;
}

export class EnderecoResponseDto {
  @ApiProperty({ example: '17ac6b39-63d8-4dfd-93f5-e61ef72afd63' })
  id: string;

  @ApiPropertyOptional({ example: 'Brasil' })
  pais?: string;

  @ApiPropertyOptional({ example: 'SP' })
  estado?: string;

  @ApiPropertyOptional({ example: 'São Paulo' })
  cidade?: string;

  @ApiPropertyOptional({ example: 'Alameda dos Arapanés' })
  rua?: string;

  @ApiPropertyOptional({ example: '100' })
  numero?: string;

  @ApiPropertyOptional({ example: 'Moema' })
  bairro?: string;

  @ApiPropertyOptional({ example: '04524-001' })
  cep?: string;

  @ApiPropertyOptional({ example: 'Apto 12' })
  complemento?: string;
}

export class AvaliacaoResponseDto {
  @ApiProperty({ example: '544ee4c7-1d22-4c13-b3a2-db92870b1cbb' })
  id: string;

  @ApiProperty({ example: 5, minimum: 1, maximum: 5 })
  nota: number;

  @ApiPropertyOptional({ example: 'Profissional pontual e muito cuidadoso.' })
  descricao?: string;

  @ApiProperty({ example: '2026-03-28T23:00:00.000Z' })
  createdAt: string;
}

export class AtendimentoResponseDto {
  @ApiProperty({ example: '7ca747d1-d2df-423a-8897-b113a0ac1dc5' })
  id: string;

  @ApiProperty({ example: 180.5 })
  valor: number;

  @ApiPropertyOptional({ example: true })
  aprovado?: boolean;

  @ApiProperty({ enum: StatusPagamento, example: StatusPagamento.PENDENTE })
  statusPagamento: StatusPagamento;

  @ApiPropertyOptional({ example: 'Atendimento concluído sem intercorrências.' })
  observacoes?: string;

  @ApiPropertyOptional({ example: '2026-03-30T15:10:00.000Z' })
  realizadoEm?: string;

  @ApiPropertyOptional({ type: AvaliacaoResponseDto })
  avaliacao?: AvaliacaoResponseDto;
}

export class AgendaResponseDto {
  @ApiProperty({ example: '1d39fcf8-e0eb-4ec8-b87e-9eb56d1ecdb9' })
  id: string;

  @ApiProperty({ enum: AgendaStatus, example: AgendaStatus.SOLICITADO })
  status: AgendaStatus;

  @ApiPropertyOptional({ example: 'Sessão domiciliar pós-operatória' })
  descricaoAtendimento?: string;

  @ApiProperty({ example: '2026-03-30T14:00:00.000Z' })
  dataHoraInicio: string;

  @ApiProperty({ example: '2026-03-30T15:00:00.000Z' })
  dataHoraFim: string;

  @ApiPropertyOptional({ example: 'Paciente solicitou remarcação por conflito de horário.' })
  cancelamentoMotivo?: string;

  @ApiProperty({ example: '2026-03-28T22:00:00.000Z' })
  createdAt: string;

  @ApiProperty({ example: '2026-03-28T22:30:00.000Z' })
  updatedAt: string;

  @ApiPropertyOptional({ type: EnderecoResponseDto })
  endereco?: EnderecoResponseDto;

  @ApiProperty({ type: PacienteResumoDto })
  paciente: PacienteResumoDto;

  @ApiProperty({ type: FisioterapeutaResumoDto })
  fisioterapeuta: FisioterapeutaResumoDto;

  @ApiPropertyOptional({ type: AtendimentoResponseDto })
  atendimento?: AtendimentoResponseDto;
}

export class ConcludeAgendaResponseDto {
  @ApiProperty({ type: AgendaResponseDto })
  agenda: AgendaResponseDto;

  @ApiProperty({ type: AtendimentoResponseDto })
  atendimento: AtendimentoResponseDto;
}