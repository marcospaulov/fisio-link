import {
  Controller,
  Get,
  Patch,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthGuard } from './guards/auth.guard';
import { AuthService } from './auth.service';
import { Request as ExpressRequest } from 'express';

interface AuthenticatedRequest extends ExpressRequest {
  user: {
    clerkId: string;
    id: string;
    email: string | null;
    role: string;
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
    // Retorna os dados do cliente do banco local.
    const id = req.user.id;

    return await this.authService.getLoggedUser(id);
  }

  /**
   * Atualiza o papel do usuário logado.
   */
  @Patch('role')
  @UseGuards(AuthGuard)
  async updateRole(
    @Request() req: AuthenticatedRequest,
    @Body('role') role: 'PACIENTE' | 'FISIOTERAPEUTA',
  ): Promise<any> {
    const clerkUserId = req.user.clerkId;
    return await this.authService.updateRole(clerkUserId, role);
  }
}
