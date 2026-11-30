import { Router } from 'express';
import { usersController } from './users.controller';
import { validate } from '@/middleware/validate.middleware';
import { requireAuth } from '@/middleware/auth.middleware';
import { asyncHandler } from '@/utils/asyncHandler';
import { getUserSchema, updateUserSchema } from './users.schema';

const router = Router();

router.get('/:id', requireAuth, validate(getUserSchema), asyncHandler(usersController.getById));
router.patch('/:id', requireAuth, validate(updateUserSchema), asyncHandler(usersController.update));

export default router;
