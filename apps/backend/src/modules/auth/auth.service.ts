import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { createClerkClient, verifyToken } from '@clerk/backend';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
// @ts-expect-error - Prisma client types are generated at build time
import { User, UserRole } from '@prisma/client';

interface ClerkUser {
  id: string;
  emailAddresses: { emailAddress: string }[];
  firstName?: string | null;
  lastName?: string | null;
  phoneNumbers: { phoneNumber: string | null }[];
  publicMetadata: {
    role?: 'PACIENTE' | 'FISIOTERAPEUTA' | 'ADMIN';
  };
}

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
    const publishableKey = this.configService.get<string>(
      'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY',
    ) || '';

    this.clerkClient = createClerkClient({
      secretKey,
      publishableKey,
    });
  }

  /**
   * Valida o token JWT vindo do frontend e sincroniza o usuário.
   */
  async validateToken(token: string): Promise<DecodedToken> {
    try {
      const secretKey = this.configService.get<string>('CLERK_SECRET_KEY') || '';
      const decoded = (await verifyToken(token, { secretKey })) as unknown as DecodedToken;

      // O Clerk ID está no campo 'sub' do JWT
      if (decoded?.sub) {
        await this.syncUser(decoded.sub);
      }

      return decoded;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      this.logger.error(`Erro ao validar token: ${message}`);
      throw new UnauthorizedException('Token inválido ou expirado');
    }
  }

  /**
   * Sincroniza os dados do Clerk com o banco de dados local (tabela usuarios).
   */
  async syncUser(clerkUserId: string): Promise<User> {
    try {
      const user = (await this.clerkClient.users.getUser(clerkUserId)) as unknown as ClerkUser;

      if (!user) {
        throw new Error(`Usuário ${clerkUserId} não encontrado no Clerk`);
      }

      const email = user.emailAddresses[0]?.emailAddress;
      if (!email) {
        throw new Error(`Usuário ${clerkUserId} não possui e-mail principal`);
      }

      const nome = `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim();
      const telefone = user.phoneNumbers[0]?.phoneNumber || null;
      const role = user.publicMetadata?.role || 'PACIENTE';

      // @ts-expect-error - Prisma client types are generated at build time
      const dbUser = await this.prisma.user.upsert({
        where: { email },
        update: {
          clerkId: user.id,
          nome,
          telefone,
          role: role as UserRole,
        },
        create: {
          clerkId: user.id,
          email,
          nome,
          telefone,
          role: role as UserRole,
        },
      });

      this.logger.log(`Usuário ${email} (${role}) sincronizado com sucesso.`);
      return dbUser;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      this.logger.error(`Erro na sincronização: ${message}`);
      throw err;
    }
  }

  /**
   * Atualiza o papel (role) do usuário no Clerk e sincroniza.
   */
  async updateRole(clerkUserId: string, role: 'PACIENTE' | 'FISIOTERAPEUTA'): Promise<User> {
    try {
      await this.clerkClient.users.updateUser(clerkUserId, {
        publicMetadata: { role },
      });
      return await this.syncUser(clerkUserId);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      this.logger.error(`Erro ao atualizar role: ${message}`);
      throw err;
    }
  }

  /**
   * Permite buscar os dados do usuário logado diretamente do banco local.
   */
  async getLoggedUser(email: string): Promise<User | null> {
    // @ts-expect-error - Prisma client types are generated at build time
    return await this.prisma.user.findUnique({
      where: { email },
    });
  }
}
