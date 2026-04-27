/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { DisponibilidadeService } from './disponibilidade.service';
import { PrismaService } from '../prisma/prisma.service';
import { makePrismaMock, type PrismaMock } from '../../test/prisma-mock';

describe('DisponibilidadeService', () => {
  let service: DisponibilidadeService;
  let prisma: PrismaMock;

  const fisioUsuario = {
    clerkId: 'clerk_fisio',
    fisioterapeuta: { idFisioterapeuta: 7 },
  } as never;

  beforeEach(async () => {
    prisma = makePrismaMock();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DisponibilidadeService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<DisponibilidadeService>(DisponibilidadeService);
  });

  // ─── create ────────────────────────────────────────────────────────────────

  describe('create', () => {
    it('deve criar slot de disponibilidade para fisioterapeuta', async () => {
      prisma.usuario.findUnique.mockResolvedValue(fisioUsuario);
      prisma.disponibilidade.upsert.mockResolvedValue({
        idDisponibilidade: 1,
        idFisioterapeuta: 7,
        diaSemana: 'SEGUNDA',
        horaInicio: '08:00',
        horaFim: '17:00',
      });

      const result = (await service.create('clerk_fisio', {
        diaSemana: 'SEGUNDA',
        horaInicio: '08:00',
        horaFim: '17:00',
      })) as {
        idDisponibilidade: number;
        idFisioterapeuta: number;
        diaSemana: string;
        horaInicio: string;
        horaFim: string;
      };

      expect(result.diaSemana).toBe('SEGUNDA');
      expect(result.horaInicio).toBe('08:00');
      expect(prisma.disponibilidade.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            idFisioterapeuta_diaSemana_horaInicio: {
              idFisioterapeuta: 7,
              diaSemana: 'SEGUNDA',
              horaInicio: '08:00',
            },
          },
        }),
      );
    });

    it('deve lançar ForbiddenException quando usuário não é fisioterapeuta', async () => {
      prisma.usuario.findUnique.mockResolvedValue({
        clerkId: 'clerk_paciente',
        fisioterapeuta: null,
      } as never);

      await expect(
        service.create('clerk_paciente', {
          diaSemana: 'SEGUNDA',
          horaInicio: '08:00',
          horaFim: '17:00',
        }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('deve lançar ForbiddenException quando usuário não existe', async () => {
      prisma.usuario.findUnique.mockResolvedValue(null);

      await expect(
        service.create('clerk_inexistente', {
          diaSemana: 'SEGUNDA',
          horaInicio: '08:00',
          horaFim: '17:00',
        }),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  // ─── findMe ────────────────────────────────────────────────────────────────

  describe('findMe', () => {
    it('deve retornar todos os slots do fisioterapeuta logado', async () => {
      prisma.usuario.findUnique.mockResolvedValue(fisioUsuario);
      prisma.disponibilidade.findMany.mockResolvedValue([
        {
          idDisponibilidade: 1,
          diaSemana: 'SEGUNDA',
          horaInicio: '08:00',
          horaFim: '12:00',
        },
        {
          idDisponibilidade: 2,
          diaSemana: 'QUARTA',
          horaInicio: '13:00',
          horaFim: '17:00',
        },
      ] as never);

      const result = await service.findMe('clerk_fisio');

      expect(result).toHaveLength(2);
      expect(prisma.disponibilidade.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { idFisioterapeuta: 7 } }),
      );
    });
  });

  // ─── remove ────────────────────────────────────────────────────────────────

  describe('remove', () => {
    it('deve remover slot do próprio fisioterapeuta', async () => {
      prisma.usuario.findUnique.mockResolvedValue(fisioUsuario);
      prisma.disponibilidade.findUnique.mockResolvedValue({
        idDisponibilidade: 1,
        idFisioterapeuta: 7,
      } as never);
      prisma.disponibilidade.delete.mockResolvedValue({
        idDisponibilidade: 1,
      } as never);

      const result = await service.remove('clerk_fisio', 1);

      expect(result.idDisponibilidade).toBe(1);
      expect(prisma.disponibilidade.delete).toHaveBeenCalledWith({
        where: { idDisponibilidade: 1 },
      });
    });

    it('deve lançar NotFoundException para slot inexistente', async () => {
      prisma.usuario.findUnique.mockResolvedValue(fisioUsuario);
      prisma.disponibilidade.findUnique.mockResolvedValue(null);

      await expect(service.remove('clerk_fisio', 999)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('deve lançar ForbiddenException ao tentar remover slot de outro fisio', async () => {
      prisma.usuario.findUnique.mockResolvedValue(fisioUsuario); // idFisio = 7
      prisma.disponibilidade.findUnique.mockResolvedValue({
        idDisponibilidade: 1,
        idFisioterapeuta: 99, // pertence a outro fisio
      } as never);

      await expect(service.remove('clerk_fisio', 1)).rejects.toThrow(
        ForbiddenException,
      );
    });
  });
});
