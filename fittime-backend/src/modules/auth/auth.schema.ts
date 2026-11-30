import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    email: z.string().email('Некоректний формат електронної пошти'),
    password: z
      .string()
      .min(8, 'Пароль має містити щонайменше 8 символів')
      .regex(/[A-Z]/, 'Пароль має містити хоча б одну велику літеру')
      .regex(/[0-9]/, 'Пароль має містити хоча б одну цифру'),
    fullName: z.string().min(2, "Ім'я має містити щонайменше 2 символи"),
    phone: z.string().optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Некоректний формат електронної пошти'),
    password: z.string().min(1, "Пароль є обов'язковим"),
  }),
});

export const googleAuthSchema = z.object({
  body: z.object({
    idToken: z.string().min(1, "Google id_token є обов'язковим"),
  }),
});

export const refreshSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1, "Refresh-токен є обов'язковим"),
  }),
});

export type RegisterInput = z.infer<typeof registerSchema>['body'];
export type LoginInput = z.infer<typeof loginSchema>['body'];
