import { z } from 'zod';

export const createBookingSchema = z.object({
  body: z.object({
    sessionId: z.string().uuid('Некоректний ідентифікатор сесії'),
  }),
});

export const bookingIdSchema = z.object({
  params: z.object({
    id: z.string().uuid('Некоректний ідентифікатор бронювання'),
  }),
});
