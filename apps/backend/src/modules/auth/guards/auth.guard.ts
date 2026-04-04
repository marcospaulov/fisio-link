import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from '../auth.service';
import { Request } from 'express';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException('Token não fornecido');
    }

    try {
      // Valida o token e já dispara a sincronização no AuthService
      const payload = await this.authService.validateToken(token);

      if (!payload || !payload.sub) {
        throw new UnauthorizedException('Payload inválido');
      }

      // Adiciona o payload do Clerk ao request para uso em controllers subsequentes
      // O campo payload.sub contém o ID do usuário no Clerk
      (request as any)['user'] = {
        clerkId: payload.sub,
        email: payload.email_address || null,
      };

      return true;
    } catch {
      // Registrar log interno pode ser útil, mas não queremos repassar erro detalhado
      throw new UnauthorizedException('Token inválido ou expirado');
    }
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const authorization = request.headers.authorization;
    if (!authorization) {
      return undefined;
    }
    const [type, token] = authorization.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
