# FitTime Frontend

Мобільний застосунок **FitTime** (React Native + TypeScript, Expo) для бронювання тренувань у залі та трекінгу персональних результатів. Взаємодіє з Back-end API, описаним у проєкті `fittime-backend`.

## Технологічний стек

- **React Native + TypeScript** (Expo SDK 51 - керований workflow, без потреби в Xcode/Android Studio для розробки)
- **React Navigation** (bottom-tabs + native-stack)
- **Axios** для HTTP-запитів до Back-end, з інтерцептором автоматичного оновлення JWT access-токена через refresh-токен
- **AsyncStorage** для збереження токенів на пристрої
- **Google Sign-In** (`@react-native-google-signin/google-signin`)

## Структура проєкту

```
src/
  api/            axios-клієнт + функції звернення до кожного модуля Back-end
  types/          типи, узгоджені з Prisma-моделями Back-end
  context/        AuthContext - стан користувача, логін/реєстрація/логаут
  navigation/     AuthStack (логін/реєстрація), AppTabs (основні екрани), RootNavigator
  screens/
    auth/         LoginScreen, RegisterScreen
    sessions/     SessionsListScreen (розклад), SessionDetailScreen (бронювання)
    bookings/     MyBookingsScreen (мої бронювання, скасування)
    workouts/     WorkoutsListScreen, AddWorkoutScreen (результати тренувань)
    profile/      ProfileScreen
  components/     Button, InputField, LoadingView, ErrorView, EmptyState, SessionCard, WorkoutCard
  constants/      theme.ts - кольори, відступи, типографіка
  hooks/          useGoogleSignIn.ts
```

## Компонентний підхід

Інтерфейс розбитий на незалежні багаторазові компоненти (`Button`, `InputField`, картки `SessionCard` / `WorkoutCard`, стани `LoadingView` / `ErrorView` / `EmptyState`), які використовуються на кількох екранах. Це відповідає компонентному підходу з макетів: кожен екран лише комбінує готові блоки, а не дублює розмітку.

## Обробка станів запитів до API

Кожен екран, що звертається до Back-end, явно моделює три стани через union-тип `ScreenState`:

- **loading** - показується `LoadingView` зі спінером;
- **error** - показується `ErrorView` з повідомленням від сервера й кнопкою "Спробувати ще раз";
- **ready** (порожньо / з даними) - якщо масив даних порожній, показується `EmptyState` замість порожнього списку.

Помилки з Back-end (валідація, 401, 404, 409 тощо) перетворюються на зрозумілий текст функцією `getErrorMessage` у `src/api/client.ts`.

## Адаптивність

Верстка побудована на Flexbox (`flex`, `flexGrow`, відсоткова ширина `100%`) без фіксованих пікселних розмірів контейнерів, тому екрани коректно відображаються як на вузьких телефонах, так і на планшетах. `SafeAreaView` враховує вирізи екрана (notch, статус-бар).

## Запуск проєкту

1. Встановити залежності:
   ```bash
   npm install
   ```
2. Переконатися, що Back-end запущено (`fittime-backend`, за замовчуванням на `http://localhost:4000`).
3. Вказати адресу API в `app.json` -> `expo.extra.apiUrl` (для фізичного пристрою - IP-адреса компʼютера в локальній мережі, а не `localhost`).
4. Запустити Expo:
   ```bash
   npm run start
   ```
   Далі відкрити застосунок у Expo Go (сканування QR-коду) або запустити емулятор:
   ```bash
   npm run android
   npm run ios
   ```

### Налаштування Google Sign-In

1. Створити OAuth-клієнти в Google Cloud Console (Web, Android, iOS) для проєкту.
2. Вставити Web Client ID у `src/hooks/useGoogleSignIn.ts` (`webClientId`).
3. Для Android додатково потрібен SHA-1 сертифікат збірки; для iOS - `iosClientId` і `URL Scheme` у нативному конфігу (`app.json` -> `ios.config.googleSignIn`).
4. Оскільки Google Sign-In використовує нативний модуль, для тестування знадобиться Expo Dev Client або Expo Prebuild (`npx expo prebuild`) замість звичайного Expo Go.

## Відповідність API Back-end

| Екран | Метод Back-end |
| --- | --- |
| LoginScreen | `POST /api/auth/login`, `POST /api/auth/google` |
| RegisterScreen | `POST /api/auth/register` |
| SessionsListScreen | `GET /api/sessions` |
| SessionDetailScreen | `GET /api/sessions/:id`, `POST /api/bookings` |
| MyBookingsScreen | `GET /api/bookings/my`, `PATCH /api/bookings/:id/cancel` |
| WorkoutsListScreen | `GET /api/workouts/my`, `DELETE /api/workouts/:id` |
| AddWorkoutScreen | `POST /api/workouts` |
| ProfileScreen | `POST /api/auth/logout` |
