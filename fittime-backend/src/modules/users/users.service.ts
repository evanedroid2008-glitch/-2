import { prisma } from '@/lib/prisma';
import { ApiError } from '@/utils/ApiError';

export const usersService = {
  async getById(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
      },
    });
    if (!user) throw ApiError.notFound('Користувача не знайдено');
    return user;
  },

  async update(
    id: string,
    requesterId: string,
    data: { fullName?: string; phone?: string; avatarUrl?: string }
  ) {
    if (id !== requesterId) {
      throw ApiError.forbidden('Ви можете редагувати лише власний профіль');
    }

    const user = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        avatarUrl: true,
      },
    });

    return user;
  },
};
