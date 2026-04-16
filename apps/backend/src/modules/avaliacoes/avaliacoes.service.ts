import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateAvaliacaoDto } from './dto/avaliacao.dto';

@Injectable()
export class AvaliacoesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(clerkId: string, dto: CreateAvaliacaoDto) {
    if (dto.nota < 1 || dto.nota > 5) {
      throw new BadRequestException('A nota deve ser entre 1 e 5.');
    }

    const usuario = await this.prisma.usuario.findUnique({
      where: { clerkId },
      include: { paciente: true },
    });

    if (!usuario?.paciente) {
      throw new ForbiddenException('Apenas pacientes podem avaliar.');
    }

    const agendamento = await this.prisma.agendamento.findUnique({
      where: { idAgendamento: dto.idAgendamento },
    });

    if (!agendamento)
      throw new NotFoundException('Agendamento não encontrado.');

    if (agendamento.idPaciente !== usuario.paciente.idPaciente) {
      throw new ForbiddenException('Você não pode avaliar este agendamento.');
    }

    if (agendamento.status !== 'CONCLUIDO') {
      throw new BadRequestException(
        'Só é possível avaliar sessões concluídas.',
      );
    }

    const jaAvaliou = await this.prisma.avaliacao.findUnique({
      where: { idAgendamento: dto.idAgendamento },
    });
    if (jaAvaliou)
      throw new ConflictException('Este agendamento já foi avaliado.');

    const avaliacao = await this.prisma.avaliacao.create({
      data: {
        idAgendamento: dto.idAgendamento,
        idFisioterapeuta: agendamento.idFisioterapeuta,
        nota: dto.nota,
        comentario: dto.comentario,
      },
    });

    // Recalcula média do fisioterapeuta
    await this.recalcularMedia(agendamento.idFisioterapeuta);

    return avaliacao;
  }

  async findByFisioterapeuta(idFisioterapeuta: number) {
    return await this.prisma.avaliacao.findMany({
      where: { idFisioterapeuta },
      include: {
        agendamento: {
          include: {
            paciente: {
              include: { usuario: { select: { nome: true } } },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  private async recalcularMedia(idFisioterapeuta: number) {
    const result = await this.prisma.avaliacao.aggregate({
      where: { idFisioterapeuta },
      _avg: { nota: true },
      _count: { nota: true },
    });

    // _avg.nota retorna number | null — convertemos explicitamente para number
    const media: number =
      result._avg.nota !== null && result._avg.nota !== undefined
        ? Number(result._avg.nota)
        : 0;

    await this.prisma.fisioterapeuta.update({
      where: { idFisioterapeuta },
      data: {
        mediaAvaliacao: media,
        totalAvaliacoes: result._count.nota,
      },
    });
  }
}
