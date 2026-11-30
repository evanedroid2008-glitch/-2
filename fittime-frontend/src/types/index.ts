export type Role = 'CLIENT' | 'TRAINER' | 'ADMIN';
export type BookingStatus = 'CONFIRMED' | 'CANCELLED' | 'COMPLETED' | 'NO_SHOW';

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone?: string | null;
  role: Role;
  avatarUrl?: string | null;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface GymSession {
  id: string;
  title: string;
  description?: string | null;
  discipline: string;
  location?: string | null;
  startTime: string;
  endTime: string;
  capacity: number;
  bookedCount: number;
  availableSpots: number;
  trainer?: { id: string; fullName: string } | null;
}

export interface Booking {
  id: string;
  userId: string;
  sessionId: string;
  status: BookingStatus;
  createdAt: string;
  session: GymSession;
}

export interface WorkoutResult {
  id: string;
  userId: string;
  exerciseType: string;
  performedAt: string;
  sets?: number | null;
  reps?: number | null;
  weightKg?: number | null;
  durationMin?: number | null;
  notes?: string | null;
}

// Уніфікований конверт відповіді Back-end API
export interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  message?: string;
  details?: unknown;
}
