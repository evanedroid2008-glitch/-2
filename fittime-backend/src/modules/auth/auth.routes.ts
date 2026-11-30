import { Router } from 'express';
import { authController } from './auth.controller';
import { validate } from '@/middleware/validate.middleware';
import { requireAuth } from '@/middleware/auth.middleware';
import { asyncHandler } from '@/utils/asyncHandler';
import {
  googleAuthSchema,
  loginSchema,
  refreshSchema,
  registerSchema,
} from './auth.schema';

const router = Router();

router.post('/register', validate(registerSchema), asyncHandler(authController.register));
router.post('/login', validate(loginSchema), asyncHandler(authController.login));
router.post('/google', validate(googleAuthSchema), asyncHandler(authController.google));
router.post('/refresh', validate(refreshSchema), asyncHandler(authController.refresh));
router.post('/logout', requireAuth, asyncHandler(authController.logout));
router.get('/me', requireAuth, asyncHandler(authController.me));

export default router;
