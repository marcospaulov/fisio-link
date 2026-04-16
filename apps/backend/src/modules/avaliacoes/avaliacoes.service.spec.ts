/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import {
  ForbiddenException,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { AvaliacoesService } from './avaliacoes.service';
import { PrismaService } from '../prisma/prisma.service';
import { makePrismaMock, type PrismaMock } from '../../test/prisma-mock';

describe('AvaliacoesService', () => {
  let service: AvaliacoesService;
  let prisma: PrismaMock;

  const pacienteUsuario = {
    clerkId: 'clerk_paciente',
    paciente: { idPaciente: 1 },
  };

  const agendamentoConcluido = {
    idAgendamento: 1,
    idPaciente: 1,
    idFisioterapeuta: 7,
    status: 'CONCLUIDO',
  };

  beforeEach(async () => {
    prisma = makePrismaMock();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AvaliacoesService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<AvaliacoesService>(AvaliacoesService);
  });

  // ─── create ────────────────────────────────────────────────────────────────

  describe('create', () => {
    const dto = { idAgendamento: 1, nota: 5, comentario: 'Excelente!' };

    beforeEach(() => {
      prisma.usuario.findUnique.mockResolvedValue(pacienteUsuario);
      prisma.agendamento.findUnique.mockResolvedValue(agendamentoConcluido);
      prisma.avaliacao.findUnique.mockResolvedValue(null);
      prisma.avaliacao.create.mockResolvedValue({
        idAvaliacao: 1,
        nota: 5,
      });
      prisma.avaliacao.aggregate.mockResolvedValue({
        _avg: { nota: 4.8 }, // number | null
        _count: { nota: 10 },
      });
      prisma.fisioterapeuta.update.mockResolvedValue({});
    });

    it('deve criar avaliação e recalcular média do fisioterapeuta', async () => {
      const result = await service.create('clerk_paciente', dto);

      expect(result.nota).toBe(5);
      expect(prisma.fisioterapeuta.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { idFisioterapeuta: 7 },
          data: { mediaAvaliacao: 4.8, totalAvaliacoes: 10 },
        }),
      );
    });

    it('deve lançar BadRequestException para nota fora do range (0)', async () => {
      await expect(
        service.create('clerk_paciente', { ...dto, nota: 0 }),
      ).rejects.toThrow(BadRequestException);
    });

    it('deve lançar BadRequestException para nota fora do range (6)', async () => {
      await expect(
        service.create('clerk_paciente', { ...dto, nota: 6 }),
      ).rejects.toThrow(BadRequestException);
    });

    it('deve lançar ForbiddenException quando usuário não é paciente', async () => {
      prisma.usuario.findUnique.mockResolvedValue({
        paciente: null,
      });

      await expect(service.create('clerk_fisio', dto)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('deve lançar NotFoundException quando agendamento não existe', async () => {
      prisma.agendamento.findUnique.mockResolvedValue(null);

      await expect(service.create('clerk_paciente', dto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('deve lançar ForbiddenException quando agendamento pertence a outro paciente', async () => {
      prisma.agendamento.findUnique.mockResolvedValue({
        ...agendamentoConcluido,
        idPaciente: 99, // outro paciente
      });

      await expect(service.create('clerk_paciente', dto)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('deve lançar BadRequestException quando sessão não está concluída', async () => {
      prisma.agendamento.findUnique.mockResolvedValue({
        ...agendamentoConcluido,
        status: 'CONFIRMADO',
      });

      await expect(service.create('clerk_paciente', dto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('deve lançar ConflictException quando agendamento já foi avaliado', async () => {
      prisma.avaliacao.findUnique.mockResolvedValue({
        idAvaliacao: 1,
      });

      await expect(service.create('clerk_paciente', dto)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  // ─── findByFisioterapeuta ──────────────────────────────────────────────────

  describe('findByFisioterapeuta', () => {
    it('deve retornar avaliações do fisioterapeuta', async () => {
      prisma.avaliacao.findMany.mockResolvedValue([
        { idAvaliacao: 1, nota: 5, comentario: 'Ótimo!' },
        { idAvaliacao: 2, nota: 4, comentario: 'Bom atendimento' },
      ]);

      const result = await service.findByFisioterapeuta(7);

      expect(result).toHaveLength(2);
      expect(prisma.avaliacao.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { idFisioterapeuta: 7 } }),
      );
    });

    it('deve retornar array vazio quando fisioterapeuta não tem avaliações', async () => {
      prisma.avaliacao.findMany.mockResolvedValue([]);

      const result = await service.findByFisioterapeuta(99);

      expect(result).toHaveLength(0);
    });
  });
});
