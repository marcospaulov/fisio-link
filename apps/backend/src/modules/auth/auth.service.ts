import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { createClerkClient } from '@clerk/backend';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  private clerkClient;
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {
    this.clerkClient = createClerkClient({
      secretKey: this.configService.get<string>('CLERK_SECRET_KEY'),
      publishableKey: this.configService.get<string>('NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY'),
    });
  }

  /**
   * Valida o token JWT vindo do frontend e sincroniza o usuário.
   */
  async validateToken(token: string) {
    try {
      // Verifica o token usando as chaves configuradas
      const decoded = await this.clerkClient.verifyToken(token);
      
      // Conforme requisito: Sincronização gerida pelo backend (pós-auth)
      // O Clerk ID está no campo 'sub' do JWT
      await this.syncUser(decoded.sub);
      
      return decoded;
    } catch (err) {
      this.logger.error(`Erro ao validar token: ${err.message}`);
      throw new UnauthorizedException('Token inválido ou expirado');
    }
  }

  /**
   * Sincroniza os dados do Clerk com o banco de dados local (tabela clientes).
   * Chave de integração: e-mail.
   */
  async syncUser(clerkUserId: string) {
    try {
      const user = await this.clerkClient.users.getUser(clerkUserId);
      
      if (!user) {
        throw new Error(`Usuário ${clerkUserId} não encontrado no Clerk`);
      }

      const email = user.emailAddresses[0]?.emailAddress;
      if (!email) {
        throw new Error(`Usuário ${clerkUserId} não possui e-mail principal`);
      }

      const nome = `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim();
      const telefone = user.phoneNumbers[0]?.phoneNumber || null;

      // Upsert no banco local usando e-mail como chave principal
      const client = await this.prisma.cliente.upsert({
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
    } catch (err) {
      this.logger.error(`Erro na sincronização: ${err.message}`);
      throw err;
    }
  }

  /**
   * Permite buscar os dados do cliente logado diretamente do banco local.
   */
  async getLoggedClient(email: string) {
    return this.prisma.cliente.findUnique({
      where: { email },
    });
  }
}
