import { Injectable } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { PrismaService } from '../prisma/prisma.service';

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function formatPendingRequestDate(date: Date) {
  const formattedDate = date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
  });
  const formattedTime = date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return `${formattedDate} às ${formattedTime}`;
}

@Injectable()
export class DashboardService {
  constructor(
    private readonly authService: AuthService,
    private readonly prisma: PrismaService,
  ) {}

  async getDashboardData(clerkId: string) {
    const user = await this.authService.getLoggedUser(clerkId);
    const name = user?.nome ?? 'Profissional';
    const firstName = name.split(' ')[0] || name;
    const pendingRequests =
      user?.role === 'FISIOTERAPEUTA' && user.fisioterapeuta
        ? await this.prisma.agendamento.findMany({
            where: {
              idFisioterapeuta: user.fisioterapeuta.idFisioterapeuta,
              status: 'PENDENTE',
            },
            include: {
              paciente: {
                include: {
                  usuario: {
                    select: {
                      nome: true,
                    },
                  },
                },
              },
            },
            orderBy: {
              dataHora: 'asc',
            },
          })
        : [];

    return {
      user: {
        fullName: name,
        role: user?.role ?? 'PACIENTE',
        imageUrl:
          'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=1200&q=80',
        firstName,
      },
      todayAppointmentsCount: 0,
      todayLabel: new Date().toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }),
      timeline: [],
      pendingRequests: pendingRequests.map((request) => {
        const patientName = request.paciente?.usuario?.nome ?? 'Paciente';

        return {
          id: String(request.idAgendamento),
          name: patientName,
          service:
            request.observacoes?.trim() ||
            `Solicitação para ${formatPendingRequestDate(request.dataHora)}`,
          distanceLabel: formatPendingRequestDate(request.dataHora),
          initials: getInitials(patientName),
        };
      }),
      stats: [],
      route: {
        destination: 'Pesquisa de profissionais disponível',
        distanceLabel: 'N/D',
        imageUrl:
          'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=1200&q=80',
        imageAlt: 'Rota para próxima visita',
      },
    };
  }
}
