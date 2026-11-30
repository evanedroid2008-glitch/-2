import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { env } from '@/config/env';
import routes from '@/routes';
import { errorHandler, notFoundHandler } from '@/middleware/error.middleware';

const app = express();

// Безпекові HTTP-заголовки
app.use(helmet());

// Дозволяємо запити лише з клієнтського застосунку (мобільний додаток / веб)
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
);

// Обмеження кількості запитів для захисту від зловживань і брутфорсу
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (env.nodeEnv === 'development') {
  app.use(morgan('dev'));
}

app.use('/api', routes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
