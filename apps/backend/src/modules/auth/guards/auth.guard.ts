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
  constructor(private authService: AuthService) { }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.extractTokenFromHeader(request);

    if (!token || token === 'null' || token === 'undefined') {
      console.error('AuthGuard: Token não fornecido ou inválido:', token);
      throw new UnauthorizedException('Token não fornecido ou inválido');
    }

    try {
      // Valida o token semanticamente (verificando a assinatura)
      const payload = (await this.authService.validateToken(
        token,
      )) as ClerkPayload;

      if (!payload?.sub) {
        console.error('AuthGuard: Payload sem campo sub:', payload);
        throw new UnauthorizedException('Payload inválido');
      }

      // Tenta buscar o usuário no banco local, mas não bloqueia se não existir ainda.
      const dbUser = await this.authService.getLoggedUser(payload.sub);

      // Adiciona o usuário do banco ao request para uso em controllers subsequentes
      const userPayload = {
        clerkId: payload.sub,
        id: dbUser?.idUsuario ? String(dbUser.idUsuario) : '',
        email: dbUser?.email ?? payload.email_address ?? null,
        role: dbUser?.role ?? 'PACIENTE',
      };

      Object.assign(request, { user: userPayload });

      return true;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erro desconhecido';
      console.error('AuthGuard: Erro na autenticação:', errorMessage);

      // Se já for uma exceção do NestJS, apenas repassa ela
      if (err instanceof UnauthorizedException) {
        throw err;
      }

      // Caso contrário, encapsula com a mensagem original para debug
      throw new UnauthorizedException(`Erro de autorização: ${errorMessage}`);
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
