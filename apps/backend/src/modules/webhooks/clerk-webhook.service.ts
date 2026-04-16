import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole } from '../../generated/client';
import { PrismaClientKnownRequestError } from '@prisma/client-runtime-utils';

interface ClerkEmailAddress {
  email_address: string;
}

export interface ClerkUserPayload {
  id: string;
  email_addresses: ClerkEmailAddress[];
  first_name?: string | null;
  last_name?: string | null;
  public_metadata: {
    role?: string;
    [key: string]: unknown;
  };
  unsafe_metadata: {
    crefito?: string;
    especialidade?: string;
    raioAtendimento?: string | number;
    valorSessao?: string | number;
    cpf?: string;
    convenio?: string;
    cuidados?: string;
    [key: string]: unknown;
  };
}

@Injectable()
export class ClerkWebhookService {
  private readonly logger = new Logger(ClerkWebhookService.name);

  constructor(private readonly prisma: PrismaService) {}

  async handleUserEvent(eventType: string, payload: ClerkUserPayload) {
    if (eventType === 'user.created' || eventType === 'user.updated') {
      const { id, email_addresses, first_name, last_name, public_metadata } =
        payload;

      const email =
        email_addresses && email_addresses.length > 0
          ? email_addresses[0].email_address
          : null;

      if (!email) {
        this.logger.warn(`Webhook event ${eventType} without email: ${id}`);
        return;
      }

      const nome = `${first_name || ''} ${last_name || ''}`.trim();

      // Define a role extraindo do public_metadata. Se não existir, PACIENTE.
      let role: UserRole = UserRole.PACIENTE;
      if (public_metadata && public_metadata.role) {
        if (public_metadata.role === 'FISIOTERAPEUTA') {
          role = UserRole.FISIOTERAPEUTA;
        } else if (public_metadata.role === 'ADMIN') {
          role = UserRole.ADMIN;
        }
      }

      try {
        await this.prisma.usuario.upsert({
          where: { clerkId: id },
          update: {
            email,
            nome,
            role,
          },
          create: {
            clerkId: id,
            email,
            nome,
            role,
          },
        });
      } catch (error: unknown) {
        if (
          error instanceof PrismaClientKnownRequestError &&
          error.code === 'P2002'
        ) {
          const meta = error.meta as
            | {
                cause?: {
                  constraint?: {
                    fields?: string[];
                  };
                };
              }
            | undefined;
          const fields = meta?.cause?.constraint?.fields;

          if (fields?.includes('email')) {
            const existingUser = await this.prisma.usuario.findUnique({
              where: { email },
            });

            if (existingUser) {
              await this.prisma.usuario.update({
                where: { email },
                data: {
                  clerkId: id,
                  nome,
                  role,
                },
              });
              this.logger.log(
                `Existing user ${existingUser.idUsuario} updated with clerkId ${id} and role ${role}`,
              );
            } else {
              throw error;
            }
          } else {
            throw error;
          }
        }
      }

      this.logger.log(
        `User ${id} (${email}) synced successfully with role ${role}`,
      );
    } else {
      this.logger.log(`Event type ${eventType} ignored`);
    }
  }
}
