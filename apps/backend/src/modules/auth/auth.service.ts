import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { createClerkClient, verifyToken } from '@clerk/backend';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { Usuario } from '../../generated/client';

interface DecodedToken {
  sub: string;
  email_address?: string;
  [key: string]: string | number | boolean | undefined;
}

@Injectable()
export class AuthService {
  private clerkClient: ReturnType<typeof createClerkClient>;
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
      throw err;
    }
  }

  /**
   * Permite buscar os dados do usuário logado diretamente do banco local.
   */
  async getLoggedUser(clerkId: string): Promise<Usuario | null> {
    return await this.prisma.usuario.findUnique({
      where: { clerkId },
      include: {
        fisioterapeuta: true,
        paciente: true,
        endereco: true,
      },
    });
  }
}
