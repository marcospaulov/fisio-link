import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from '../auth.service';
import { Request } from 'express';

interface ClerkPayload {
  sub: string;
  email_address?: string;
  [key: string]: any;
}

interface AuthenticatedRequest extends Request {
  user: {
    clerkId: string;
    id: string;
    email: string | null;
    role: string;
  };
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException('Token não fornecido');
    }

    try {
      // Valida o token semanticamente (verificando a assinatura)
      const payload = (await this.authService.validateToken(
        token,
      )) as ClerkPayload;

      if (!payload?.sub) {
        throw new UnauthorizedException('Payload inválido');
      }

      const dbUser = await this.authService.getLoggedUser(payload.sub);

      if (!dbUser) {
        throw new UnauthorizedException(
          'Usuário não sincronizado ou inexistente',
        );
      }

      // Adiciona o usuário do banco ao request para uso em controllers subsequentes
      // O ID e Role agora são garantidos pelo BD
      request.user = {
        clerkId: payload.sub, // Para compatibilidade
        id: dbUser.id,
        email: dbUser.email,
        role: dbUser.role,
      };

      return true;
    } catch {
      throw new UnauthorizedException('Token inválido ou não autorizado');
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
