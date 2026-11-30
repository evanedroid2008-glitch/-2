import { z } from 'zod';

export const getUserSchema = z.object({
  params: z.object({
    id: z.string().uuid('Некоректний ідентифікатор користувача'),
  }),
});

export const updateUserSchema = z.object({
  params: z.object({
    id: z.string().uuid('Некоректний ідентифікатор користувача'),
  }),
  body: z.object({
    fullName: z.string().min(2).optional(),
    phone: z.string().optional(),
    avatarUrl: z.string().url().optional(),
  }),
});
