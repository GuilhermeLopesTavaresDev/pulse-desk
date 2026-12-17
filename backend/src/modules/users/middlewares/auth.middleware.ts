import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../../plugins/error-handler.plugin';
import { usersRepository } from '../repositories/users.repository';
import {
  ALL_SCREENS,
  AuthenticatedUser,
  PermissionAction,
  PermissionMap,
  rowsToPermissionMap,
  ScreenKey,
} from '../types/rbac.types';
import { AuthTokenPayload, verifyAuthToken } from '../utils/jwt.util';

export { ALL_SCREENS };
export type { AuthenticatedUser, PermissionAction, PermissionMap, ScreenKey };

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
      tenantId?: string;
      authUser?: AuthTokenPayload;
    }
  }
}

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const header = req.header('authorization');
  if (!header || !header.startsWith('Bearer ')) {
    next(new AppError('Token de autenticação ausente.', 401, 'UNAUTHORIZED'));
    return;
  }

  const token = header.slice('Bearer '.length).trim();
  let payload: AuthTokenPayload;
  try {
    payload = verifyAuthToken(token);
  } catch {
    next(new AppError('Token de autenticação inválido ou expirado.', 401, 'INVALID_TOKEN'));
    return;
  }

  try {
    const context = await usersRepository.getAuthContext(payload.sub, payload.tenantId);
    if (!context || !context.active || !context.tenant_ativa) {
      next(new AppError('Sessão inválida ou usuário inativo.', 401, 'UNAUTHORIZED'));
      return;
    }

    const permissionRows = context.is_system_admin
      ? []
      : await usersRepository.listPerfilPermissions(context.perfil_id, context.tenant_id);

    req.authUser = payload;
    req.tenantId = context.tenant_id;
    req.user = {
      id: context.id,
      tenantId: context.tenant_id,
      perfilId: context.perfil_id,
      perfilNome: context.perfil_nome,
      isSystemAdmin: context.is_system_admin,
      name: context.name,
      email: context.email,
      cargo: context.cargo,
      active: context.active,
      permissions: rowsToPermissionMap(permissionRows, context.is_system_admin),
    };
    next();
  } catch (error) {
    next(error);
  }
}

export function requirePermission(screen: ScreenKey, action: PermissionAction) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user || !req.tenantId) {
      next(new AppError('Usuário não autenticado.', 401, 'UNAUTHORIZED'));
      return;
    }

    if (req.user.isSystemAdmin || req.user.permissions[screen]?.[action] === true) {
      next();
      return;
    }

    next(
      new AppError(
        `Acesso negado: permissão "${screen}:${action}" necessária.`,
        403,
        'FORBIDDEN',
      ),
    );
  };
}
