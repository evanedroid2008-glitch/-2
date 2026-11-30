import { z } from 'zod';

export const createWorkoutSchema = z.object({
  body: z.object({
    exerciseType: z.string().min(2, 'Тип вправи є обовʼязковим'),
    performedAt: z.string().datetime('Некоректний формат дати'),
    sets: z.number().int().positive().optional(),
    reps: z.number().int().positive().optional(),
    weightKg: z.number().positive().optional(),
    durationMin: z.number().int().positive().optional(),
    notes: z.string().max(1000).optional(),
  }),
});

export const updateWorkoutSchema = z.object({
  params: z.object({
    id: z.string().uuid('Некоректний ідентифікатор результату'),
  }),
  body: z.object({
    exerciseType: z.string().min(2).optional(),
    performedAt: z.string().datetime().optional(),
    sets: z.number().int().positive().optional(),
    reps: z.number().int().positive().optional(),
    weightKg: z.number().positive().optional(),
    durationMin: z.number().int().positive().optional(),
    notes: z.string().max(1000).optional(),
  }),
});

export const workoutIdSchema = z.object({
  params: z.object({
    id: z.string().uuid('Некоректний ідентифікатор результату'),
  }),
});

export const listWorkoutsSchema = z.object({
  query: z.object({
    from: z.string().datetime().optional(),
    to: z.string().datetime().optional(),
    exerciseType: z.string().optional(),
  }),
});
