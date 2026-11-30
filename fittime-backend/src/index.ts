import app from '@/app';
import { env } from '@/config/env';
import { prisma } from '@/lib/prisma';

async function bootstrap() {
  try {
    await prisma.$connect();
    console.log('Підключення до бази даних PostgreSQL встановлено');

    app.listen(env.port, () => {
      console.log(`FitTime API запущено на порту ${env.port} (${env.nodeEnv})`);
    });
  } catch (error) {
    console.error('Не вдалося запустити сервер:', error);
    process.exit(1);
  }
}

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

bootstrap();
