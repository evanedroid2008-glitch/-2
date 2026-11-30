import { NextFunction, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { ApiError } from '@/utils/ApiError';
import { env } from '@/config/env';

// Middleware для маршрутів, які не знайдено (404)
export function notFoundHandler(req: Request, _res: Response, next: NextFunction) {
  next(ApiError.notFound(`Маршрут ${req.method} ${req.originalUrl} не знайдено`));
}

// Централізований обробник помилок. Має бути підключений останнім у app.ts,
// оскільки Express визначає error-middleware за чотирма аргументами функції.
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      details: err.details,
    });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return res.status(409).json({
        success: false,
        message: 'Запис із такими унікальними даними вже існує',
      });
    }
    if (err.code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'Пов’язаний запис не знайдено',
      });
    }
  }

  console.error(err);

  return res.status(500).json({
    success: false,
    message: 'Внутрішня помилка сервера',
    stack: env.nodeEnv === 'development' && err instanceof Error ? err.stack : undefined,
  });
}
