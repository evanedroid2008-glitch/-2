import { apiClient } from './client';
import { ApiEnvelope, AuthResponse, User } from '@/types';

export const authApi = {
  async register(input: { email: string; password: string; fullName: string; phone?: string }) {
    const { data } = await apiClient.post<ApiEnvelope<AuthResponse>>('/auth/register', input);
    return data.data as AuthResponse;
  },

  async login(input: { email: string; password: string }) {
    const { data } = await apiClient.post<ApiEnvelope<AuthResponse>>('/auth/login', input);
    return data.data as AuthResponse;
  },

  async loginWithGoogle(idToken: string) {
    const { data } = await apiClient.post<ApiEnvelope<AuthResponse>>('/auth/google', { idToken });
    return data.data as AuthResponse;
  },

  async me() {
    const { data } = await apiClient.get<ApiEnvelope<User>>('/auth/me');
    return data.data as User;
  },

  async logout() {
    await apiClient.post('/auth/logout');
  },
};
