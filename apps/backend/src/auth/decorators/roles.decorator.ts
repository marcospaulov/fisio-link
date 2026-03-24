import { SetMetadata } from '@nestjs/common';

export type UserRole = 'fisioterapeuta' | 'paciente';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
