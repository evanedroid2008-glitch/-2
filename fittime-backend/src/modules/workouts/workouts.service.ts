import { prisma } from '@/lib/prisma';
import { ApiError } from '@/utils/ApiError';

interface WorkoutInput {
  exerciseType: string;
  performedAt: string;
  sets?: number;
  reps?: number;
  weightKg?: number;
  durationMin?: number;
  notes?: string;
}

interface ListFilters {
  from?: string;
  to?: string;
  exerciseType?: string;
}

export const workoutsService = {
  async create(userId: string, input: WorkoutInput) {
    return prisma.workoutResult.create({
      data: {
        userId,
        exerciseType: input.exerciseType,
        performedAt: new Date(input.performedAt),
        sets: input.sets,
        reps: input.reps,
        weightKg: input.weightKg,
        durationMin: input.durationMin,
        notes: input.notes,
      },
    });
  },

  async listMy(userId: string, filters: ListFilters) {
    return prisma.workoutResult.findMany({
      where: {
        userId,
        exerciseType: filters.exerciseType ? { equals: filters.exerciseType } : undefined,
        performedAt: {
          gte: filters.from ? new Date(filters.from) : undefined,
          lte: filters.to ? new Date(filters.to) : undefined,
        },
      },
      orderBy: { performedAt: 'desc' },
    });
  },

  async getById(userId: string, id: string) {
    const result = await prisma.workoutResult.findUnique({ where: { id } });
    if (!result) throw ApiError.notFound('Результат тренування не знайдено');
    if (result.userId !== userId) {
      throw ApiError.forbidden('Ви можете переглядати лише власні результати');
    }
    return result;
  },

  async update(userId: string, id: string, data: Partial<WorkoutInput>) {
    await this.getById(userId, id);

    return prisma.workoutResult.update({
      where: { id },
      data: {
        ...data,
        performedAt: data.performedAt ? new Date(data.performedAt) : undefined,
      },
    });
  },

  async remove(userId: string, id: string) {
    await this.getById(userId, id);
    await prisma.workoutResult.delete({ where: { id } });
  },
};
