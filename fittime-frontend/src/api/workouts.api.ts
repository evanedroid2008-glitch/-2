import { apiClient } from './client';
import { ApiEnvelope, WorkoutResult } from '@/types';

export interface CreateWorkoutInput {
  exerciseType: string;
  performedAt: string;
  sets?: number;
  reps?: number;
  weightKg?: number;
  durationMin?: number;
  notes?: string;
}

export const workoutsApi = {
  async create(input: CreateWorkoutInput) {
    const { data } = await apiClient.post<ApiEnvelope<WorkoutResult>>('/workouts', input);
    return data.data as WorkoutResult;
  },

  async listMy() {
    const { data } = await apiClient.get<ApiEnvelope<WorkoutResult[]>>('/workouts/my');
    return data.data as WorkoutResult[];
  },

  async remove(id: string) {
    await apiClient.delete(`/workouts/${id}`);
  },
};
