import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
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
@UseGuards(AuthGuard)
export class AgendamentosController {
  constructor(private readonly agendamentosService: AgendamentosService) { }

  /** POST /agendamentos — paciente solicita sessão */
  @Post()
  async create(
    @Request() req: { user: { clerkId: string } },
    @Body() body: CreateAgendamentoDto,
  ) {
    return await this.agendamentosService.create(req.user.clerkId, body);
  }

  /** GET /agendamentos/me — histórico do paciente logado */
  @Get('me')
  async findMyHistory(@Request() req: { user: { clerkId: string } }) {
    return await this.agendamentosService.findByPaciente(req.user.clerkId);
  }

  /** GET /agendamentos/profissional — agenda do fisio logado */
  @Get('profissional')
  async findProfissionalAgenda(@Request() req: { user: { clerkId: string } }) {
    return await this.agendamentosService.findByFisioterapeuta(
      req.user.clerkId,
    );
  }

  /** PATCH /agendamentos/:id/status — aceita, recusa ou cancela */
  @Patch(':id/status')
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
