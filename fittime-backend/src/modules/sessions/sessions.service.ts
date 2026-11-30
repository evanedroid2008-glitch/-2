import { prisma } from '@/lib/prisma';
import { ApiError } from '@/utils/ApiError';

interface ListFilters {
  from?: string;
  to?: string;
  discipline?: string;
}

interface CreateSessionInput {
  title: string;
  description?: string;
  discipline: string;
  trainerId?: string;
  location?: string;
  startTime: string;
  endTime: string;
  capacity: number;
}

export const sessionsService = {
  async list(filters: ListFilters) {
    const sessions = await prisma.gymSession.findMany({
      where: {
        discipline: filters.discipline ? { equals: filters.discipline } : undefined,
        startTime: {
          gte: filters.from ? new Date(filters.from) : undefined,
          lte: filters.to ? new Date(filters.to) : undefined,
        },
      },
      orderBy: { startTime: 'asc' },
      include: {
        trainer: { select: { id: true, fullName: true } },
        _count: { select: { bookings: { where: { status: 'CONFIRMED' } } } },
      },
    });

    return sessions.map((s) => ({
      ...s,
      bookedCount: s._count.bookings,
      availableSpots: s.capacity - s._count.bookings,
      _count: undefined,
    }));
  },

  async getById(id: string) {
    const session = await prisma.gymSession.findUnique({
      where: { id },
      include: {
        trainer: { select: { id: true, fullName: true } },
        _count: { select: { bookings: { where: { status: 'CONFIRMED' } } } },
      },
    });
    if (!session) throw ApiError.notFound('Тренувальну сесію не знайдено');

    return {
      ...session,
      bookedCount: session._count.bookings,
      availableSpots: session.capacity - session._count.bookings,
      _count: undefined,
    };
  },

  async create(input: CreateSessionInput) {
    return prisma.gymSession.create({
      data: {
        title: input.title,
        description: input.description,
        discipline: input.discipline,
        trainerId: input.trainerId,
        location: input.location,
        startTime: new Date(input.startTime),
        endTime: new Date(input.endTime),
        capacity: input.capacity,
      },
    });
  },

  async update(id: string, data: Partial<CreateSessionInput>) {
    const existing = await prisma.gymSession.findUnique({ where: { id } });
    if (!existing) throw ApiError.notFound('Тренувальну сесію не знайдено');

    return prisma.gymSession.update({
      where: { id },
      data: {
        ...data,
        startTime: data.startTime ? new Date(data.startTime) : undefined,
        endTime: data.endTime ? new Date(data.endTime) : undefined,
      },
    });
  },

  async remove(id: string) {
    const existing = await prisma.gymSession.findUnique({ where: { id } });
    if (!existing) throw ApiError.notFound('Тренувальну сесію не знайдено');

    await prisma.gymSession.delete({ where: { id } });
  },
};
