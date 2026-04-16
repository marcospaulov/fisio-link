import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import type { Prisma } from '../../generated/client';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole } from '../../generated/client';

export interface EnderecoData {
  cep: string;
  rua: string;
  numero: string;
  bairro: string;
  cidade: string;
  estado: string;
  complemento?: string;
  pais?: string;
  latitude?: number;
  longitude?: number;
}

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Atualiza ou cria os dados de endereço do usuário
   */
  async updateEndereco(clerkId: string, enderecoData: EnderecoData) {
    const user = await this.prisma.usuario.findUnique({ where: { clerkId } });
    if (!user) throw new NotFoundException('Usuário não encontrado');

    const endereco = await this.prisma.endereco.create({
      data: {
        cep: enderecoData.cep,
        rua: enderecoData.rua,
        numero: enderecoData.numero,
        bairro: enderecoData.bairro,
        cidade: enderecoData.cidade,
        estado: enderecoData.estado,
        complemento: enderecoData.complemento,
        pais: enderecoData.pais || 'Brasil',
        latitude: enderecoData.latitude,
        longitude: enderecoData.longitude,
      },
    });

    return await this.prisma.usuario.update({
      where: { clerkId },
      data: { idEndereco: endereco.idEndereco },
      include: { endereco: true },
    });
  }

  async getProfile(clerkId: string) {
    const user = await this.prisma.usuario.findUnique({
      where: { clerkId },
      include: { endereco: true, fisioterapeuta: true, paciente: true },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    return user;
  }

  async findProfessionalById(idUsuario: number) {
    const user = await this.prisma.usuario.findFirst({
      where: { idUsuario, role: UserRole.FISIOTERAPEUTA },
      include: {
        endereco: true,
        fisioterapeuta: {
          include: {
            disponibilidades: { orderBy: { diaSemana: 'asc' } },
            avaliacoes: {
              orderBy: { createdAt: 'desc' },
              take: 10,
            },
          },
        },
      },
    });

    if (!user) throw new NotFoundException('Profissional não encontrado');
    return user;
  }

  async findProfessionals(filters: {
    especialidade?: string | null;
    cep?: string | null;
    distancia?: string | null;
    precoMax?: number | null;
    ordenar?: 'relevance' | 'price' | 'rating' | null;
  }) {
    const approvedFilter: Prisma.UsuarioWhereInput = {
      fisioterapeuta: { is: { statusVerificacao: 'APROVADO' } },
    };

    const conditions: Prisma.UsuarioWhereInput[] = [
      { fisioterapeuta: { isNot: null } },
      // Só exibe profissionais aprovados
      approvedFilter,
    ];

    if (filters.especialidade) {
      conditions.push({
        fisioterapeuta: {
          is: {
            especialidade: {
              contains: filters.especialidade,
              mode: 'insensitive',
            },
          },
        },
      });
    }

    if (filters.cep) {
      conditions.push({
        endereco: {
          is: {
            cep: { contains: filters.cep, mode: 'insensitive' },
          },
        },
      });
    }

    if (typeof filters.precoMax === 'number') {
      conditions.push({
        fisioterapeuta: {
          is: { valorAtendimento: { lte: filters.precoMax } },
        },
      });
    }

    const where: Prisma.UsuarioWhereInput = {
      role: UserRole.FISIOTERAPEUTA,
      AND: conditions,
    };

    const orderBy: Prisma.UsuarioOrderByWithRelationInput[] = [];
    if (filters.ordenar === 'price') {
      orderBy.push({ fisioterapeuta: { valorAtendimento: 'asc' } });
    } else if (filters.ordenar === 'rating') {
      orderBy.push({ fisioterapeuta: { mediaAvaliacao: 'desc' } });
    } else {
      orderBy.push({ createdAt: 'desc' });
    }

    const professionals = await this.prisma.usuario.findMany({
      where,
      include: { endereco: true, fisioterapeuta: true },
      orderBy,
    });

    if (professionals.length > 0) {
      return professionals;
    }

    // TODO: remover fallback para PENDENTE quando houver fisioterapeutas aprovados em dev/seed.
    const fallbackWhere: Prisma.UsuarioWhereInput = {
      role: UserRole.FISIOTERAPEUTA,
      AND: conditions.filter((condition) => condition !== approvedFilter),
    };

    return await this.prisma.usuario.findMany({
      where: fallbackWhere,
      include: { endereco: true, fisioterapeuta: true },
      orderBy,
    });
  }

  /**
   * Atualiza ou cria os dados de Fisioterapeuta
   */
  async updateFisioterapeutaDetail(
    clerkId: string,
    data: {
      crefito: string;
      especialidade?: string;
      valorAtendimento?: number;
      raioAtendimento?: number;
    },
  ) {
    const user = await this.prisma.usuario.findUnique({
      where: { clerkId },
      include: { fisioterapeuta: true },
    });

    if (!user) throw new NotFoundException('Usuário não encontrado');

    if (user.role !== UserRole.FISIOTERAPEUTA) {
      // Força a role se necessário
      await this.prisma.usuario.update({
        where: { clerkId },
        data: { role: UserRole.FISIOTERAPEUTA },
      });
    }

    return await this.prisma.fisioterapeuta.upsert({
      where: { idUsuario: user.idUsuario },
      update: {
        crefito: data.crefito,
        especialidade: data.especialidade,
        valorAtendimento: data.valorAtendimento,
        raioAtendimento: data.raioAtendimento,
      },
      create: {
        idUsuario: user.idUsuario,
        crefito: data.crefito,
        especialidade: data.especialidade,
        valorAtendimento: data.valorAtendimento,
        raioAtendimento: data.raioAtendimento,
      },
    });
  }

  /**
   * Atualiza ou cria os dados de Paciente
   */
  async updatePacienteDetail(
    clerkId: string,
    data: {
      cpf?: string;
      convenio?: string;
      descricao?: string;
    },
  ) {
    const user = await this.prisma.usuario.findUnique({
      where: { clerkId },
      include: { paciente: true },
    });

    if (!user) throw new NotFoundException('Usuário não encontrado');

    if (user.role !== UserRole.PACIENTE) {
      await this.prisma.usuario.update({
        where: { clerkId },
        data: { role: UserRole.PACIENTE },
      });
    }

    return await this.prisma.paciente.upsert({
      where: { idUsuario: user.idUsuario },
      update: {
        cpf: data.cpf,
        convenio: data.convenio,
        descricao: data.descricao,
      },
      create: {
        idUsuario: user.idUsuario,
        cpf: data.cpf,
        convenio: data.convenio,
        descricao: data.descricao,
      },
    });
  }
}
