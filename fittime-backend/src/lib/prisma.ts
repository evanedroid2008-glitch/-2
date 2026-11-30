import { PrismaClient } from '@prisma/client';

// Один спільний екземпляр Prisma Client на весь застосунок,
// щоб уникнути вичерпання пулу з'єднань із базою даних.
export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});
