import { Router } from 'express';
import { bookingsController } from './bookings.controller';
import { validate } from '@/middleware/validate.middleware';
import { requireAuth } from '@/middleware/auth.middleware';
import { asyncHandler } from '@/utils/asyncHandler';
import { bookingIdSchema, createBookingSchema } from './bookings.schema';

const router = Router();

router.post('/', requireAuth, validate(createBookingSchema), asyncHandler(bookingsController.create));
router.get('/my', requireAuth, asyncHandler(bookingsController.listMy));
router.patch(
  '/:id/cancel',
  requireAuth,
  validate(bookingIdSchema),
  asyncHandler(bookingsController.cancel)
);

export default router;
