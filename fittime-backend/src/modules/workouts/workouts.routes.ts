import { Router } from 'express';
import { workoutsController } from './workouts.controller';
import { validate } from '@/middleware/validate.middleware';
import { requireAuth } from '@/middleware/auth.middleware';
import { asyncHandler } from '@/utils/asyncHandler';
import {
  createWorkoutSchema,
  listWorkoutsSchema,
  updateWorkoutSchema,
  workoutIdSchema,
} from './workouts.schema';

const router = Router();

router.post('/', requireAuth, validate(createWorkoutSchema), asyncHandler(workoutsController.create));
router.get('/my', requireAuth, validate(listWorkoutsSchema), asyncHandler(workoutsController.listMy));
router.get('/:id', requireAuth, validate(workoutIdSchema), asyncHandler(workoutsController.getById));
router.patch(
  '/:id',
  requireAuth,
  validate(updateWorkoutSchema),
  asyncHandler(workoutsController.update)
);
router.delete('/:id', requireAuth, validate(workoutIdSchema), asyncHandler(workoutsController.remove));

export default router;
