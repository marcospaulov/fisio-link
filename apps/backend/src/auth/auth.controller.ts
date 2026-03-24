import { Controller, Post, Body, HttpCode, HttpStatus, UnauthorizedException, Get, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from './auth.guard';
import { RolesGuard } from './roles.guard';
import { Roles } from './decorators/roles.decorator';
import { LoginDto, RegisterDto } from './dto/auth.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() body: RegisterDto) {
    const { email, password, nome } = body;
    // Opcional: Adicionar um campo de role no DTO p/ decidir se será fisio ou paciente
    return this.authService.register(email, password, nome);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() body: LoginDto) {
    const { email, password } = body;
    const result = await this.authService.login(email, password);
    
    if (result.status !== 'complete') {
        throw new UnauthorizedException('Login incompleto');
    }

    return {
        message: 'Login realizado com sucesso',
        userId: result.userId,
        token: result.token,
    };
  }

  @Get('me')
  @UseGuards(AuthGuard)
  async getMe(@Req() req: any) {
    // req.user contém o objeto Auth do Clerk injetado pelo AuthGuard
    const { userId, publicMetadata } = req.user;
    
    return {
        userId,
        nome: `${req.user.firstName ?? ''} ${req.user.lastName ?? ''}`.trim(),
        role: publicMetadata?.role || 'paciente', // Padrão
        message: 'Você está autenticado!'
    };
  }

  // Exemplo de rota protegida por ROLE no backend
  @Get('dashboard-data')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('fisioterapeuta')
  async getDashboardData() {
    return {
        stats: { appointments: 12, revenue: 1500 },
        message: 'Dados confidenciais de fisioterapeuta'
    };
  }
}
