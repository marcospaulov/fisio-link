import {
  Controller,
  Get,
  Patch,
  Post,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthGuard } from './guards/auth.guard';
import { AuthService } from './auth.service';
import type { AuthLoginDto, AuthRegisterDto, AuthResponseDto } from './dto/auth.dto';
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
  @Post('register')
  async register(
    @Body() payload: AuthRegisterDto,
  ): Promise<AuthResponseDto> {
    return await this.authService.registerUser(payload);
  }

  @Post('login')
  async login(@Body() payload: AuthLoginDto): Promise<AuthResponseDto> {
    return await this.authService.loginUser(payload);
  }

  @Get('session')
  @UseGuards(AuthGuard)
  async getSession(@Request() req: AuthenticatedRequest): Promise<any> {
    // Retorna os dados do cliente do banco local.
    return await this.authService.getLoggedUser(req.user.clerkId);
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
