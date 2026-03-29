import { ConflictException, Injectable, Inject, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { ClerkClient, User } from '@clerk/backend';

type AppRole = 'PACIENTE' | 'FISIOTERAPEUTA';

export interface SyncedUserContext {
  usuarioId: string;
  role: AppRole;
  email: string;
  nome: string;
}

@Injectable()
export class SyncService {
  private readonly logger = new Logger(SyncService.name);

  constructor(
    private prisma: PrismaService,
    @Inject('CLERK_CLIENT') private clerk: ClerkClient,
  ) {}

  private normalizeRole(roleRaw: unknown): AppRole {
    const role = String(roleRaw ?? 'PACIENTE').toUpperCase();
    return role === 'FISIOTERAPEUTA' ? 'FISIOTERAPEUTA' : 'PACIENTE';
  }

  async syncUser(clerkUserId: string): Promise<SyncedUserContext> {
    try {
      this.logger.log(`Iniciando sincronização para o usuário: ${clerkUserId}`);
      const user: User = await this.clerk.users.getUser(clerkUserId);
      const email = user.emailAddresses[0]?.emailAddress;

      if (!email) {
        throw new Error(`Usuário ${clerkUserId} não possui e-mail.`);
      }

      const role = this.normalizeRole(user.publicMetadata?.role);
      const nome = `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim();

      const existingUsuario = await this.prisma.usuario.findUnique({
        where: { clerkId: user.id },
        select: { id: true },
      });

      if (!existingUsuario) {
        const emailConflict = await this.prisma.usuario.findUnique({
          where: { email },
          select: { id: true, clerkId: true },
        });

        if (emailConflict && emailConflict.clerkId !== user.id) {
          this.logger.warn(
            `Conflito de sincronização para ${email}: clerkId existente=${emailConflict.clerkId}, recebido=${user.id}`,
          );
          throw new ConflictException(
            'Já existe um usuário local com este e-mail vinculado a outro identificador de autenticação. Faça a migração manual antes de continuar.',
          );
        }
      }

      const usuario = existingUsuario
        ? await this.prisma.usuario.update({
            where: { id: existingUsuario.id },
            data: {
              clerkId: user.id,
              email,
              nome,
              role,
            },
          })
        : await this.prisma.usuario.create({
            data: {
              clerkId: user.id,
              email,
              nome,
              role,
            },
          });

      if (role === 'FISIOTERAPEUTA') {
        await this.prisma.fisioterapeuta.upsert({
          where: { usuarioId: usuario.id },
          update: {},
          create: { usuarioId: usuario.id },
        });
      } else {
        await this.prisma.paciente.upsert({
          where: { usuarioId: usuario.id },
          update: {},
          create: { usuarioId: usuario.id },
        });
      }

      this.logger.log(`Usuário ${email} sincronizado como ${role}.`);
      return {
        usuarioId: usuario.id,
        role,
        email,
        nome,
      };
    } catch (error) {
      this.logger.error(`Erro ao sincronizar usuário ${clerkUserId}: ${error.message}`);
      throw error;
    }
  }
}
