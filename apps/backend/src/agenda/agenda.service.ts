import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AgendaStatus, Prisma, StatusPagamento } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CancelAgendaDto } from './dto/cancel-agenda.dto';
import { ConcludeAgendaDto } from './dto/conclude-agenda.dto';
import { CreateAgendaDto } from './dto/create-agenda.dto';
import { CreateAvaliacaoDto } from './dto/create-avaliacao.dto';

type AuthenticatedRequestUser = {
  userId: string;
  appUserId: string;
  role: 'paciente' | 'fisioterapeuta';
};

type AgendaClient = any;

@Injectable()
export class AgendaService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly agendaSelect = {
    id: true,
    status: true,
    descricaoAtendimento: true,
    dataHoraInicio: true,
    dataHoraFim: true,
    cancelamentoMotivo: true,
    createdAt: true,
    updatedAt: true,
    endereco: true,
    paciente: {
      select: {
        id: true,
        usuario: {
          select: {
            id: true,
            nome: true,
          },
        },
      },
    },
    fisioterapeuta: {
      select: {
        id: true,
        especializacao: true,
        usuario: {
          select: {
            id: true,
            nome: true,
          },
        },
      },
    },
    atendimento: {
      select: {
        id: true,
        valor: true,
        aprovado: true,
        statusPagamento: true,
        observacoes: true,
        realizadoEm: true,
        avaliacao: {
          select: {
            id: true,
            nota: true,
            descricao: true,
            createdAt: true,
          },
        },
      },
    },
  } satisfies Prisma.AgendaSelect;

  private async getActor(user: AuthenticatedRequestUser) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { id: user.appUserId },
      include: {
        paciente: true,
        fisioterapeuta: true,
      },
    });

    if (!usuario) {
      throw new NotFoundException('Usuário autenticado não encontrado.');
    }

    return usuario;
  }

  private ensureValidInterval(inicio: Date, fim: Date) {
    if (Number.isNaN(inicio.getTime()) || Number.isNaN(fim.getTime())) {
      throw new BadRequestException('Datas inválidas.');
    }

    if (fim <= inicio) {
      throw new BadRequestException('dataHoraFim deve ser maior que dataHoraInicio.');
    }
  }

  private async acquireAgendaLock(client: AgendaClient, fisioterapeutaId: string) {
    await client.$executeRaw`
      SELECT pg_advisory_xact_lock(hashtext(${`agenda:${fisioterapeutaId}`}))
    `;
  }

  private async ensureNoConflict(
    client: AgendaClient,
    fisioterapeutaId: string,
    agendaId: string | null,
    inicio: Date,
    fim: Date,
  ) {
    const overlappingAgenda = await client.agenda.findFirst({
      where: {
        fisioterapeutaId,
        id: agendaId ? { not: agendaId } : undefined,
        status: {
          in: [AgendaStatus.SOLICITADO, AgendaStatus.CONFIRMADO, AgendaStatus.CONCLUIDO],
        },
        AND: [
          { dataHoraInicio: { lt: fim } },
          { dataHoraFim: { gt: inicio } },
        ],
      },
      select: { id: true },
    });

    if (overlappingAgenda) {
      throw new BadRequestException('O fisioterapeuta já possui compromisso neste intervalo.');
    }
  }

  private async getAgendaOrThrow(agendaId: string) {
    const agenda = await this.prisma.agenda.findUnique({
      where: { id: agendaId },
      include: {
        paciente: {
          include: {
            usuario: true,
          },
        },
        fisioterapeuta: {
          include: {
            usuario: true,
          },
        },
        atendimento: {
          include: {
            avaliacao: true,
          },
        },
        endereco: true,
      },
    });

    if (!agenda) {
      throw new NotFoundException('Agenda não encontrada.');
    }

    return agenda;
  }

  private ensureAgendaOwnership(agenda: Awaited<ReturnType<AgendaService['getAgendaOrThrow']>>, actor: Awaited<ReturnType<AgendaService['getActor']>>) {
    const isPacienteOwner = actor.paciente?.id === agenda.pacienteId;
    const isFisioterapeutaOwner = actor.fisioterapeuta?.id === agenda.fisioterapeutaId;

    return { isPacienteOwner, isFisioterapeutaOwner };
  }

  async listMine(user: AuthenticatedRequestUser) {
    const actor = await this.getActor(user);

    if (user.role === 'fisioterapeuta') {
      if (!actor.fisioterapeuta) {
        throw new ForbiddenException('Perfil de fisioterapeuta não encontrado.');
      }

      return this.prisma.agenda.findMany({
        where: { fisioterapeutaId: actor.fisioterapeuta.id },
        select: this.agendaSelect,
        orderBy: { dataHoraInicio: 'asc' },
      });
    }

    if (!actor.paciente) {
      throw new ForbiddenException('Perfil de paciente não encontrado.');
    }

    return this.prisma.agenda.findMany({
      where: { pacienteId: actor.paciente.id },
      select: this.agendaSelect,
      orderBy: { dataHoraInicio: 'asc' },
    });
  }

  async create(user: AuthenticatedRequestUser, dto: CreateAgendaDto) {
    if (user.role !== 'paciente') {
      throw new ForbiddenException('Somente pacientes podem criar agendamentos.');
    }

    const actor = await this.getActor(user);
    if (!actor.paciente) {
      throw new ForbiddenException('Perfil de paciente não encontrado.');
    }

    const fisioterapeuta = await this.prisma.fisioterapeuta.findUnique({
      where: { id: dto.fisioterapeutaId },
      select: { id: true, ativo: true },
    });

    if (!fisioterapeuta || !fisioterapeuta.ativo) {
      throw new NotFoundException('Fisioterapeuta não encontrado ou inativo.');
    }

    if (dto.enderecoId) {
      const endereco = await this.prisma.endereco.findUnique({
        where: { id: dto.enderecoId },
        select: { id: true },
      });

      if (!endereco) {
        throw new NotFoundException('Endereço não encontrado.');
      }
    }

    const dataHoraInicio = new Date(dto.dataHoraInicio);
    const dataHoraFim = new Date(dto.dataHoraFim);
    this.ensureValidInterval(dataHoraInicio, dataHoraFim);
    return this.prisma.$transaction(async (transaction) => {
      const tx = transaction as AgendaClient;
      await this.acquireAgendaLock(tx, dto.fisioterapeutaId);
      await this.ensureNoConflict(tx, dto.fisioterapeutaId, null, dataHoraInicio, dataHoraFim);

      return tx.agenda.create({
        data: {
          pacienteId: actor.paciente.id,
          fisioterapeutaId: dto.fisioterapeutaId,
          enderecoId: dto.enderecoId,
          descricaoAtendimento: dto.descricaoAtendimento,
          dataHoraInicio,
          dataHoraFim,
          origemEnderecoSnapshot: dto.origemEnderecoSnapshot as Prisma.InputJsonValue | undefined,
        },
        select: this.agendaSelect,
      });
    });
  }

  async confirm(user: AuthenticatedRequestUser, agendaId: string) {
    if (user.role !== 'fisioterapeuta') {
      throw new ForbiddenException('Somente fisioterapeutas podem confirmar agendamentos.');
    }

    const actor = await this.getActor(user);
    if (!actor.fisioterapeuta) {
      throw new ForbiddenException('Perfil de fisioterapeuta não encontrado.');
    }

    const agenda = await this.getAgendaOrThrow(agendaId);
    const { isFisioterapeutaOwner } = this.ensureAgendaOwnership(agenda, actor);

    if (!isFisioterapeutaOwner) {
      throw new ForbiddenException('Você não pode confirmar este agendamento.');
    }

    if (agenda.status !== AgendaStatus.SOLICITADO) {
      throw new BadRequestException('Somente agendamentos solicitados podem ser confirmados.');
    }

    return this.prisma.$transaction(async (transaction) => {
      const tx = transaction as AgendaClient;
      await this.acquireAgendaLock(tx, agenda.fisioterapeutaId);
      await this.ensureNoConflict(
        tx,
        agenda.fisioterapeutaId,
        agenda.id,
        agenda.dataHoraInicio,
        agenda.dataHoraFim,
      );

      return tx.agenda.update({
        where: { id: agenda.id },
        data: { status: AgendaStatus.CONFIRMADO },
        select: this.agendaSelect,
      });
    });
  }

  async cancel(user: AuthenticatedRequestUser, agendaId: string, dto: CancelAgendaDto) {
    const actor = await this.getActor(user);
    const agenda = await this.getAgendaOrThrow(agendaId);
    const { isPacienteOwner, isFisioterapeutaOwner } = this.ensureAgendaOwnership(agenda, actor);

    if (!isPacienteOwner && !isFisioterapeutaOwner) {
      throw new ForbiddenException('Você não pode cancelar este agendamento.');
    }

    if (agenda.status === AgendaStatus.CONCLUIDO || agenda.status === AgendaStatus.CANCELADO) {
      throw new BadRequestException('Agendamento já concluído ou cancelado.');
    }

    return this.prisma.agenda.update({
      where: { id: agenda.id },
      data: {
        status: AgendaStatus.CANCELADO,
        cancelamentoMotivo: dto.motivo,
      },
      select: this.agendaSelect,
    });
  }

  async conclude(user: AuthenticatedRequestUser, agendaId: string, dto: ConcludeAgendaDto) {
    if (user.role !== 'fisioterapeuta') {
      throw new ForbiddenException('Somente fisioterapeutas podem concluir atendimentos.');
    }

    const actor = await this.getActor(user);
    if (!actor.fisioterapeuta) {
      throw new ForbiddenException('Perfil de fisioterapeuta não encontrado.');
    }

    const agenda = await this.getAgendaOrThrow(agendaId);
    const { isFisioterapeutaOwner } = this.ensureAgendaOwnership(agenda, actor);

    if (!isFisioterapeutaOwner) {
      throw new ForbiddenException('Você não pode concluir este atendimento.');
    }

    if (agenda.status !== AgendaStatus.CONFIRMADO) {
      throw new BadRequestException('Somente agendamentos confirmados podem ser concluídos.');
    }

    if (agenda.dataHoraFim > new Date()) {
      throw new BadRequestException('O atendimento só pode ser concluído após o horário final.');
    }

    const statusPagamento = dto.statusPagamento
      ? StatusPagamento[dto.statusPagamento]
      : StatusPagamento.PENDENTE;

    const realizadoEm = new Date();
    const [updatedAgenda, atendimento] = await this.prisma.$transaction([
      this.prisma.agenda.update({
        where: { id: agenda.id },
        data: { status: AgendaStatus.CONCLUIDO },
        select: this.agendaSelect,
      }),
      this.prisma.atendimento.upsert({
        where: { agendaId: agenda.id },
        update: {
          valor: dto.valor,
          aprovado: dto.aprovado,
          observacoes: dto.observacoes,
          realizadoEm,
          statusPagamento,
        },
        create: {
          agendaId: agenda.id,
          valor: dto.valor,
          aprovado: dto.aprovado,
          observacoes: dto.observacoes,
          realizadoEm,
          statusPagamento,
        },
      }),
    ]);

    return {
      agenda: updatedAgenda,
      atendimento,
    };
  }

  async createAvaliacao(user: AuthenticatedRequestUser, agendaId: string, dto: CreateAvaliacaoDto) {
    if (user.role !== 'paciente') {
      throw new ForbiddenException('Somente pacientes podem avaliar atendimentos.');
    }

    const actor = await this.getActor(user);
    if (!actor.paciente) {
      throw new ForbiddenException('Perfil de paciente não encontrado.');
    }

    const agenda = await this.getAgendaOrThrow(agendaId);
    const { isPacienteOwner } = this.ensureAgendaOwnership(agenda, actor);

    if (!isPacienteOwner) {
      throw new ForbiddenException('Você não pode avaliar este atendimento.');
    }

    if (agenda.status !== AgendaStatus.CONCLUIDO || !agenda.atendimento) {
      throw new BadRequestException('Somente atendimentos concluídos podem ser avaliados.');
    }

    if (agenda.atendimento.avaliacao) {
      throw new BadRequestException('Este atendimento já foi avaliado.');
    }

    return this.prisma.avaliacao.create({
      data: {
        atendimentoId: agenda.atendimento.id,
        pacienteId: agenda.pacienteId,
        fisioterapeutaId: agenda.fisioterapeutaId,
        nota: dto.nota,
        descricao: dto.descricao,
      },
    });
  }
}