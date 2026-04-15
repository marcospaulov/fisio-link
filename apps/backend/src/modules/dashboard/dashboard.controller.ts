import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/guards/auth.guard';
import { DashboardService } from './dashboard.service';

interface AuthenticatedRequest {
  user: {
    clerkId: string;
  };
}

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  @UseGuards(AuthGuard)
  async getDashboard(@Request() req: AuthenticatedRequest) {
    return await this.dashboardService.getDashboardData(req.user.clerkId);
  }
}
