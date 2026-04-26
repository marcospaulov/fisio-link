import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import {
  createClerkClient,
  verifyToken,
  type Session,
  type Token,
  type User,
  type ClerkClient,
} from '@clerk/backend';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import type {
  AuthLoginDto,
  AuthRegisterDto,
  AuthResponseDto,
} from './dto/auth.dto';
import { getLatLonFromCep } from '../geo/geo.services';

interface DecodedToken {
  sub: string;
  email_address?: string;
  [key: string]: string | number | boolean | undefined;
}

@Injectable()
export class AuthService {
  private clerkClient: ClerkClient;
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {
    const secretKey = this.configService.get<string>('CLERK_SECRET_KEY') || '';
    const publishableKey =
      this.configService.get<string>('CLERK_PUBLISHABLE_KEY') ||
      this.configService.get<string>('NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY') ||
      '';

    if (!secretKey) {
      this.logger.error(
        'CLERK_SECRET_KEY não encontrada nas variáveis de ambiente!',
      );
    }

    if (!publishableKey) {
      this.logger.warn(
        'CLERK_PUBLISHABLE_KEY não encontrada. Algumas funções do Clerk podem não funcionar.',
      );
    }

    this.clerkClient = createClerkClient({
      secretKey,
      publishableKey,
    });
  }

  async registerUser(payload: AuthRegisterDto): Promise<AuthResponseDto> {
    if (payload.password.length < 8) {
      throw new BadRequestException('A senha deve ter no mínimo 8 caracteres.');
    }

    const email = payload.email.trim().toLowerCase();
    const name = payload.name.trim();

    let clerkUser: User;
    try {
      clerkUser = await this.clerkClient.users.createUser({
        emailAddress: [email],
        password: payload.password,
        firstName: name,
        publicMetadata: { role: payload.role },
      });
    } catch (error: unknown) {
      const message = this.formatClerkError(
        error,
        'Falha ao criar usuário no Clerk.',
      );
      throw new BadRequestException(message);
    }

    try {
      await this.createLocalUserFromRegisterPayload(clerkUser.id, payload);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(
        `Falha ao criar usuário local para Clerk user ${clerkUser.id}: ${message}`,
      );
      try {
        await this.clerkClient.users.deleteUser(clerkUser.id);
      } catch (cleanupError: unknown) {
        const cleanupMessage =
          cleanupError instanceof Error
            ? cleanupError.message
            : String(cleanupError);
        this.logger.error(
          `Falha ao remover usuário Clerk órfão ${clerkUser.id}: ${cleanupMessage}`,
        );
      }
      throw error;
    }

    const session: Session = await this.clerkClient.sessions.createSession({
      userId: clerkUser.id,
    });

    const tokenResponse: Token = await this.clerkClient.sessions.getToken(
      session.id,
      undefined,
      86400,
    );
    const token = tokenResponse.jwt;

    if (!token) {
      throw new Error('Não foi possível gerar o token de sessão.');
    }

    return {
      token,
      role: payload.role,
      clerkId: clerkUser.id,
      email,
      name,
    };
  }

  async loginUser(payload: AuthLoginDto): Promise<AuthResponseDto> {
    const email = payload.email.trim().toLowerCase();

    const usersResponse = await this.clerkClient.users.getUserList({
      emailAddress: [email],
    });
    const clerkUsers = usersResponse.data;
    const clerkUser = clerkUsers.length > 0 ? clerkUsers[0] : null;

    if (!clerkUser || !clerkUser.id) {
      throw new UnauthorizedException('Credenciais inválidas.');
    }

    await this.clerkClient.users.verifyPassword({
      userId: clerkUser.id,
      password: payload.password,
    });

    const session: Session = await this.clerkClient.sessions.createSession({
      userId: clerkUser.id,
    });

    const tokenResponse: Token = await this.clerkClient.sessions.getToken(
      session.id,
      undefined,
      86400,
    );
    const token = tokenResponse.jwt;

    if (!token) {
      throw new Error('Não foi possível gerar o token de sessão.');
    }

    const role =
      (clerkUser.publicMetadata?.role as
        | 'PACIENTE'
        | 'FISIOTERAPEUTA'
        | 'ADMIN') || 'PACIENTE';

    const firstName = clerkUser.firstName || email;

    return {
      token,
      role,
      clerkId: clerkUser.id,
      email,
      name: String(firstName),
    };
  }

