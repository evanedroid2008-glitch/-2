# FitTime Backend

Back-end частина мобільного застосунку **FitTime** для бронювання тренувань у залі та трекінгу персональних результатів.

## Технологічний стек

- **Node.js + Express + TypeScript**
- **PostgreSQL + Prisma ORM**
- **JWT** (access + refresh токени) **+ Google Sign-In**
- **Zod** для валідації вхідних даних
- **Helmet, CORS, express-rate-limit** для базового захисту API

## Структура проєкту

```
src/
  config/          конфігурація змінних середовища
  lib/             єдиний екземпляр Prisma Client
  middleware/       автентифікація, валідація, обробка помилок
  utils/           ApiError, asyncHandler, робота з JWT
  modules/
    auth/          реєстрація, логін, Google Sign-In, refresh, logout
    users/         перегляд і редагування профілю
    sessions/      розклад тренувальних сесій (створення - тренер/адмін)
    bookings/      бронювання й скасування місця на сесію
    workouts/      персональні результати тренувань клієнта
  routes/          збірний роутер /api
  app.ts           налаштування Express-застосунку
  index.ts         точка входу, запуск сервера
prisma/
  schema.prisma    схема бази даних
  seed.ts          наповнення тестовими даними
```

## Модель даних

- **User** - клієнт / тренер / адміністратор (`role: CLIENT | TRAINER | ADMIN`)
- **GymSession** - тренувальна сесія (заняття) з розкладом і місткістю
- **Booking** - бронювання клієнтом конкретної сесії (`CONFIRMED | CANCELLED | COMPLETED | NO_SHOW`)
- **WorkoutResult** - персональний результат тренування (вправа, дата, підходи/повтори, вага, тривалість)

## Запуск проєкту

1. Встановити залежності:
   ```bash
   npm install
   ```
2. Скопіювати `.env.example` у `.env` і заповнити значення (передусім `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `GOOGLE_CLIENT_ID`).
3. Згенерувати Prisma Client і застосувати міграції:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```
4. (Опціонально) наповнити базу тестовими даними:
   ```bash
   npm run prisma:seed
   ```
5. Запустити сервер у режимі розробки:
   ```bash
   npm run dev
   ```

Сервер стартує на порту, вказаному в `PORT` (за замовчуванням 4000). Перевірка стану: `GET /api/health`.

> Примітка: команду `npx prisma generate` потрібно виконати з доступом до інтернету - вона завантажує бінарний рушій Prisma Client і генерує TypeScript-типи (`Role`, `BookingStatus`, `AuthProvider` тощо) на основі `schema.prisma`. Без цього кроку TypeScript-компілятор не бачитиме типів моделей.

## Огляд API

| Метод | Маршрут | Опис | Доступ |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Реєстрація за email/паролем | Публічний |
| POST | `/api/auth/login` | Логін за email/паролем | Публічний |
| POST | `/api/auth/google` | Логін через Google Sign-In (id-токен) | Публічний |
| POST | `/api/auth/refresh` | Оновлення access-токена | Публічний |
| POST | `/api/auth/logout` | Вихід (відкликання refresh-токена) | Авторизований |
| GET | `/api/auth/me` | Дані поточного користувача | Авторизований |
| GET | `/api/users/:id` | Профіль користувача | Авторизований |
| PATCH | `/api/users/:id` | Редагування власного профілю | Авторизований (власник) |
| GET | `/api/sessions` | Список тренувальних сесій (фільтри `from`, `to`, `discipline`) | Авторизований |
| GET | `/api/sessions/:id` | Деталі сесії | Авторизований |
| POST | `/api/sessions` | Створення сесії | TRAINER / ADMIN |
| PATCH | `/api/sessions/:id` | Редагування сесії | TRAINER / ADMIN |
| DELETE | `/api/sessions/:id` | Видалення сесії | TRAINER / ADMIN |
| POST | `/api/bookings` | Забронювати сесію | Авторизований |
| GET | `/api/bookings/my` | Мої бронювання | Авторизований |
| PATCH | `/api/bookings/:id/cancel` | Скасувати бронювання | Авторизований (власник) |
| POST | `/api/workouts` | Додати результат тренування | Авторизований |
| GET | `/api/workouts/my` | Мої результати (фільтри `from`, `to`, `exerciseType`) | Авторизований |
| GET | `/api/workouts/:id` | Деталі результату | Авторизований (власник) |
| PATCH | `/api/workouts/:id` | Редагувати результат | Авторизований (власник) |
| DELETE | `/api/workouts/:id` | Видалити результат | Авторизований (власник) |

## Ключові технічні рішення

- **Модульна структура** - кожен домен (`auth`, `users`, `sessions`, `bookings`, `workouts`) має власні `routes / controller / service / schema`, що спрощує підтримку й подальший розвиток.
- **Валідація на вході** - усі маршрути з тілом запиту чи параметрами проходять через Zod-схеми у `validate.middleware.ts`, тому невалідні дані не потрапляють у бізнес-логіку.
- **Захист від перебронювання** - `bookings.service.ts` перевіряє кількість вільних місць і створює бронювання в межах Prisma-транзакції, що виключає перевищення місткості сесії при одночасних запитах.
- **Централізована обробка помилок** - `ApiError` і `error.middleware.ts` повертають єдиний формат відповіді для всіх помилок, включно з типовими помилками Prisma (унікальність, відсутній запис).
- **Розмежування доступу за ролями** - `requireRole('TRAINER', 'ADMIN')` обмежує керування розкладом, а власник ресурсу (бронювання, результат тренування, профіль) перевіряється в сервісному шарі.
