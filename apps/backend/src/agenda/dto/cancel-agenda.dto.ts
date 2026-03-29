import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CancelAgendaDto {
  @ApiProperty({ example: 'Paciente solicitou remarcação por conflito de horário.', description: 'Motivo do cancelamento' })
  @IsString()
  @IsNotEmpty()
  motivo: string;
}