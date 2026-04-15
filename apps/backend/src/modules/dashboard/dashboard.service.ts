import { Injectable } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';

@Injectable()
export class DashboardService {
  constructor(private readonly authService: AuthService) {}

  async getDashboardData(clerkId: string) {
    const user = await this.authService.getLoggedUser(clerkId);
    const name = user?.nome ?? 'Profissional';
    const firstName = name.split(' ')[0] || name;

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
      pendingRequests: [],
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
