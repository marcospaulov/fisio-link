import { Controller, Post, Body, HttpCode, HttpStatus, UnauthorizedException, Get, UseGuards, Req, NotFoundException } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { AuthGuard } from './auth.guard';
import { RolesGuard } from './roles.guard';
import { Roles } from './decorators/roles.decorator';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { PrismaService } from '../prisma/prisma.service';
import {
  ApiErrorResponseDto,
  DashboardDataResponseDto,
  LoginResponseDto,
  MeResponseDto,
  RegisterResponseDto,
} from '../docs/api-doc.models';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly prisma: PrismaService,
  ) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Registra um novo usuário' })
  @ApiBody({ type: RegisterDto })
  @ApiCreatedResponse({
    description: 'Usuário criado e sincronizado com sucesso',
    type: RegisterResponseDto,
  })
  @ApiConflictResponse({ description: 'E-mail já cadastrado', type: ApiErrorResponseDto })
  async register(@Body() body: RegisterDto) {
    const { email, password, nome, role } = body;
    return this.authService.register(email, password, nome, role);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Autentica um usuário e retorna token JWT' })
  @ApiBody({ type: LoginDto })
  @ApiOkResponse({
    description: 'Login concluído com sucesso',
    type: LoginResponseDto,
  })
  @ApiUnauthorizedResponse({ description: 'Dados inválidos ou login incompleto', type: ApiErrorResponseDto })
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
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Retorna o usuário autenticado no backend' })
  @ApiOkResponse({
    description: 'Usuário autenticado',
    type: MeResponseDto,
  })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido', type: ApiErrorResponseDto })
  @ApiNotFoundResponse({ description: 'Usuário não encontrado no banco local', type: ApiErrorResponseDto })
  async getMe(@Req() req: any) {
    // req.user.userId é o clerkId (sub do JWT), injetado pelo AuthGuard após syncUser()
    const clerkId = req.user.userId;

    // Busca o usuário do banco — o guard já garantiu a sincronização antes deste ponto
    const usuario = await this.prisma.usuario.findUnique({
      where: { clerkId },
    });

    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado no banco de dados.');
    }

    return {
      userId: clerkId,
      nome: usuario.nome,
      role: usuario.role?.toLowerCase() || 'paciente',
      message: 'Você está autenticado!',
    };
  }

  // Exemplo de rota protegida por ROLE no backend
  @Get('dashboard-data')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('fisioterapeuta')
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Exemplo de rota restrita para fisioterapeuta' })
  @ApiOkResponse({
    description: 'Dados protegidos do dashboard',
    type: DashboardDataResponseDto,
  })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido', type: ApiErrorResponseDto })
  @ApiForbiddenResponse({ description: 'Acesso negado para a role atual', type: ApiErrorResponseDto })
  async getDashboardData() {
    return {
        stats: { appointments: 12, revenue: 1500 },
        message: 'Dados confidenciais de fisioterapeuta'
    };
  }
}
