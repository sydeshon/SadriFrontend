export type ReservationStatus = 'available' | 'pending' | 'confirmed' | 'rejected';

export type PageKey =
  | 'calendar'
  | 'dashboard'
  | 'admin-dashboard'
  | 'locations'
  | 'requests'
  | 'users'
  | 'settings';

export interface User {
  id: string;
  name: string;
  username: string;
  password: string;
  color: string;
  role: 'admin' | 'user';
  active: boolean;
  createdAt: string;
  reservationCount: number;
}

export interface Location {
  id: string;
  name: string;
  capacity: number;
  facilities: string[];
  description: string;
}

export interface Reservation {
  id: string;
  userId: string;
  userName: string;
  userColor: string;
  locationId: string;
  locationName: string;
  day: number;
  timeSlot: string;
  weekOffset: number;
  status: ReservationStatus;
  note: string;
  createdAt: string;
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export const TIME_SLOTS = [
  '08:00 - 10:00',
  '10:00 - 12:00',
  '13:00 - 15:00',
  '15:00 - 17:00',
  '17:00 - 19:00',
  '19:00 - 21:00',
];

export const DAYS_OF_WEEK = [
  'شنبه',
  'یکشنبه',
  'دوشنبه',
  'سه‌شنبه',
  'چهارشنبه',
  'پنجشنبه',
  'جمعه',
];

export const USER_COLORS = [
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#06b6d4',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
  '#14b8a6',
  '#f43f5e',
  '#84cc16',
  '#a855f7',
];
