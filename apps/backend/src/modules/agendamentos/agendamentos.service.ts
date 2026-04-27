import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StatusAgendamento, UserRole } from '../../generated/client';
import type {
  CreateAgendamentoDto,
  UpdateStatusAgendamentoDto,
} from './dto/agendamento.dto';

const EXPIRACAO_HORAS = 2;

@Injectable()
export class AgendamentosService {
  constructor(private readonly prisma: PrismaService) { }

  /** Lista horários ocupados para um profissional em um intervalo. */
  async findOccupiedSlots(
    idFisioterapeuta: number,
    range?: { from?: string; to?: string },
  ) {
    const now = new Date();
    const from = range?.from ? new Date(range.from) : now;
    const to = range?.to
      ? new Date(range.to)
      : new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000);

    if (isNaN(from.getTime()) || isNaN(to.getTime())) {
      throw new BadRequestException('Intervalo de datas inválido.');
    }

    if (from > to) {
      throw new BadRequestException(
        'Parâmetro "from" deve ser menor que "to".',
      );
    }

    const agendamentos = await this.prisma.agendamento.findMany({
      where: {
        idFisioterapeuta,
        dataHora: {
          gte: from,
          lte: to,
        },
        status: {
          in: [StatusAgendamento.PENDENTE, StatusAgendamento.CONFIRMADO],
        },
      },
      select: {
        idAgendamento: true,
        dataHora: true,
        status: true,
      },
      orderBy: {
        dataHora: 'asc',
      },
    });

    return agendamentos;
  }

  /** Paciente cria um agendamento */
  async create(clerkId: string, dto: CreateAgendamentoDto) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { clerkId },
      include: { paciente: true },
    });

    if (!usuario || usuario.role !== UserRole.PACIENTE || !usuario.paciente) {
      throw new ForbiddenException(
        'Apenas pacientes podem criar agendamentos.',
      );
    }

    const fisio = await this.prisma.fisioterapeuta.findUnique({
      where: { idFisioterapeuta: dto.idFisioterapeuta },
    });

    if (!fisio) throw new NotFoundException('Fisioterapeuta não encontrado.');

    if (fisio.statusVerificacao !== 'APROVADO') {
      throw new BadRequestException('Profissional não verificado.');
    }

    const dataHora = new Date(dto.dataHora);
    if (isNaN(dataHora.getTime())) {
      throw new BadRequestException('Data/hora inválida.');
    }

    const expiresAt = new Date(Date.now() + EXPIRACAO_HORAS * 60 * 60 * 1000);

    return await this.prisma.agendamento.create({
      data: {
        idPaciente: usuario.paciente.idPaciente,
        idFisioterapeuta: dto.idFisioterapeuta,
        dataHora,
        observacoes: dto.observacoes,
        expiresAt,
        status: 'PENDENTE',
      },
      include: {
        fisioterapeuta: { include: { usuario: true } },
        paciente: { include: { usuario: true } },
      },
    });
  }

  /** Histórico do paciente logado */
  async findByPaciente(clerkId: string) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { clerkId },
      include: { paciente: true },
    });

    if (!usuario?.paciente) {
      throw new ForbiddenException('Usuário não é paciente.');
    }

    return await this.prisma.agendamento.findMany({
      where: { idPaciente: usuario.paciente.idPaciente },
      include: {
        fisioterapeuta: {
          include: { usuario: { select: { nome: true, email: true } } },
        },
        avaliacao: true,
      },
      orderBy: { dataHora: 'desc' },
    });
  }

  /** Agenda do fisioterapeuta logado */
  async findByFisioterapeuta(clerkId: string) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { clerkId },
      include: { fisioterapeuta: true },
    });

    if (!usuario?.fisioterapeuta) {
      throw new ForbiddenException('Usuário não é fisioterapeuta.');
    }

    return await this.prisma.agendamento.findMany({
      where: { idFisioterapeuta: usuario.fisioterapeuta.idFisioterapeuta },
      include: {
        paciente: {
          include: {
            usuario: { select: { nome: true, email: true, telefone: true } },
          },
        },
        avaliacao: true,
      },
      orderBy: { dataHora: 'asc' },
    });
  }

  /** Fisioterapeuta aceita, conclui ou cancela; paciente pode cancelar */
  async updateStatus(
    clerkId: string,
    idAgendamento: number,
    dto: UpdateStatusAgendamentoDto,
  ) {
    const agendamento = await this.prisma.agendamento.findUnique({
      where: { idAgendamento },
      include: {
        fisioterapeuta: { include: { usuario: true } },
        paciente: { include: { usuario: true } },
      },
    });

    if (!agendamento)
      throw new NotFoundException('Agendamento não encontrado.');

    const isFisio = agendamento.fisioterapeuta.usuario.clerkId === clerkId;
    const isPaciente = agendamento.paciente.usuario.clerkId === clerkId;

    if (!isFisio && !isPaciente) {
      throw new ForbiddenException(
        'Sem permissão para alterar este agendamento.',
      );
    }

    // Paciente só pode cancelar
    if (isPaciente && dto.status !== 'CANCELADO') {
      throw new ForbiddenException('Paciente só pode cancelar agendamentos.');
    }

    if (dto.status === 'CONCLUIDO') {
      if (!isFisio) {
        throw new ForbiddenException(
          'Apenas o fisioterapeuta pode concluir agendamentos.',
        );
      }

      if (agendamento.status !== 'CONFIRMADO') {
        throw new BadRequestException(
          'Somente agendamentos confirmados podem ser concluídos.',
        );
      }
    }

    // Expiração: se pendente e já passou do prazo, marca como expirado
    if (
      agendamento.status === 'PENDENTE' &&
      agendamento.expiresAt &&
      agendamento.expiresAt < new Date()
    ) {
      return await this.prisma.agendamento.update({
        where: { idAgendamento },
        data: { status: 'EXPIRADO' },
      });
    }

    return await this.prisma.agendamento.update({
      where: { idAgendamento },
      data: { status: dto.status },
    });
  }
}
