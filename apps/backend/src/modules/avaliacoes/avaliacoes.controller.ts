import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthGuard } from '../auth/guards/auth.guard';
import { AvaliacoesService } from './avaliacoes.service';
import type { CreateAvaliacaoDto } from './dto/avaliacao.dto';

@Controller('avaliacoes')
export class AvaliacoesController {
  constructor(private readonly avaliacoesService: AvaliacoesService) {}

  /** POST /avaliacoes — paciente avalia sessão concluída (auth obrigatório) */
  @Post()
  @UseGuards(AuthGuard)
  async create(
    @Request() req: { user: { clerkId: string } },
    @Body() body: CreateAvaliacaoDto,
  ) {
    return await this.avaliacoesService.create(req.user.clerkId, body);
  }

  /** GET /avaliacoes/profissional/:id — lista pública de avaliações do profissional */
  @Get('profissional/:id')
  async findByProfissional(@Param('id', ParseIntPipe) id: number) {
    return await this.avaliacoesService.findByFisioterapeuta(id);
  }
}
