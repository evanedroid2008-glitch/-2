import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

// URL API береться з конфігурації Expo (app.json -> extra.apiUrl),
// щоб не хардкодити адресу сервера в коді.
const API_URL =
  (Constants.expoConfig?.extra?.apiUrl as string | undefined) ?? 'http://localhost:4000/api';

const ACCESS_TOKEN_KEY = 'fittime_access_token';
const REFRESH_TOKEN_KEY = 'fittime_refresh_token';

export const tokenStorage = {
  async getAccessToken() {
    return AsyncStorage.getItem(ACCESS_TOKEN_KEY);
  },
  async getRefreshToken() {
    return AsyncStorage.getItem(REFRESH_TOKEN_KEY);
  },
  async setTokens(accessToken: string, refreshToken: string) {
    await AsyncStorage.multiSet([
      [ACCESS_TOKEN_KEY, accessToken],
      [REFRESH_TOKEN_KEY, refreshToken],
    ]);
  },
  async clear() {
    await AsyncStorage.multiRemove([ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY]);
  },
};

export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 15000,
});

// Підставляємо access-токен у кожен запит, якщо він є
apiClient.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const token = await tokenStorage.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let pendingQueue: Array<() => void> = [];

// При отриманні 401 намагаємось один раз оновити access-токен через refresh-токен
// і повторити початковий запит, щоб не розлогінювати користувача передчасно.
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;

    if (error.response?.status !== 401 || !originalRequest || originalRequest._retry) {
      return Promise.reject(error);
    }

    if (originalRequest.url?.includes('/auth/refresh') || originalRequest.url?.includes('/auth/login')) {
      await tokenStorage.clear();
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    if (isRefreshing) {
      return new Promise((resolve) => {
        pendingQueue.push(() => resolve(apiClient(originalRequest)));
      });
    }

    isRefreshing = true;
    try {
      const refreshToken = await tokenStorage.getRefreshToken();
      if (!refreshToken) throw error;

      const { data } = await apiClient.post('/auth/refresh', { refreshToken });
      await tokenStorage.setTokens(data.data.accessToken, data.data.refreshToken);

      pendingQueue.forEach((resolve) => resolve());
      pendingQueue = [];

      return apiClient(originalRequest);
    } catch (refreshError) {
      await tokenStorage.clear();
      pendingQueue = [];
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

// Витягує зрозуміле повідомлення про помилку з відповіді Back-end
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const message = (error.response?.data as { message?: string } | undefined)?.message;
    if (message) return message;
    if (error.message === 'Network Error') return "Немає з'єднання з сервером";
  }
  return 'Сталася невідома помилка. Спробуйте ще раз.';
}
