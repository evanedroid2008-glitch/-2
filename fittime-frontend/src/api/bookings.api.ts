import { apiClient } from './client';
import { ApiEnvelope, Booking } from '@/types';

export const bookingsApi = {
  async create(sessionId: string) {
    const { data } = await apiClient.post<ApiEnvelope<Booking>>('/bookings', { sessionId });
    return data.data as Booking;
  },

  async listMy() {
    const { data } = await apiClient.get<ApiEnvelope<Booking[]>>('/bookings/my');
    return data.data as Booking[];
  },

  async cancel(id: string) {
    const { data } = await apiClient.patch<ApiEnvelope<Booking>>(`/bookings/${id}/cancel`);
    return data.data as Booking;
  },
};
