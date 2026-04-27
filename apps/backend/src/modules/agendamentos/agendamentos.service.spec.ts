/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import {
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { AgendamentosService } from './agendamentos.service';
import { PrismaService } from '../prisma/prisma.service';
import type {
  Agendamento,
  Fisioterapeuta,
  Prisma,
} from '../../generated/client';
import { makePrismaMock, type PrismaMock } from '../../test/prisma-mock';

describe('AgendamentosService', () => {
  let service: AgendamentosService;
  let prisma: PrismaMock;

  const mockUsuarioFindUnique = (value: unknown) =>
    (prisma.usuario.findUnique as jest.Mock).mockResolvedValue(value);
  const mockFisioterapeutaFindUnique = (value: unknown) =>
    (prisma.fisioterapeuta.findUnique as jest.Mock).mockResolvedValue(value);
  const mockAgendamentoFindMany = (value: unknown) =>
    (prisma.agendamento.findMany as jest.Mock).mockResolvedValue(value);
  const mockAgendamentoFindUnique = (value: unknown) =>
    (prisma.agendamento.findUnique as jest.Mock).mockResolvedValue(value);
  const mockAgendamentoUpdate = (value: unknown) =>
    (prisma.agendamento.update as jest.Mock).mockResolvedValue(value);

  beforeEach(async () => {
    prisma = makePrismaMock();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AgendamentosService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<AgendamentosService>(AgendamentosService);
  });

  // ─── create ────────────────────────────────────────────────────────────────

  describe('create', () => {
    const clerkId = 'user_paciente_123';
    const dto = {
      idFisioterapeuta: 7,
      dataHora: '2026-06-01T09:00:00',
      observacoes: 'Dor no joelho',
    };

    it('deve criar agendamento quando paciente e fisio são válidos', async () => {
      mockUsuarioFindUnique({
        clerkId,
        role: 'PACIENTE',
        paciente: { idPaciente: 1 },
      });
      mockFisioterapeutaFindUnique({
        idFisioterapeuta: 7,
        statusVerificacao: 'APROVADO',
      } as Fisioterapeuta);
      const agendamentoCreate = prisma.agendamento
        .create as jest.MockedFunctionDeep<typeof prisma.agendamento.create>;
      agendamentoCreate.mockResolvedValue({
        idAgendamento: 1,
        status: 'PENDENTE',
        idPaciente: 1,
        idFisioterapeuta: 7,
      } as Agendamento);

      const result = await service.create(clerkId, dto);

      expect(result.status).toBe('PENDENTE');
      expect(agendamentoCreate).toHaveBeenCalled();

      const calledArgs = agendamentoCreate.mock
        .calls[0][0] as Prisma.AgendamentoCreateArgs;
      expect(calledArgs.data).toMatchObject({
        idPaciente: 1,
        idFisioterapeuta: 7,
        status: 'PENDENTE',
      });
    });

    it('deve lançar ForbiddenException quando usuário não é paciente', async () => {
      mockUsuarioFindUnique({
        clerkId,
        role: 'FISIOTERAPEUTA',
        paciente: null,
      });

      await expect(service.create(clerkId, dto)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('deve lançar NotFoundException quando fisioterapeuta não existe', async () => {
      mockUsuarioFindUnique({
        clerkId,
        role: 'PACIENTE',
        paciente: { idPaciente: 1 },
      });
      mockFisioterapeutaFindUnique(null);

      await expect(service.create(clerkId, dto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('deve lançar BadRequestException quando fisioterapeuta não está aprovado', async () => {
      mockUsuarioFindUnique({
        clerkId,
        role: 'PACIENTE',
        paciente: { idPaciente: 1 },
      });
      mockFisioterapeutaFindUnique({
        idFisioterapeuta: 7,
        statusVerificacao: 'PENDENTE',
      });

      await expect(service.create(clerkId, dto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('deve lançar BadRequestException para dataHora inválida', async () => {
      mockUsuarioFindUnique({
        clerkId,
        role: 'PACIENTE',
        paciente: { idPaciente: 1 },
      });
      mockFisioterapeutaFindUnique({
        idFisioterapeuta: 7,
        statusVerificacao: 'APROVADO',
      });

      await expect(
        service.create(clerkId, { ...dto, dataHora: 'data-invalida' }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  // ─── findByPaciente ────────────────────────────────────────────────────────

  describe('findByPaciente', () => {
    it('deve retornar histórico do paciente logado', async () => {
      mockUsuarioFindUnique({
        paciente: { idPaciente: 1 },
      });
      mockAgendamentoFindMany([
        { idAgendamento: 1, status: 'CONFIRMADO' },
        { idAgendamento: 2, status: 'PENDENTE' },
      ]);

      const result = (await service.findByPaciente('clerkId_123')) as Array<{
        idAgendamento: number;
        status: string;
      }>;

      expect(result).toHaveLength(2);
      expect(prisma.agendamento.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { idPaciente: 1 } }),
      );
    });

    it('deve lançar ForbiddenException quando usuário não é paciente', async () => {
      mockUsuarioFindUnique({
        paciente: null,
      });

      await expect(service.findByPaciente('clerkId_123')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  // ─── updateStatus ──────────────────────────────────────────────────────────

  describe('updateStatus', () => {
    const agendamentoBase = {
      idAgendamento: 1,
      status: 'PENDENTE',
      expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1h no futuro
      fisioterapeuta: { usuario: { clerkId: 'clerk_fisio' } },
      paciente: { usuario: { clerkId: 'clerk_paciente' } },
    };

    it('fisioterapeuta deve poder confirmar agendamento', async () => {
      mockAgendamentoFindUnique(agendamentoBase);
      mockAgendamentoUpdate({
        ...agendamentoBase,
        status: 'CONFIRMADO',
      });

      const result = await service.updateStatus('clerk_fisio', 1, {
        status: 'CONFIRMADO',
      });

      expect(result.status).toBe('CONFIRMADO');
    });

    it('fisioterapeuta deve poder cancelar agendamento', async () => {
      mockAgendamentoFindUnique(agendamentoBase);
      mockAgendamentoUpdate({
        ...agendamentoBase,
        status: 'CANCELADO',
      });

      const result = await service.updateStatus('clerk_fisio', 1, {
        status: 'CANCELADO',
      });

      expect(result.status).toBe('CANCELADO');
    });

    it('fisioterapeuta deve poder concluir agendamento confirmado', async () => {
      mockAgendamentoFindUnique({
        ...agendamentoBase,
        status: 'CONFIRMADO',
      });
      mockAgendamentoUpdate({
        ...agendamentoBase,
        status: 'CONCLUIDO',
      });

      const result = await service.updateStatus('clerk_fisio', 1, {
        status: 'CONCLUIDO',
      });

      expect(result.status).toBe('CONCLUIDO');
    });

    it('paciente deve poder apenas cancelar', async () => {
      mockAgendamentoFindUnique(agendamentoBase);
      mockAgendamentoUpdate({
        ...agendamentoBase,
        status: 'CANCELADO',
      });

      const result = await service.updateStatus('clerk_paciente', 1, {
        status: 'CANCELADO',
      });

      expect(result.status).toBe('CANCELADO');
    });

    it('paciente não deve poder confirmar agendamento', async () => {
      mockAgendamentoFindUnique(agendamentoBase);

      await expect(
        service.updateStatus('clerk_paciente', 1, { status: 'CONFIRMADO' }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('paciente não deve poder concluir agendamento', async () => {
      mockAgendamentoFindUnique({
        ...agendamentoBase,
        status: 'CONFIRMADO',
      });

      await expect(
        service.updateStatus('clerk_paciente', 1, { status: 'CONCLUIDO' }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('não deve concluir agendamento ainda pendente', async () => {
      mockAgendamentoFindUnique(agendamentoBase);

      await expect(
        service.updateStatus('clerk_fisio', 1, { status: 'CONCLUIDO' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('deve lançar ForbiddenException para usuário sem relação com o agendamento', async () => {
      mockAgendamentoFindUnique(agendamentoBase);

      await expect(
        service.updateStatus('clerk_outro', 1, { status: 'CANCELADO' }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('deve marcar como EXPIRADO se pendente e prazo vencido', async () => {
      const expirado = {
        ...agendamentoBase,
        status: 'PENDENTE',
        expiresAt: new Date(Date.now() - 1000), // já expirou
      };
      mockAgendamentoFindUnique(expirado);
      mockAgendamentoUpdate({
        ...expirado,
        status: 'EXPIRADO',
      });

      const result = await service.updateStatus('clerk_fisio', 1, {
        status: 'CONFIRMADO',
      });

      expect(result.status).toBe('EXPIRADO');
    });

    it('deve lançar NotFoundException para agendamento inexistente', async () => {
      mockAgendamentoFindUnique(null);

      await expect(
        service.updateStatus('clerk_fisio', 999, { status: 'CONFIRMADO' }),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
