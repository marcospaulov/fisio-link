import { Injectable, Inject, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { ClerkClient, User } from '@clerk/backend';

@Injectable()
export class SyncService {
  private readonly logger = new Logger(SyncService.name);

  constructor(
    private prisma: PrismaService,
    @Inject('CLERK_CLIENT') private clerk: ClerkClient,
  ) {}

  async syncUser(clerkUserId: string) {
    try {
      this.logger.log(`Iniciando sincronização para o usuário: ${clerkUserId}`);
      const user: User = await this.clerk.users.getUser(clerkUserId);
      const email = user.emailAddresses[0]?.emailAddress;

      if (!email) {
        throw new Error(`Usuário ${clerkUserId} não possui e-mail.`);
      }

      // Extrai a role do publicMetadata do Clerk
      // O Clerk permite guardar { "role": "fisioterapeuta" } em public_metadata
      const clerkRole: string = (user.publicMetadata?.role as string) || 'PACIENTE';
      const role = clerkRole.toUpperCase() === 'FISIOTERAPEUTA' ? 'FISIOTERAPEUTA' : 'PACIENTE';

      // Sincroniza com a tabela de Clientes (ou Fisioterapeutas caso queira separar)
      // Para este MVP, manteremos no Cliente com a flag de role como solicitado.
      await this.prisma.cliente.upsert({
        where: { email },
        update: {
          clerkId: user.id,
          nome: `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim(),
          role: role as any,
        },
        create: {
          clerkId: user.id,
          email,
          nome: `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim(),
          role: role as any,
        },
      });

      // Se for fisioterapeuta, também garante que esteja na tabela de Fisioterapeutas
      if (role === 'FISIOTERAPEUTA') {
        await this.prisma.fisioterapeuta.upsert({
          where: { email },
          update: {
            clerkId: user.id,
            nome: `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim(),
          },
          create: {
            clerkId: user.id,
            email,
            nome: `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim(),
          },
        });
      }

      this.logger.log(`Usuário ${email} sincronizado como ${role}.`);
    } catch (error) {
      this.logger.error(`Erro ao sincronizar usuário ${clerkUserId}: ${error.message}`);
      throw error;
    }
  }
}