  private async createLocalUserFromRegisterPayload(
    clerkId: string,
    payload: AuthRegisterDto,
  ) {
    const enderecoData = payload.endereco;

    let geoCoords: { latitude: number; longitude: number } | null = null;
    try {
      geoCoords = await getLatLonFromCep(enderecoData);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn(
        `Falha ao obter lat/lon para CEP ${enderecoData.cep}: ${message}`,
      );
    }

    const email = payload.email.trim().toLowerCase();
    const nome = payload.name.trim();
    const telefone = payload.telefone || null;
    const role = payload.role;

    const enderecoDataPayload = {
      cep: enderecoData.cep,
      rua: enderecoData.rua,
      numero: enderecoData.numero,
      bairro: enderecoData.bairro,
      cidade: enderecoData.cidade,
      estado: enderecoData.estado,
      complemento: enderecoData.complemento || null,
      latitude: geoCoords?.latitude ?? null,
      longitude: geoCoords?.longitude ?? null,
    };

    const pacienteUpsert =
      payload.role === 'PACIENTE'
        ? {
            create: {
              cpf: payload.cpf || null,
              convenio: payload.convenio || null,
              descricao: payload.cuidados || null,
            },
            update: {
              cpf: payload.cpf || null,
              convenio: payload.convenio || null,
              descricao: payload.cuidados || null,
            },
          }
        : undefined;

    const fisioterapeutaUpsert =
      payload.role === 'FISIOTERAPEUTA'
        ? {
            create: {
              crefito: payload.crefito || '',
              especialidade: payload.especialidade || null,
              valorAtendimento: this.parseDecimal(payload.valorSessao),
              raioAtendimento: payload.raioAtendimento || null,
            },
            update: {
              crefito: payload.crefito || '',
              especialidade: payload.especialidade || null,
              valorAtendimento: this.parseDecimal(payload.valorSessao),
              raioAtendimento: payload.raioAtendimento || null,
            },
          }
        : undefined;

    await this.prisma.usuario.upsert({
      where: { clerkId },
      create: {
        clerkId,
        email,
        nome,
        role,
        telefone,
        endereco: {
          create: enderecoDataPayload,
        },
        ...(payload.role === 'PACIENTE'
          ? { paciente: { create: pacienteUpsert?.create } }
          : {}),
        ...(payload.role === 'FISIOTERAPEUTA'
          ? { fisioterapeuta: { create: fisioterapeutaUpsert?.create } }
          : {}),
      },
      update: {
        email,
        nome,
        role,
        telefone,
        endereco: {
          upsert: {
            create: enderecoDataPayload,
            update: enderecoDataPayload,
          },
        },
        ...(payload.role === 'PACIENTE'
          ? { paciente: { upsert: pacienteUpsert! } }
          : {}),
        ...(payload.role === 'FISIOTERAPEUTA'
          ? { fisioterapeuta: { upsert: fisioterapeutaUpsert! } }
          : {}),
      },
    });
  }

  private parseDecimal(value?: string): string | undefined {
    if (!value) {
      return undefined;
    }

    const normalized = value.replace(',', '.').replace(/[^0-9.]/g, '');
    return normalized || undefined;
  }

  private formatClerkError(error: unknown, fallbackMessage: string): string {
    const clerkError = error as {
      errors?: Array<{ code?: string; message?: string }>;
      code?: string;
      message?: string;
    };
    const detail = clerkError.errors?.[0];
    const code = detail?.code || clerkError.code;
    const message = detail?.message || clerkError.message;

    if (code === 'form_password_length_too_short') {
      return 'A senha deve ter no mínimo 8 caracteres.';
    }

    if (code === 'form_password_pwned') {
      return 'Senha comprometida. Use uma senha diferente e mais segura.';
    }

    if (typeof message === 'string' && message.trim()) {
      return message.trim();
    }

    if (error instanceof Error && error.message.trim()) {
      return error.message.trim();
    }

    return fallbackMessage;
  }

