import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, Logger } from '@nestjs/common';
import { verifyToken } from '@clerk/backend';
import { SyncService } from '../sync/sync.service';

@Injectable()
export class AuthGuard implements CanActivate {
  private readonly logger = new Logger(AuthGuard.name);

  constructor(
    private syncService: SyncService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException('Token não fornecido');
    }

    try {
      // verifyToken é uma função standalone do @clerk/backend que valida
      // corretamente o JWT retornado por getToken() do @clerk/nextjs no frontend.
      // (authenticateRequest é apenas para fluxos baseados em cookies de sessão)
      const payload = await verifyToken(token, {
        secretKey: process.env.CLERK_SECRET_KEY,
        jwtKey: process.env.CLERK_JWT_KEY,
        authorizedParties: process.env.AUTHORIZED_PARTY
          ? [process.env.AUTHORIZED_PARTY]
          : undefined,
      });

      const userId = payload.sub;

      if (!userId) {
        throw new UnauthorizedException('Token sem userId válido');
      }

      // Sincroniza o usuário no banco a cada requisição autenticada.
      // Isso garante que após sign-up/sign-in via Clerk o usuário exista no banco.
      const syncedUser = await this.syncService.syncUser(userId);

      // Injeta o payload do JWT no request para uso nos controllers
      request.user = {
        ...payload,
        userId,
        appUserId: syncedUser.usuarioId,
        role: syncedUser.role.toLowerCase(),
      };
      return true;
    } catch (error) {
      this.logger.error(`Falha na autenticação: ${error.message}`);
      throw new UnauthorizedException(error.message || 'Falha na autenticação');
    }
  }

  private extractTokenFromHeader(request: any): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
