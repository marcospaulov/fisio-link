import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthGuard } from '../auth/guards/auth.guard';
import { DisponibilidadeService } from './disponibilidade.service';
import type { CreateDisponibilidadeDto } from './dto/disponibilidade.dto';

@Controller('disponibilidade')
export class DisponibilidadeController {
  constructor(
    private readonly disponibilidadeService: DisponibilidadeService,
  ) { }

  /** POST /disponibilidade — adiciona ou atualiza um slot */
  @Post()
  @UseGuards(AuthGuard)
  async create(
    @Request() req: { user: { clerkId: string } },
    @Body() body: CreateDisponibilidadeDto,
  ) {
    return await this.disponibilidadeService.create(req.user.clerkId, body);
  }

  /** GET /disponibilidade/me — grade do fisio logado */
  @Get('me')
  @UseGuards(AuthGuard)
  async findMe(@Request() req: { user: { clerkId: string } }) {
    return await this.disponibilidadeService.findMe(req.user.clerkId);
  }

  /** GET /disponibilidade/profissional/:idFisioterapeuta — grade pública do fisio para agendamento */
  @Get('profissional/:idFisioterapeuta')
  async findByProfessional(
    @Param('idFisioterapeuta', ParseIntPipe) idFisioterapeuta: number,
  ) {
    return await this.disponibilidadeService.findByFisioterapeuta(
      idFisioterapeuta,
    );
  }

  /** DELETE /disponibilidade/:id — remove um slot */
  @Delete(':id')
  @UseGuards(AuthGuard)
  async remove(
    @Request() req: { user: { clerkId: string } },
    @Param('id', ParseIntPipe) id: number,
  ) {
    return await this.disponibilidadeService.remove(req.user.clerkId, id);
  }
}
