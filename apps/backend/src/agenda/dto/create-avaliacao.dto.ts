import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateAvaliacaoDto {
  @ApiProperty({ example: 5, minimum: 1, maximum: 5, description: 'Nota atribuída ao atendimento' })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  nota: number;

  @ApiPropertyOptional({ example: 'Profissional pontual e muito cuidadoso.', description: 'Comentário opcional do paciente' })
  @IsOptional()
  @IsString()
  descricao?: string;
}