  /**
   * Valida o token JWT vindo do frontend usando a chave secreta do Clerk.
   * Não sincroniza mais com o banco, pois isso é responsabilidade do Webhook.
   */
  async validateToken(token: string): Promise<DecodedToken> {
    try {
      const secretKey =
        this.configService.get<string>('CLERK_SECRET_KEY') ||
        process.env.CLERK_SECRET_KEY ||
        '';

      if (!secretKey) {
        throw new Error('CLERK_SECRET_KEY não configurada no Vercel Dashboard');
      }

      this.logger.debug('Iniciando validação de token...');

      const decoded = (await verifyToken(token, {
        secretKey: secretKey.trim(),
        // Aumentando a tolerância de skew de relógio para evitar erros de expiração precoce
        clockSkewInMs: 60000,
      })) as unknown as DecodedToken;

      return decoded;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      this.logger.error(`Erro ao validar token: ${message}`);

      // Retorna uma mensagem mais específica para o frontend
      throw new UnauthorizedException(
        `Falha na validação do Clerk: ${message}`,
      );
    }
  }

  /**
   * Atualiza o papel (role) do usuário no Clerk.
   * A sincronização para o banco local ocorrerá de forma assíncrona via Webhook.
   */
  async updateRole(
    clerkUserId: string,
    role: 'PACIENTE' | 'FISIOTERAPEUTA',
  ): Promise<void> {
    try {
      await this.clerkClient.users.updateUser(clerkUserId, {
        publicMetadata: { role },
      });

      // Sincroniza o papel no banco local para evitar inconsistências
      await this.prisma.usuario.update({
        where: { clerkId: clerkUserId },
        data: {
          role: role === 'FISIOTERAPEUTA' ? 'FISIOTERAPEUTA' : 'PACIENTE',
        },
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      this.logger.error(`Erro ao atualizar role: ${message}`);
      if (err instanceof Error) {
        throw err;
      }
      throw new Error(message);
    }
  }

  /**
   * Retorna o objeto bruto do Prisma para uso interno (ex: dashboard).
   * Inclui as relações fisioterapeuta, paciente e endereco.
   */
  async getRawUser(clerkId: string) {
    return await this.prisma.usuario.findUnique({
      where: { clerkId },
      include: {
        fisioterapeuta: true,
        paciente: true,
        endereco: true,
      },
    });
  }

  /**
   * Permite buscar os dados do usuário logado diretamente do banco local.
   * Retorna um objeto normalizado com os campos esperados pelo frontend.
   */
  async getLoggedUser(clerkId: string) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { clerkId },
      include: {
        fisioterapeuta: true,
        paciente: true,
        endereco: true,
      },
    });

    if (!usuario) {
      return null;
    }

    return {
      role: usuario.role,
      name: usuario.nome,
      email: usuario.email,
      telefone: usuario.telefone ?? undefined,
      // Campos de paciente
      cpf: usuario.paciente?.cpf ?? undefined,
      convenio: usuario.paciente?.convenio ?? undefined,
      cuidados: usuario.paciente?.descricao ?? undefined,
      // Campos de fisioterapeuta
      crefito: usuario.fisioterapeuta?.crefito ?? undefined,
      especialidade: usuario.fisioterapeuta?.especialidade ?? undefined,
      bio: usuario.fisioterapeuta?.bio ?? undefined,
      raioAtendimento: usuario.fisioterapeuta?.raioAtendimento ?? undefined,
      valorSessao: usuario.fisioterapeuta?.valorAtendimento
        ? String(usuario.fisioterapeuta.valorAtendimento)
        : undefined,
      // Endereço
      endereco: usuario.endereco
        ? {
            cep: usuario.endereco.cep,
            rua: usuario.endereco.rua,
            numero: usuario.endereco.numero,
            bairro: usuario.endereco.bairro,
            cidade: usuario.endereco.cidade,
            estado: usuario.endereco.estado,
            complemento: usuario.endereco.complemento ?? undefined,
          }
        : undefined,
    };
  }
}
