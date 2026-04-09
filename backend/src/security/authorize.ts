import type { FastifyReply, FastifyRequest } from 'fastify';
import { hasPermission, type Permission, type RoleCode } from './permissions.js';

export type AuthUser = {
  id: string;
  role: RoleCode;
  teamIds: string[];
};

export function requirePermission(permission: Permission) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const user = request.user as AuthUser | undefined;
    if (!user) {
      return reply.code(401).send({ message: 'Não autenticado' });
    }

    if (!hasPermission(user.role, permission)) {
      return reply.code(403).send({ message: 'Acesso negado' });
    }
  };
}

export function canReadFinancial(role: RoleCode): boolean {
  return hasPermission(role, 'finance.read.any') || hasPermission(role, 'finance.read.team');
}
