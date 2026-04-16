/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';
import { PrismaService } from '../prisma/prisma.service';
import { makePrismaMock, type PrismaMock } from '../../test/prisma-mock';

describe('UsersService', () => {
  let service: UsersService;
  let prisma: PrismaMock;

  beforeEach(async () => {
    prisma = makePrismaMock();

    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  // ─── findProfessionalById ──────────────────────────────────────────────────

  describe('findProfessionalById', () => {
    const profissionalCompleto = {
      idUsuario: 42,
      nome: 'Dr. João Silva',
      email: 'joao@email.com',
      role: 'FISIOTERAPEUTA',
      endereco: { cidade: 'São Paulo', estado: 'SP' },
      fisioterapeuta: {
        idFisioterapeuta: 7,
        crefito: '123456-F',
        especialidade: 'Ortopedia',
        statusVerificacao: 'APROVADO',
        mediaAvaliacao: 4.8,
        disponibilidades: [
          { diaSemana: 'SEGUNDA', horaInicio: '08:00', horaFim: '17:00' },
        ],
        avaliacoes: [{ nota: 5, comentario: 'Excelente!' }],
      },
    };

    it('deve retornar perfil completo do profissional com disponibilidades e avaliações', async () => {
      prisma.usuario.findFirst.mockResolvedValue(profissionalCompleto);

      const result = await service.findProfessionalById(42);

      expect(result.idUsuario).toBe(42);
      expect(result.fisioterapeuta?.statusVerificacao).toBe('APROVADO');
      expect(result.fisioterapeuta?.disponibilidades).toHaveLength(1);
      expect(prisma.usuario.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { idUsuario: 42, role: 'FISIOTERAPEUTA' },
        }),
      );
    });

    it('deve lançar NotFoundException quando profissional não existe', async () => {
      prisma.usuario.findFirst.mockResolvedValue(null);

      await expect(service.findProfessionalById(999)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('deve lançar NotFoundException quando idUsuario pertence a um paciente', async () => {
      // findFirst com where role=FISIOTERAPEUTA não encontra pacientes
      prisma.usuario.findFirst.mockResolvedValue(null);

      await expect(service.findProfessionalById(1)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // ─── findProfessionals (listagem) ─────────────────────────────────────────

  describe('findProfessionals', () => {
    it('deve retornar lista de profissionais aprovados sem filtros', async () => {
      prisma.usuario.findMany.mockResolvedValue([
        { idUsuario: 1, fisioterapeuta: { statusVerificacao: 'APROVADO' } },
        { idUsuario: 2, fisioterapeuta: { statusVerificacao: 'APROVADO' } },
      ]);

      const result = await service.findProfessionals({});

      expect(result).toHaveLength(2);
      // Garante que o filtro de APROVADO está presente na query
      const callArg = (
        prisma.usuario.findMany.mock.calls as unknown[][]
      )[0]?.[0] as {
        where: {
          AND: Array<{
            fisioterapeuta?: { is?: { statusVerificacao?: string } };
          }>;
        };
      };
      const temFiltroAprovado = callArg.where.AND.some(
        (c) => c.fisioterapeuta?.is?.statusVerificacao === 'APROVADO',
      );
      expect(temFiltroAprovado).toBe(true);
    });

    it('deve aplicar filtro de especialidade', async () => {
      prisma.usuario.findMany.mockResolvedValue([]);

      await service.findProfessionals({ especialidade: 'Ortopedia' });

      const callArg = (
        prisma.usuario.findMany.mock.calls as unknown[][]
      )[0]?.[0] as {
        where: {
          AND: Array<{ fisioterapeuta?: { is?: { especialidade?: unknown } } }>;
        };
      };
      const temFiltroEspecialidade = callArg.where.AND.some(
        (c) => c.fisioterapeuta?.is?.especialidade !== undefined,
      );
      expect(temFiltroEspecialidade).toBe(true);
    });

    it('deve aplicar filtro de preço máximo', async () => {
      prisma.usuario.findMany.mockResolvedValue([]);

      await service.findProfessionals({ precoMax: 200 });

      const callArg = (
        prisma.usuario.findMany.mock.calls as unknown[][]
      )[0]?.[0] as {
        where: {
          AND: Array<{
            fisioterapeuta?: { is?: { valorAtendimento?: unknown } };
          }>;
        };
      };
      const temFiltroPreco = callArg.where.AND.some(
        (c) => c.fisioterapeuta?.is?.valorAtendimento !== undefined,
      );
      expect(temFiltroPreco).toBe(true);
    });

    it('deve ordenar por rating quando ordenar=rating', async () => {
      prisma.usuario.findMany.mockResolvedValue([]);

      await service.findProfessionals({ ordenar: 'rating' });

      const callArg = (
        prisma.usuario.findMany.mock.calls as unknown[][]
      )[0]?.[0] as {
        orderBy: Array<{ fisioterapeuta?: { mediaAvaliacao?: string } }>;
      };
      const ordenaPorRating = callArg.orderBy.some(
        (o) => o.fisioterapeuta?.mediaAvaliacao === 'desc',
      );
      expect(ordenaPorRating).toBe(true);
    });
  });

  // ─── getProfile ───────────────────────────────────────────────────────────

  describe('getProfile', () => {
    it('deve retornar perfil do usuário logado', async () => {
      prisma.usuario.findUnique.mockResolvedValue({
        clerkId: 'clerk_123',
        nome: 'Maria',
        paciente: { idPaciente: 1 },
        fisioterapeuta: null,
        endereco: null,
      });

      const result = await service.getProfile('clerk_123');

      expect(result.nome).toBe('Maria');
    });

    it('deve lançar NotFoundException para clerkId inexistente', async () => {
      prisma.usuario.findUnique.mockResolvedValue(null);

      await expect(service.getProfile('clerk_inexistente')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
