import { PrismaClient } from '../generated/client';

/**
 * Factory de mock do PrismaService para testes unitários.
 * Cobre todos os modelos — incluindo os novos (agendamento, disponibilidade, avaliacao).
 *
 * Uso:
 *   const prisma = makePrismaMock();
 *   prisma.usuario.findUnique.mockResolvedValue({ ... });
 */

const modelMock = () => ({
  findUnique: jest.fn(),
  findFirst: jest.fn(),
  findMany: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  upsert: jest.fn(),
  delete: jest.fn(),
  deleteMany: jest.fn(),
  count: jest.fn(),
  aggregate: jest.fn(),
});

export const makePrismaMock = () =>
  ({
    usuario: modelMock(),
    endereco: modelMock(),
    fisioterapeuta: modelMock(),
    paciente: modelMock(),
    disponibilidade: modelMock(),
    agendamento: modelMock(),
    avaliacao: modelMock(),
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    $transaction: jest.fn(),
  }) as PrismaMock;

export type PrismaMock = jest.MockedObjectDeep<PrismaClient>;
