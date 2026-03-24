import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY, UserRole } from './decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true; // Se não houver roles exigidas, permite o acesso.
    }

    const { user } = context.switchToHttp().getRequest();
    
    // De acordo com SyncService, extraímos a role do publicMetadata.role
    const userRoleRaw = user?.publicMetadata?.role;
    const userRole = (userRoleRaw as string)?.toLowerCase();

    if (!userRole || !requiredRoles.includes(userRole as UserRole)) {
      throw new ForbiddenException(`Acesso negado. Requer role: ${requiredRoles.join(', ')}`);
    }

    return true;
  }
}
