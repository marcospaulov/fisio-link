import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { createClerkClient, verifyToken } from '@clerk/backend';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';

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
  async validateToken(token: string): Promise<any> {
    try {
      const secretKey = this.configService.get<string>('CLERK_SECRET_KEY') || '';
      // @ts-ignore - Bypassing unsafe call for verifyToken if types are not resolving in CI
      const decoded = await verifyToken(token, { secretKey });

      // O Clerk ID está no campo 'sub' do JWT
      if (decoded && (decoded as any).sub) {
        await this.syncUser((decoded as any).sub as string);
      }

      return decoded;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      this.logger.error(`Erro ao validar token: ${message}`);
      throw new UnauthorizedException('Token inválido ou expirado');
    }
  }

  /**
   * Sincroniza os dados do Clerk com o banco de dados local (tabela clientes).
   */
  async syncUser(clerkUserId: string): Promise<any> {
    try {
      // @ts-ignore
      const user = await (this.clerkClient as any).users.getUser(clerkUserId);

      if (!user) {
        throw new Error(`Usuário ${clerkUserId} não encontrado no Clerk`);
      }

      const email = (user.emailAddresses[0] as any)?.emailAddress;
      if (!email) {
        throw new Error(`Usuário ${clerkUserId} não possui e-mail principal`);
      }

      const nome = `${(user as any).firstName ?? ''} ${(user as any).lastName ?? ''}`.trim();
      const telefone = (user.phoneNumbers[0] as any)?.phoneNumber || null;

      // @ts-ignore
      const client = await (this.prisma as any).cliente.upsert({
        where: { email },
        update: {
          clerkId: user.id,
          nome,
          telefone,
        },
        create: {
          clerkId: user.id,
          email,
          nome,
          telefone,
        },
      });

      this.logger.log(`Usuário ${email} sincronizado com sucesso.`);
      return client;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      this.logger.error(`Erro na sincronização: ${message}`);
      throw err;
    }
  }

  /**
   * Permite buscar os dados do cliente logado diretamente do banco local.
   */
  async getLoggedClient(email: string): Promise<any> {
    // @ts-ignore
    return await (this.prisma as any).cliente.findUnique({
      where: { email },
    });
  }
}
