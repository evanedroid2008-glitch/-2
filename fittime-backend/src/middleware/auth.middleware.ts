import { NextFunction, Request, Response } from 'express';
import { Role } from '@prisma/client';
import { ApiError } from '@/utils/ApiError';
import { verifyAccessToken } from '@/utils/jwt';

// Розширюємо тип Request, щоб зберігати дані автентифікованого користувача
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: Role;
      };
    }
  }
}

// Middleware, що перевіряє наявність та валідність JWT access-токена
// у заголовку Authorization: Bearer <token>
export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    throw ApiError.unauthorized('Токен доступу відсутній');
  }

  const token = header.replace('Bearer ', '').trim();

  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    throw ApiError.unauthorized('Токен доступу недійсний або прострочений');
  }
}

// Middleware-фабрика для обмеження доступу за ролями користувача.
// Використання: requireRole('ADMIN', 'TRAINER')
export function requireRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw ApiError.unauthorized();
    }
    if (!roles.includes(req.user.role)) {
      throw ApiError.forbidden('Ця дія доступна лише для ролей: ' + roles.join(', '));
    }
    next();
  };
}
