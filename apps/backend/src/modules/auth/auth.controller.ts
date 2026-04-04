import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from './guards/auth.guard';
import { AuthService } from './auth.service';
import { Request as ExpressRequest } from 'express';

interface AuthenticatedRequest extends ExpressRequest {
  user: {
    clerkId: string;
    email: string | null;
  };
}

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  /**
   * Endpoint consumido pelo frontend para validar a sessão e retornar
   * os dados do cliente logado diretamente do banco local.
   */
  @Get('session')
  @UseGuards(AuthGuard)
  async getSession(@Request() req: AuthenticatedRequest): Promise<any> {
    // Retorna os dados do cliente sincronizados no banco local.
    // O payload do token Clerk validado está em req['user']
    const clerkUserId = req.user.clerkId;

    // Busca o cliente pelo clerkUserId pós-sincronização
    return await this.authService.syncUser(clerkUserId);
  }
}
