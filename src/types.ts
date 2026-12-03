export type ReservationStatus = 'pending' | 'confirmed' | 'rejected';

export type PageKey =
  | 'calendar'
  | 'dashboard'
  | 'admin-dashboard'
  | 'locations'
  | 'requests'
  | 'users';

export interface User {
  id: string;
  name: string;
  username: string;
  color: string;
  role: 'admin' | 'user';
  active: boolean;
  createdAt: string | null;
  reservationCount: number;
}

/** داده‌ی مورد نیاز برای فرم رزرو؛ رمز عبور هرگز از سرور نمی‌آید. */
export interface NewUser {
  name: string;
  username: string;
  password: string;
  color: string;
  role: 'admin' | 'user';
  active: boolean;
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
  /** تاریخ و ساعت واقعی رزرو از بک‌اند، به قالب Y-m-d H:i:s */
  date: string;
  day: number;
  timeSlot: string;
  weekOffset: number;
  status: ReservationStatus;
  note: string;
  createdAt: string | null;
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

/** شروع بازه‌های رزرو؛ باید با ساعات مجاز در بک‌اند یکی باشد. */
export const SLOT_START_HOURS = [8, 10, 13, 15, 17, 19];

export const TIME_SLOTS = SLOT_START_HOURS.map(
  (h) => `${String(h).padStart(2, '0')}:00 - ${String(h + 2).padStart(2, '0')}:00`,
);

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
