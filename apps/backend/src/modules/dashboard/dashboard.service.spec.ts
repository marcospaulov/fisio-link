import { Test, TestingModule } from '@nestjs/testing';
import { DashboardService } from './dashboard.service';
import { AuthService } from '../auth/auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { makePrismaMock, type PrismaMock } from '../../test/prisma-mock';

describe('DashboardService', () => {
    let service: DashboardService;
    let prisma: PrismaMock;

    const authServiceMock = {
        getLoggedUser: jest.fn(),
    };

    beforeEach(async () => {
        prisma = makePrismaMock();
        authServiceMock.getLoggedUser.mockReset();

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                DashboardService,
                { provide: AuthService, useValue: authServiceMock },
                { provide: PrismaService, useValue: prisma },
            ],
        }).compile();

        service = module.get<DashboardService>(DashboardService);
    });

    it('deve retornar solicitações pendentes para fisioterapeuta', async () => {
        authServiceMock.getLoggedUser.mockResolvedValue({
            nome: 'Dra. Ana Silva',
            role: 'FISIOTERAPEUTA',
            fisioterapeuta: { idFisioterapeuta: 9 },
        });
        (prisma.agendamento.findMany as jest.Mock).mockResolvedValue([
            {
                idAgendamento: 42,
                dataHora: new Date('2026-06-01T09:00:00.000Z'),
                observacoes: 'Dor lombar',
                paciente: { usuario: { nome: 'Carlos Souza' } },
            },
        ]);

        const result = await service.getDashboardData('clerk_fisio');
        const findManyCalls = (prisma.agendamento.findMany as jest.Mock).mock.calls;

        expect(findManyCalls).toEqual([
            [
                expect.objectContaining({
                    where: {
                        idFisioterapeuta: 9,
                        status: 'PENDENTE',
                    },
                }),
            ],
        ]);
        expect(result.pendingRequests).toEqual([
            expect.objectContaining({
                id: '42',
                name: 'Carlos Souza',
                service: 'Dor lombar',
                initials: 'CS',
            }),
        ]);
    });

    it('não deve buscar solicitações pendentes para paciente', async () => {
        authServiceMock.getLoggedUser.mockResolvedValue({
            nome: 'João Paciente',
            role: 'PACIENTE',
            fisioterapeuta: null,
        });

        const result = await service.getDashboardData('clerk_paciente');
        const findManyCalls = (prisma.agendamento.findMany as jest.Mock).mock.calls;

        expect(findManyCalls).toHaveLength(0);
        expect(result.pendingRequests).toEqual([]);
    });
});
