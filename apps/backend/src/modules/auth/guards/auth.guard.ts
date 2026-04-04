import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../auth.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);
    
    if (!token) {
      throw new UnauthorizedException('Token não fornecido');
    }

    try {
      // Valida o token e já dispara a sincronização no AuthService
      const payload = await this.authService.validateToken(token);
      
      // Adiciona o payload do Clerk ao request para uso em controllers subsequentes
      // O campo payload.sub contém o ID do usuário no Clerk
      request['user'] = {
        clerkId: payload.sub,
        // É possível incluir mais dados extraídos do payload se disponível
        email: (payload as any).email_address || null, 
      };
      
      return true;
    } catch (err) {
      throw new UnauthorizedException('Token inválido ou expirado');
    }
  }

  private extractTokenFromHeader(request: any): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
