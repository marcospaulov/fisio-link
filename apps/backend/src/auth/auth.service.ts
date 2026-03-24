import { Injectable, Inject, UnauthorizedException, Logger, ConflictException } from '@nestjs/common';
import type { ClerkClient } from '@clerk/backend';
import axios from 'axios';
import { SyncService } from '../sync/sync.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @Inject('CLERK_CLIENT') private clerk: ClerkClient,
    private syncService: SyncService,
  ) {}

  async register(email: string, pass: string, nome: string, role?: string) {
    try {
      this.logger.log(`Registrando usuário: ${email} com role ${role || 'paciente'}`);
      const user = await this.clerk.users.createUser({
        emailAddress: [email],
        password: pass,
        firstName: nome.split(' ')[0],
        lastName: nome.split(' ').slice(1).join(' '),
        // O Clerk aceita publicMetadata p/ definir regras de negócio visíveis ao front
        publicMetadata: {
            role: role || 'paciente'
        }
      });

      // Sincroniza imediatamente com o banco de dados
      await this.syncService.syncUser(user.id);
      
      return { 
        message: 'Usuário registrado com sucesso', 
        userId: user.id 
      };
    } catch (e) {
      if (e.errors && e.errors.some((err: any) => err.code === 'form_identifier_exists')) {
          throw new ConflictException('E-mail já cadastrado.');
      }
      this.logger.error(`Erro ao registrar usuário: ${e.message}`);
      throw e;
    }
  }

  async login(email: string, pass: string) {
    try {
      this.logger.log(`Iniciando login para: ${email}`);
      const CLERK_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
      
      // Clerk Frontend API (FAPI) para login (atuando como proxy)
      const response = await axios.post(
        `https://clerk.${process.env.CLERK_DOMAIN || 'fisiolink.app'}/v1/client/sign_ins?_clerk_js_version=latest`,
        {
          identifier: email,
          password: pass,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.CLERK_SECRET_KEY}`,
          },
        }
      );

      const signIn = response.data.response;
      
      if (signIn.status === 'complete') {
        // Pega o token de sessão (JWT) para o frontend
        const session = await this.clerk.sessions.getSession(signIn.created_session_id);
        const token = await this.clerk.sessions.getToken(session.id); // Gera um JWT para o frontend
        
        // Garante que o usuário esteja sincronizado ao logar
        await this.syncService.syncUser(signIn.user_id);

        return {
          status: 'complete',
          userId: signIn.user_id,
          token,
        };
      }

      return { status: signIn.status };
    } catch (error) {
      this.logger.error(`Erro no login proxy: ${error.message}`);
      throw new UnauthorizedException('Dados de login inválidos ou erro no servidor de autenticação.');
    }
  }
}
