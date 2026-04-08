import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole } from '../../generated/client';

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
      const {
        id,
        email_addresses,
        first_name,
        last_name,
        public_metadata,
        unsafe_metadata,
      } = payload;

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

      // Extrai dados profissionais do unsafe_metadata
      const crefito = unsafe_metadata?.crefito || null;
      const especialidade = unsafe_metadata?.especialidade || null;
      const raioAtendimento = unsafe_metadata?.raioAtendimento
        ? Number(unsafe_metadata.raioAtendimento)
        : null;

      // Extrai dados de paciente do unsafe_metadata
      const cpf = unsafe_metadata?.cpf || null;
      const convenio = unsafe_metadata?.convenio || null;
      const cuidadosEspeciais = unsafe_metadata?.cuidados || null;

      // Converte valorSessao para number para o Prisma Decimal de forma robusta
      let valorSessao = null;
      if (unsafe_metadata?.valorSessao) {
        const valueStr = String(unsafe_metadata.valorSessao)
          .replace(',', '.')
          .trim();
        const parsed = parseFloat(valueStr);
        if (!isNaN(parsed)) {
          valorSessao = parsed;
        }
      }

      await this.prisma.user.upsert({
        where: { id },
        update: {
          email,
          nome,
          role,
          crefito,
          especialidade,
          raioAtendimento,
          valorSessao,
          cpf,
          convenio,
          cuidadosEspeciais,
        },
        create: {
          id,
          email,
          nome,
          role,
          crefito,
          especialidade,
          raioAtendimento,
          valorSessao,
          cpf,
          convenio,
          cuidadosEspeciais,
        },
      });

      this.logger.log(
        `User ${id} (${email}) upserted successfully with role ${role}`,
      );
    } else {
      this.logger.log(`Event type ${eventType} ignored`);
    }
  }
}
