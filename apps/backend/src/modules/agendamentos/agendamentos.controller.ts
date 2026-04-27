import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthGuard } from '../auth/guards/auth.guard';
import { AgendamentosService } from './agendamentos.service';
import type {
  CreateAgendamentoDto,
  UpdateStatusAgendamentoDto,
} from './dto/agendamento.dto';

@Controller('agendamentos')
export class AgendamentosController {
  constructor(private readonly agendamentosService: AgendamentosService) { }

  /** POST /agendamentos — paciente solicita sessão */
  @Post()
  @UseGuards(AuthGuard)
  async create(
    @Request() req: { user: { clerkId: string } },
    @Body() body: CreateAgendamentoDto,
  ) {
    return await this.agendamentosService.create(req.user.clerkId, body);
  }

  /** GET /agendamentos/me — histórico do paciente logado */
  @Get('me')
  @UseGuards(AuthGuard)
  async findMyHistory(@Request() req: { user: { clerkId: string } }) {
    return await this.agendamentosService.findByPaciente(req.user.clerkId);
  }

  /** GET /agendamentos/profissional/:idFisioterapeuta/ocupados — horários já reservados para bloquear no calendário */
  @Get('profissional/:idFisioterapeuta/ocupados')
  async findOccupiedSlots(
    @Param('idFisioterapeuta', ParseIntPipe) idFisioterapeuta: number,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return await this.agendamentosService.findOccupiedSlots(idFisioterapeuta, {
      from,
      to,
    });
  }

  /** GET /agendamentos/profissional — agenda do fisio logado */
  @Get('profissional')
  @UseGuards(AuthGuard)
  async findProfissionalAgenda(@Request() req: { user: { clerkId: string } }) {
    return await this.agendamentosService.findByFisioterapeuta(
      req.user.clerkId,
    );
  }

  /** PATCH /agendamentos/:id/status — aceita, recusa ou cancela */
  @Patch(':id/status')
  @UseGuards(AuthGuard)
  async updateStatus(
    @Request() req: { user: { clerkId: string } },
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateStatusAgendamentoDto,
  ) {
    return await this.agendamentosService.updateStatus(
      req.user.clerkId,
      id,
      body,
    );
  }
}
