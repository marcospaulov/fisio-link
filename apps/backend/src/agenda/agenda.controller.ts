import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import { AgendaService } from './agenda.service';
import { CancelAgendaDto } from './dto/cancel-agenda.dto';
import { ConcludeAgendaDto } from './dto/conclude-agenda.dto';
import { CreateAgendaDto } from './dto/create-agenda.dto';
import { CreateAvaliacaoDto } from './dto/create-avaliacao.dto';
import {
  AgendaResponseDto,
  ApiErrorResponseDto,
  AvaliacaoResponseDto,
  ConcludeAgendaResponseDto,
} from '../docs/api-doc.models';

@ApiTags('Agendas')
@ApiBearerAuth('bearer')
@Controller('agendas')
@UseGuards(AuthGuard)
export class AgendaController {
  constructor(private readonly agendaService: AgendaService) {}

  @Get('mine')
  @ApiOperation({ summary: 'Lista as agendas do usuário autenticado' })
  @ApiOkResponse({
    description: 'Lista de agendas filtrada pela role autenticada',
    type: AgendaResponseDto,
    isArray: true,
  })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido', type: ApiErrorResponseDto })
  @ApiForbiddenResponse({ description: 'Perfil esperado não encontrado', type: ApiErrorResponseDto })
  async listMine(@Req() req: any) {
    return this.agendaService.listMine(req.user);
  }

  @Post()
  @ApiOperation({ summary: 'Cria um novo agendamento como paciente' })
  @ApiBody({ type: CreateAgendaDto })
  @ApiCreatedResponse({ description: 'Agendamento criado com sucesso', type: AgendaResponseDto })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido', type: ApiErrorResponseDto })
  @ApiForbiddenResponse({ description: 'Somente pacientes podem criar agendas', type: ApiErrorResponseDto })
  @ApiBadRequestResponse({ description: 'Conflito de horário ou dados inválidos', type: ApiErrorResponseDto })
  @ApiNotFoundResponse({ description: 'Fisioterapeuta ou endereço não encontrado', type: ApiErrorResponseDto })
  async create(@Req() req: any, @Body() body: CreateAgendaDto) {
    return this.agendaService.create(req.user, body);
  }

  @Patch(':id/confirm')
  @ApiOperation({ summary: 'Confirma um agendamento como fisioterapeuta' })
  @ApiParam({ name: 'id', description: 'Identificador da agenda', format: 'uuid' })
  @ApiOkResponse({ description: 'Agendamento confirmado com sucesso', type: AgendaResponseDto })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido', type: ApiErrorResponseDto })
  @ApiForbiddenResponse({ description: 'Somente o fisioterapeuta dono pode confirmar', type: ApiErrorResponseDto })
  @ApiBadRequestResponse({ description: 'Agenda em status inválido ou com conflito de horário', type: ApiErrorResponseDto })
  @ApiNotFoundResponse({ description: 'Agenda não encontrada', type: ApiErrorResponseDto })
  async confirm(@Req() req: any, @Param('id', ParseUUIDPipe) id: string) {
    return this.agendaService.confirm(req.user, id);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancela um agendamento' })
  @ApiParam({ name: 'id', description: 'Identificador da agenda', format: 'uuid' })
  @ApiBody({ type: CancelAgendaDto })
  @ApiOkResponse({ description: 'Agendamento cancelado com sucesso', type: AgendaResponseDto })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido', type: ApiErrorResponseDto })
  @ApiForbiddenResponse({ description: 'Apenas os envolvidos podem cancelar', type: ApiErrorResponseDto })
  @ApiBadRequestResponse({ description: 'Agenda já concluída ou cancelada', type: ApiErrorResponseDto })
  @ApiNotFoundResponse({ description: 'Agenda não encontrada', type: ApiErrorResponseDto })
  async cancel(
    @Req() req: any,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: CancelAgendaDto,
  ) {
    return this.agendaService.cancel(req.user, id, body);
  }

  @Patch(':id/conclude')
  @ApiOperation({ summary: 'Conclui um atendimento confirmado' })
  @ApiParam({ name: 'id', description: 'Identificador da agenda', format: 'uuid' })
  @ApiBody({ type: ConcludeAgendaDto })
  @ApiOkResponse({ description: 'Agenda concluída e atendimento registrado', type: ConcludeAgendaResponseDto })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido', type: ApiErrorResponseDto })
  @ApiForbiddenResponse({ description: 'Somente o fisioterapeuta dono pode concluir', type: ApiErrorResponseDto })
  @ApiBadRequestResponse({ description: 'Agenda ainda não confirmada ou concluída antes do horário final', type: ApiErrorResponseDto })
  @ApiNotFoundResponse({ description: 'Agenda não encontrada', type: ApiErrorResponseDto })
  async conclude(
    @Req() req: any,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: ConcludeAgendaDto,
  ) {
    return this.agendaService.conclude(req.user, id, body);
  }

  @Post(':id/avaliacoes')
  @ApiOperation({ summary: 'Cria uma avaliação para um atendimento concluído' })
  @ApiParam({ name: 'id', description: 'Identificador da agenda', format: 'uuid' })
  @ApiBody({ type: CreateAvaliacaoDto })
  @ApiCreatedResponse({ description: 'Avaliação criada com sucesso', type: AvaliacaoResponseDto })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido', type: ApiErrorResponseDto })
  @ApiForbiddenResponse({ description: 'Somente o paciente dono pode avaliar', type: ApiErrorResponseDto })
  @ApiBadRequestResponse({ description: 'Atendimento ainda não concluído ou já avaliado', type: ApiErrorResponseDto })
  @ApiNotFoundResponse({ description: 'Agenda não encontrada', type: ApiErrorResponseDto })
  async createAvaliacao(
    @Req() req: any,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: CreateAvaliacaoDto,
  ) {
    return this.agendaService.createAvaliacao(req.user, id, body);
  }
}