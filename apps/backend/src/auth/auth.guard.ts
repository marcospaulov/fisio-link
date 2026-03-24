import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, Inject } from '@nestjs/common';
import { ClerkClient } from '@clerk/backend';
import { SyncService } from '../sync/sync.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    @Inject('CLERK_CLIENT') private clerk: ClerkClient,
    private syncService: SyncService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException('Token não fornecido');
    }

    try {
      // Verifica o token usando o Clerk.
      // Se CLERK_JWT_KEY não estiver no env, o Clerk fará um request ao JWKS (Network-based).
      const requestState = await this.clerk.authenticateRequest(request, {
        jwtKey: process.env.CLERK_JWT_KEY,
        authorizedParties: process.env.AUTHORIZED_PARTY ? [process.env.AUTHORIZED_PARTY] : undefined,
      });

      if (!requestState.isAuthenticated) {
        throw new UnauthorizedException(requestState.message || 'Token inválido ou expirado');
      }

      const auth = requestState.toAuth();
      const userId = auth.userId;

      // Sincroniza o usuário (Execução pós-auth no backend conforme requisito)
      await this.syncService.syncUser(userId);

      request.user = auth;
      return true;
    } catch (error) {
      throw new UnauthorizedException(error.message || 'Falha na autenticação');
    }
  }

  private extractTokenFromHeader(request: any): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
