import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateDisponibilidadeDto } from './dto/disponibilidade.dto';

@Injectable()
export class DisponibilidadeService {
  constructor(private readonly prisma: PrismaService) { }

  private async getFisioByClerkId(clerkId: string) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { clerkId },
      include: { fisioterapeuta: true },
    });

    if (!usuario?.fisioterapeuta) {
      throw new ForbiddenException(
        'Apenas fisioterapeutas podem gerenciar disponibilidade.',
      );
    }

    return usuario.fisioterapeuta;
  }

  async create(clerkId: string, dto: CreateDisponibilidadeDto) {
    const fisio = await this.getFisioByClerkId(clerkId);

    return await this.prisma.disponibilidade.upsert({
      where: {
        idFisioterapeuta_diaSemana_horaInicio: {
          idFisioterapeuta: fisio.idFisioterapeuta,
          diaSemana: dto.diaSemana,
          horaInicio: dto.horaInicio,
        },
      },
      update: { horaFim: dto.horaFim },
      create: {
        idFisioterapeuta: fisio.idFisioterapeuta,
        diaSemana: dto.diaSemana,
        horaInicio: dto.horaInicio,
        horaFim: dto.horaFim,
      },
    });
  }

  async findMe(clerkId: string) {
    const fisio = await this.getFisioByClerkId(clerkId);

    return await this.prisma.disponibilidade.findMany({
      where: { idFisioterapeuta: fisio.idFisioterapeuta },
      orderBy: [{ diaSemana: 'asc' }, { horaInicio: 'asc' }],
    });
  }

  async findByFisioterapeuta(idFisioterapeuta: number) {
    return await this.prisma.disponibilidade.findMany({
      where: { idFisioterapeuta },
      orderBy: [{ diaSemana: 'asc' }, { horaInicio: 'asc' }],
    });
  }

  async remove(clerkId: string, idDisponibilidade: number) {
    const fisio = await this.getFisioByClerkId(clerkId);

    const slot = await this.prisma.disponibilidade.findUnique({
      where: { idDisponibilidade },
    });

    if (!slot) throw new NotFoundException('Slot não encontrado.');

    if (slot.idFisioterapeuta !== fisio.idFisioterapeuta) {
      throw new ForbiddenException('Sem permissão para remover este slot.');
    }

    return await this.prisma.disponibilidade.delete({
      where: { idDisponibilidade },
    });
  }
}
