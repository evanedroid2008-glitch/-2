import { Router } from 'express';
import { sessionsController } from './sessions.controller';
import { validate } from '@/middleware/validate.middleware';
import { requireAuth, requireRole } from '@/middleware/auth.middleware';
import { asyncHandler } from '@/utils/asyncHandler';
import {
  createSessionSchema,
  getSessionSchema,
  listSessionsSchema,
  updateSessionSchema,
} from './sessions.schema';

const router = Router();

// Перегляд розкладу доступний усім автентифікованим користувачам
router.get('/', requireAuth, validate(listSessionsSchema), asyncHandler(sessionsController.list));
router.get('/:id', requireAuth, validate(getSessionSchema), asyncHandler(sessionsController.getById));

// Створення, редагування та видалення сесій - лише для тренерів і адміністраторів
router.post(
  '/',
  requireAuth,
  requireRole('TRAINER', 'ADMIN'),
  validate(createSessionSchema),
  asyncHandler(sessionsController.create)
);
router.patch(
  '/:id',
  requireAuth,
  requireRole('TRAINER', 'ADMIN'),
  validate(updateSessionSchema),
  asyncHandler(sessionsController.update)
);
router.delete(
  '/:id',
  requireAuth,
  requireRole('TRAINER', 'ADMIN'),
  validate(getSessionSchema),
  asyncHandler(sessionsController.remove)
);

export default router;
