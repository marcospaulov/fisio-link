import {
  Injectable,
  Logger,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { GoogleGenAI } from '@google/genai';
import type { Prisma } from '../../generated/client';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole } from '../../generated/client';
import { GenerateBioDto } from './users.controller';
import { encryptData, decryptData } from '../../utils/crypto.util';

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
  private ai: GoogleGenAI | null = null;

  constructor(private readonly prisma: PrismaService) {
    if (process.env.GEMINI_API_KEY) {
      this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    } else {
      this.logger.warn(
        'GEMINI_API_KEY not found in environment. AI features will not work.',
      );
    }
  }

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

    if (user.paciente) {
      if (user.paciente.cpf) user.paciente.cpf = decryptData(user.paciente.cpf);
      if (user.paciente.descricao)
        user.paciente.descricao = decryptData(user.paciente.descricao);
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
      select: {
        idUsuario: true,
        nome: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        endereco: {
          select: {
            idEndereco: true,
            pais: true,
            estado: true,
            cidade: true,
            bairro: true,
            cep: true,
            latitude: true,
            longitude: true,
          },
        },
        fisioterapeuta: true,
      },
      orderBy,
    });

    return professionals;
  }

  /**
   * Atualiza ou cria os dados de Fisioterapeuta
   */
  async updateFisioterapeutaDetail(
    clerkId: string,
    data: {
      telefone?: string;
      crefito: string;
      especialidade?: string;
      bio?: string;
      valorAtendimento?: number;
      raioAtendimento?: number;
    },
  ) {
    const user = await this.prisma.usuario.findUnique({
      where: { clerkId },
      include: { fisioterapeuta: true },
    });

    if (!user) throw new NotFoundException('Usuário não encontrado');

    if (user.role !== UserRole.FISIOTERAPEUTA || data.telefone !== undefined) {
      await this.prisma.usuario.update({
        where: { clerkId },
        data: {
          ...(user.role !== UserRole.FISIOTERAPEUTA
            ? { role: UserRole.FISIOTERAPEUTA }
            : {}),
          ...(data.telefone !== undefined ? { telefone: data.telefone } : {}),
        },
      });
    }

    return await this.prisma.fisioterapeuta.upsert({
      where: { idUsuario: user.idUsuario },
      update: {
        crefito: data.crefito,
        especialidade: data.especialidade,
        bio: data.bio,
        valorAtendimento: data.valorAtendimento,
        raioAtendimento: data.raioAtendimento,
      },
      create: {
        idUsuario: user.idUsuario,
        crefito: data.crefito,
        especialidade: data.especialidade,
        bio: data.bio,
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
      telefone?: string;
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

    if (user.role !== UserRole.PACIENTE || data.telefone !== undefined) {
      await this.prisma.usuario.update({
        where: { clerkId },
        data: {
          ...(user.role !== UserRole.PACIENTE
            ? { role: UserRole.PACIENTE }
            : {}),
          ...(data.telefone !== undefined ? { telefone: data.telefone } : {}),
        },
      });
    }

    return await this.prisma.paciente.upsert({
      where: { idUsuario: user.idUsuario },
      update: {
        cpf: data.cpf ? encryptData(data.cpf) : undefined,
        convenio: data.convenio,
        descricao: data.descricao ? encryptData(data.descricao) : undefined,
      },
      create: {
        idUsuario: user.idUsuario,
        cpf: data.cpf ? encryptData(data.cpf) : undefined,
        convenio: data.convenio,
        descricao: data.descricao ? encryptData(data.descricao) : undefined,
      },
    });
  }

  /**
   * Gera uma bio profissional para o fisioterapeuta utilizando IA
   */
  async generateProfessionalBio(payload: GenerateBioDto) {
    if (!this.ai) {
      throw new InternalServerErrorException(
        'O serviço de inteligência artificial não está configurado.',
      );
    }

    try {
      const prompt = `Você é um especialista em marketing para fisioterapeutas. Crie uma bio profissional e engajadora em primeira pessoa para um fisioterapeuta com as seguintes informações:
Nome: ${payload.nome}
Especialidade: ${payload.especialidade}
Ano de Formação: ${payload.ano_formacao || 'Não informado'}
Instituição de Ensino: ${payload.instituicao_ensino || 'Não informado'}
Tempo de Experiência: ${payload.tempo_experiencia || 'Não informado'}

A bio deve ter no máximo 3 parágrafos curtos, transmitindo confiança, empatia e profissionalismo. Retorne apenas o texto da bio, sem usar aspas ou markdown desnecessário.`;

      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          temperature: 0.7,
        },
      });

      return { bio: response.text };
    } catch (error: unknown) {
      this.logger.error('Erro ao gerar bio com IA', error);
      let errorMessage =
        'Não foi possível gerar a BIO com IA. Verifique se a chave é válida e tente novamente.';

      const isRateLimit =
        typeof error === 'object' &&
        error !== null &&
        'status' in error &&
        (error as { status: number }).status === 429;
      const msg = error instanceof Error ? error.message.toLowerCase() : '';

      if (isRateLimit || msg.includes('quota') || msg.includes('exhausted')) {
        errorMessage =
          'Não foi possível gerar a BIO com IA. O limite de uso gratuito da API foi atingido.';
      }

      throw new InternalServerErrorException(errorMessage);
    }
  }
}
