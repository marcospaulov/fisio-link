import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  ValidateIf,
} from 'class-validator';

export class CreateAgendaDto {
  @ApiProperty({ example: '0d6fd60d-6b07-459c-a4f3-e4366bc24232', description: 'Identificador do fisioterapeuta' })
  @IsUUID()
  fisioterapeutaId: string;

  @ApiPropertyOptional({ example: '17ac6b39-63d8-4dfd-93f5-e61ef72afd63', description: 'Endereço já cadastrado' })
  @IsOptional()
  @IsUUID()
  enderecoId?: string;

  @ApiPropertyOptional({ example: 'Sessão domiciliar pós-operatória', description: 'Resumo do atendimento solicitado' })
  @IsOptional()
  @IsString()
  descricaoAtendimento?: string;

  @ApiProperty({ example: '2026-03-30T14:00:00.000Z', description: 'Início desejado do atendimento' })
  @IsDateString()
  dataHoraInicio: string;

  @ApiProperty({ example: '2026-03-30T15:00:00.000Z', description: 'Fim previsto do atendimento' })
  @IsDateString()
  dataHoraFim: string;

  @ApiPropertyOptional({
    description: 'Snapshot do endereço quando não houver enderecoId',
    example: {
      cidade: 'São Paulo',
      bairro: 'Moema',
      rua: 'Alameda dos Arapanés',
      numero: '100',
      cep: '04524-001',
    },
  })
  @ValidateIf((dto) => !dto.enderecoId)
  @IsNotEmpty()
  @Type(() => Object)
  @IsObject()
  origemEnderecoSnapshot?: Record<string, unknown>;
}