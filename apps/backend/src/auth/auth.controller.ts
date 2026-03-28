import { Controller, Post, Body, HttpCode, HttpStatus, UnauthorizedException, Get, UseGuards, Req, NotFoundException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from './auth.guard';
import { RolesGuard } from './roles.guard';
import { Roles } from './decorators/roles.decorator';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { PrismaService } from '../prisma/prisma.service';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly prisma: PrismaService,
  ) {}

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
    // req.user.userId é o clerkId (sub do JWT), injetado pelo AuthGuard após syncUser()
    const clerkId = req.user.userId;

    // Busca o usuário do banco — o guard já garantiu a sincronização antes deste ponto
    const cliente = await this.prisma.cliente.findUnique({
      where: { clerkId },
    });

    if (!cliente) {
      throw new NotFoundException('Usuário não encontrado no banco de dados.');
    }

    return {
      userId: clerkId,
      nome: cliente.nome,
      role: cliente.role?.toLowerCase() || 'paciente',
      message: 'Você está autenticado!',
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
