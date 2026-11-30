import { z } from 'zod';

export const listSessionsSchema = z.object({
  query: z.object({
    from: z.string().datetime().optional(),
    to: z.string().datetime().optional(),
    discipline: z.string().optional(),
  }),
});

export const getSessionSchema = z.object({
  params: z.object({
    id: z.string().uuid('Некоректний ідентифікатор сесії'),
  }),
});

export const createSessionSchema = z.object({
  body: z
    .object({
      title: z.string().min(2, 'Назва сесії є обовʼязковою'),
      description: z.string().optional(),
      discipline: z.string().min(2, 'Дисципліна є обовʼязковою'),
      trainerId: z.string().uuid().optional(),
      location: z.string().optional(),
      startTime: z.string().datetime('Некоректний формат дати початку'),
      endTime: z.string().datetime('Некоректний формат дати завершення'),
      capacity: z.number().int().positive().default(10),
    })
    .refine((data) => new Date(data.endTime) > new Date(data.startTime), {
      message: 'Час завершення має бути пізніше часу початку',
      path: ['endTime'],
    }),
});

export const updateSessionSchema = z.object({
  params: z.object({
    id: z.string().uuid('Некоректний ідентифікатор сесії'),
  }),
  body: z.object({
    title: z.string().min(2).optional(),
    description: z.string().optional(),
    discipline: z.string().min(2).optional(),
    trainerId: z.string().uuid().optional(),
    location: z.string().optional(),
    startTime: z.string().datetime().optional(),
    endTime: z.string().datetime().optional(),
    capacity: z.number().int().positive().optional(),
  }),
});
