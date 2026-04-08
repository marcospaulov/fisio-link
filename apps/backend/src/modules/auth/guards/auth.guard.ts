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

    if (!token || token === 'null' || token === 'undefined') {
      throw new UnauthorizedException('Token não fornecido ou inválido');
    }

    try {
      // Valida o token semanticamente (verificando a assinatura)
      const payload = (await this.authService.validateToken(
        token,
      )) as ClerkPayload;

      if (!payload?.sub) {
        throw new UnauthorizedException('Payload inválido');
      }

      // Tenta buscar o usuário no banco local, mas não bloqueia se não existir ainda.
      // Isso é importante para o primeiro login/cadastro, onde o webhook pode não ter processado.
      const dbUser = await this.authService.getLoggedUser(payload.sub);

      // Adiciona o usuário do banco ao request para uso em controllers subsequentes
      // Se dbUser for null, os dados do banco não estarão disponíveis, apenas o clerkId.
      request.user = {
        clerkId: payload.sub,
        id: dbUser?.id ?? '', // Vazio se não sincronizado
        email: dbUser?.email ?? payload.email_address ?? null,
        role: dbUser?.role ?? 'PACIENTE',
      };

      return true;
    } catch (err) {
      if (err instanceof UnauthorizedException) throw err;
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
