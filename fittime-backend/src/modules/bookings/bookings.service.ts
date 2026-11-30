import { BookingStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { ApiError } from '@/utils/ApiError';

export const bookingsService = {
  // Створення бронювання з атомарною перевіркою вільних місць у транзакції,
  // щоб уникнути перебронювання при одночасних запитах кількох клієнтів.
  async create(userId: string, sessionId: string) {
    return prisma.$transaction(async (tx) => {
      const session = await tx.gymSession.findUnique({
        where: { id: sessionId },
        include: { _count: { select: { bookings: { where: { status: 'CONFIRMED' } } } } },
      });

      if (!session) throw ApiError.notFound('Тренувальну сесію не знайдено');

      if (session.startTime < new Date()) {
        throw ApiError.badRequest('Неможливо забронювати сесію, яка вже відбулась');
      }

      if (session._count.bookings >= session.capacity) {
        throw ApiError.conflict('Вільних місць на цю сесію більше немає');
      }

      const existing = await tx.booking.findUnique({
        where: { userId_sessionId: { userId, sessionId } },
      });

      if (existing && existing.status === BookingStatus.CONFIRMED) {
        throw ApiError.conflict('Ви вже забронювали цю сесію');
      }

      if (existing) {
        return tx.booking.update({
          where: { id: existing.id },
          data: { status: BookingStatus.CONFIRMED },
          include: { session: true },
        });
      }

      return tx.booking.create({
        data: { userId, sessionId, status: BookingStatus.CONFIRMED },
        include: { session: true },
      });
    });
  },

  async listMy(userId: string) {
    return prisma.booking.findMany({
      where: { userId },
      include: { session: true },
      orderBy: { session: { startTime: 'asc' } },
    });
  },

  async cancel(userId: string, bookingId: string) {
    const booking = await prisma.booking.findUnique({ where: { id: bookingId } });

    if (!booking) throw ApiError.notFound('Бронювання не знайдено');
    if (booking.userId !== userId) {
      throw ApiError.forbidden('Ви можете скасувати лише власне бронювання');
    }
    if (booking.status === BookingStatus.CANCELLED) {
      throw ApiError.badRequest('Бронювання вже скасовано');
    }

    return prisma.booking.update({
      where: { id: bookingId },
      data: { status: BookingStatus.CANCELLED },
    });
  },
};
