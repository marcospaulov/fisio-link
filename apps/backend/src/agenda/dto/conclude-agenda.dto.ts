import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

enum StatusPagamentoDto {
  PENDENTE = 'PENDENTE',
  APROVADO = 'APROVADO',
  ESTORNADO = 'ESTORNADO',
}

export class ConcludeAgendaDto {
  @ApiProperty({ example: 180.5, description: 'Valor final do atendimento', minimum: 0 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  valor: number;

  @ApiPropertyOptional({ example: 'Atendimento concluído sem intercorrências.', description: 'Observações do fisioterapeuta' })
  @IsOptional()
  @IsString()
  observacoes?: string;

  @ApiPropertyOptional({ example: true, description: 'Indica se o atendimento foi aprovado no fluxo atual' })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  aprovado?: boolean;

  @ApiPropertyOptional({ enum: StatusPagamentoDto, example: StatusPagamentoDto.PENDENTE, description: 'Situação financeira do atendimento' })
  @IsOptional()
  @IsEnum(StatusPagamentoDto)
  statusPagamento?: StatusPagamentoDto;
}