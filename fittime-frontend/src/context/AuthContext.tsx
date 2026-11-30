import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '@/api/auth.api';
import { tokenStorage } from '@/api/client';
import { User } from '@/types';

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (input: { email: string; password: string; fullName: string; phone?: string }) => Promise<void>;
  loginWithGoogleToken: (idToken: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // При старті застосунку перевіряємо, чи є збережений токен,
  // і намагаємось відновити сесію користувача.
  useEffect(() => {
    (async () => {
      try {
        const accessToken = await tokenStorage.getAccessToken();
        if (accessToken) {
          const me = await authApi.me();
          setUser(me);
        }
      } catch {
        await tokenStorage.clear();
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const login = async (email: string, password: string) => {
    const result = await authApi.login({ email, password });
    await tokenStorage.setTokens(result.accessToken, result.refreshToken);
    setUser(result.user);
  };

  const register = async (input: { email: string; password: string; fullName: string; phone?: string }) => {
    const result = await authApi.register(input);
    await tokenStorage.setTokens(result.accessToken, result.refreshToken);
    setUser(result.user);
  };

  const loginWithGoogleToken = async (idToken: string) => {
    const result = await authApi.loginWithGoogle(idToken);
    await tokenStorage.setTokens(result.accessToken, result.refreshToken);
    setUser(result.user);
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ігноруємо помилку мережі при логауті - все одно очищаємо локальні токени
    }
    await tokenStorage.clear();
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      login,
      register,
      loginWithGoogleToken,
      logout,
    }),
    [user, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth має використовуватись усередині AuthProvider');
  return ctx;
}
