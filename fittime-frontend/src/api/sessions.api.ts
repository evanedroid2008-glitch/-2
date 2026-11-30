import { apiClient } from './client';
import { ApiEnvelope, GymSession } from '@/types';

export const sessionsApi = {
  async list(filters?: { discipline?: string }) {
    const { data } = await apiClient.get<ApiEnvelope<GymSession[]>>('/sessions', {
      params: filters,
    });
    return data.data as GymSession[];
  },

  async getById(id: string) {
    const { data } = await apiClient.get<ApiEnvelope<GymSession>>(`/sessions/${id}`);
    return data.data as GymSession;
  },
};
