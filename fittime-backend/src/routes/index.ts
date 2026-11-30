import { Router } from 'express';
import authRoutes from '@/modules/auth/auth.routes';
import usersRoutes from '@/modules/users/users.routes';
import sessionsRoutes from '@/modules/sessions/sessions.routes';
import bookingsRoutes from '@/modules/bookings/bookings.routes';
import workoutsRoutes from '@/modules/workouts/workouts.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({ success: true, message: 'FitTime API працює' });
});

router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/sessions', sessionsRoutes);
router.use('/bookings', bookingsRoutes);
router.use('/workouts', workoutsRoutes);

export default router;
