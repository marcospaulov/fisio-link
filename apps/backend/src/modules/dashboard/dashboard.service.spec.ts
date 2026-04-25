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

    it('deve montar timeline e solicitações pendentes para fisioterapeuta', async () => {
        authServiceMock.getLoggedUser.mockResolvedValue({
            nome: 'Dra. Ana Silva',
            role: 'FISIOTERAPEUTA',
            fisioterapeuta: { idFisioterapeuta: 9 },
        });

        (prisma.agendamento.findMany as jest.Mock)
            .mockResolvedValueOnce([
                {
                    idAgendamento: 10,
                    dataHora: new Date('2026-06-01T09:00:00.000Z'),
                    observacoes: 'Sessão pós-operatória',
                    paciente: { usuario: { nome: 'Carlos Souza' } },
                },
            ])
            .mockResolvedValueOnce([
                {
                    idAgendamento: 42,
                    dataHora: new Date('2026-06-01T10:00:00.000Z'),
                    observacoes: 'Dor lombar',
                    paciente: { usuario: { nome: 'Mariana Lima' } },
                },
            ]);

        const result = await service.getDashboardData('clerk_fisio');
        expect((prisma.agendamento.findMany as jest.Mock).mock.calls).toHaveLength(
            2,
        );
        const serializedCalls = JSON.stringify(
            (prisma.agendamento.findMany as jest.Mock).mock.calls,
        );
        expect(serializedCalls).toContain('"idFisioterapeuta":9');
        expect(serializedCalls).toContain('"status":"CONFIRMADO"');
        expect(serializedCalls).toContain('"status":"PENDENTE"');
        expect(result.todayAppointmentsCount).toBe(1);
        expect(result.timeline).toEqual([
            expect.objectContaining({
                id: '10',
                patientName: 'Carlos Souza',
                details: 'Sessão pós-operatória',
            }),
        ]);
        expect(result.pendingRequests).toEqual([
            expect.objectContaining({
                id: '42',
                name: 'Mariana Lima',
                service: 'Dor lombar',
                initials: 'ML',
            }),
        ]);
    });

    it('deve montar timeline do paciente e não buscar solicitações pendentes', async () => {
        authServiceMock.getLoggedUser.mockResolvedValue({
            nome: 'João Paciente',
            role: 'PACIENTE',
            paciente: { idPaciente: 5 },
            fisioterapeuta: null,
        });
        (prisma.agendamento.findMany as jest.Mock).mockResolvedValueOnce([
            {
                idAgendamento: 77,
                dataHora: new Date('2026-06-01T11:00:00.000Z'),
                observacoes: null,
                fisioterapeuta: { usuario: { nome: 'Dra. Ana Silva' } },
            },
        ]);

        const result = await service.getDashboardData('clerk_paciente');
        const serializedCalls = JSON.stringify(
            (prisma.agendamento.findMany as jest.Mock).mock.calls,
        );
        expect((prisma.agendamento.findMany as jest.Mock).mock.calls).toHaveLength(
            1,
        );
        expect(serializedCalls).toContain('"idPaciente":5');
        expect(serializedCalls).toContain('"status":"CONFIRMADO"');
        expect(result.todayAppointmentsCount).toBe(1);
        expect(result.timeline).toEqual([
            expect.objectContaining({
                id: '77',
                patientName: 'Dra. Ana Silva',
                details: 'Sessão confirmada',
            }),
        ]);
        expect(result.pendingRequests).toEqual([]);
    });
});
