import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Password123!', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@fittime.app' },
    update: {},
    create: {
      email: 'admin@fittime.app',
      passwordHash,
      fullName: 'Адміністратор FitTime',
      role: Role.ADMIN,
    },
  });

  const trainer = await prisma.user.upsert({
    where: { email: 'trainer@fittime.app' },
    update: {},
    create: {
      email: 'trainer@fittime.app',
      passwordHash,
      fullName: 'Олена Тренер',
      role: Role.TRAINER,
    },
  });

  await prisma.user.upsert({
    where: { email: 'client@fittime.app' },
    update: {},
    create: {
      email: 'client@fittime.app',
      passwordHash,
      fullName: 'Іван Клієнт',
      role: Role.CLIENT,
    },
  });

  const now = new Date();
  const start = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const end = new Date(start.getTime() + 60 * 60 * 1000);

  await prisma.gymSession.create({
    data: {
      title: 'Функціональне тренування',
      description: 'Кругове тренування на все тіло середньої інтенсивності',
      discipline: 'Functional',
      trainerId: trainer.id,
      location: 'Зал №1',
      startTime: start,
      endTime: end,
      capacity: 12,
    },
  });

  console.log('Seed завершено. Адміністратор:', admin.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
