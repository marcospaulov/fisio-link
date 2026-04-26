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

function formatTimelineTime(date: Date) {
  return date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function isAppointmentCurrent(date: Date) {
  const now = Date.now();
  const start = date.getTime();
  const end = start + 60 * 60 * 1000;

  return now >= start && now < end;
}

function formatAddress(
  address?: {
    rua?: string | null;
    numero?: string | null;
    bairro?: string | null;
    cidade?: string | null;
    estado?: string | null;
  } | null,
) {
  if (!address) return undefined;

  const line1 = [address.rua, address.numero].filter(Boolean).join(', ');
  const line2 = [address.bairro, address.cidade, address.estado]
    .filter(Boolean)
    .join(' - ');
  const formatted = [line1, line2].filter(Boolean).join(' · ');

  return formatted || undefined;
}

@Injectable()
export class DashboardService {
  constructor(
    private readonly authService: AuthService,
    private readonly prisma: PrismaService,
  ) {}

  async getDashboardData(clerkId: string) {
    const user = await this.authService.getRawUser(clerkId);
    const name: string = user?.nome ?? 'Profissional';
    const firstName: string = name.split(' ')[0] ?? name;
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date(startOfToday);
    endOfToday.setDate(endOfToday.getDate() + 1);

    let todayAppointmentsCount = 0;
    let timeline: Array<{
      id: string;
      timeLabel: string;
      patientName: string;
      details: string;
      location?: string;
      patientPhone?: string;
      isCurrent: boolean;
    }> = [];

    if (user?.role === 'FISIOTERAPEUTA' && user.fisioterapeuta) {
      const fisioAppointments = await this.prisma.agendamento.findMany({
        where: {
          idFisioterapeuta: user.fisioterapeuta.idFisioterapeuta,
          status: 'CONFIRMADO',
          dataHora: {
            gte: startOfToday,
            lt: endOfToday,
          },
        },
        include: {
          paciente: {
            include: {
              usuario: {
                select: {
                  nome: true,
                  telefone: true,
                  endereco: {
                    select: {
                      rua: true,
                      numero: true,
                      bairro: true,
                      cidade: true,
                      estado: true,
                    },
                  },
                },
              },
            },
          },
        },
        orderBy: {
          dataHora: 'asc',
        },
      });

      todayAppointmentsCount = fisioAppointments.length;
      timeline = fisioAppointments.map((appointment) => ({
        id: String(appointment.idAgendamento),
        timeLabel: formatTimelineTime(appointment.dataHora),
        patientName: appointment.paciente?.usuario?.nome ?? 'Paciente',
        details: appointment.observacoes?.trim() || 'Sessão confirmada',
        location: formatAddress(appointment.paciente?.usuario?.endereco),
        patientPhone: appointment.paciente?.usuario?.telefone ?? undefined,
        isCurrent: isAppointmentCurrent(appointment.dataHora),
      }));
    } else if (user?.role === 'PACIENTE' && user.paciente) {
      const patientAppointments = await this.prisma.agendamento.findMany({
        where: {
          idPaciente: user.paciente.idPaciente,
          status: 'CONFIRMADO',
          dataHora: {
            gte: startOfToday,
            lt: endOfToday,
          },
        },
        include: {
          fisioterapeuta: {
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
      });

      todayAppointmentsCount = patientAppointments.length;
      timeline = patientAppointments.map((appointment) => ({
        id: String(appointment.idAgendamento),
        timeLabel: formatTimelineTime(appointment.dataHora),
        patientName:
          appointment.fisioterapeuta?.usuario?.nome ?? 'Fisioterapeuta',
        details: appointment.observacoes?.trim() || 'Sessão confirmada',
        isCurrent: isAppointmentCurrent(appointment.dataHora),
      }));
    }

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
      todayAppointmentsCount,
      todayLabel: new Date().toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }),
      timeline,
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
