import type { Location, NewUser, Reservation, User } from '@/types';
import { SLOT_START_HOURS, TIME_SLOTS } from '@/types';

/** مسیر پایه‌ی API. در حالت توسعه توسط vite proxy به بک‌اند PHP وصل می‌شود. */
const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined) ?? '/api';

const DAY_MS = 86_400_000;

/** خطای API با کد خطای بک‌اند (مثل slot_taken / duplicate_username). */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export function apiErrorCode(error: unknown): string {
  return error instanceof ApiError ? error.code : 'unknown';
}

async function apiJson<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    ...options,
  });

  const text = await res.text();
  const data = text ? (JSON.parse(text) as T & { error?: string }) : ({} as T & { error?: string });

  if (!res.ok) {
    throw new ApiError(
      data?.error ?? `HTTP ${res.status}`,
      res.status,
      data?.error ?? 'request_failed',
    );
  }
  return data;
}

function jsonPost<T>(path: string, body: object): Promise<T> {
  return apiJson<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

function formPost<T>(path: string, fields: Record<string, string>): Promise<T> {
  return apiJson<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(fields),
  });
}

/* ---------------- تبدیل تاریخ <-> خانه‌های تقویم ---------------- */

/** 'Y-m-d H:i:s' یا ISO را به Date محلی تبدیل می‌کند؛ برای تاریخ نامعتبر null. */
export function parseDateTime(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value.trim());
  if (!match) {
    return null;
  }
  const [, y, mo, d, h, mi, s] = match;
  const date = new Date(+y, +mo - 1, +d, +h, +mi, +(s ?? '0'));
  return Number.isNaN(date.getTime()) ? null : date;
}

/** شماره‌ی روز از epoch (بر پایه‌ی تاریخ محلی) — مستقل از تغییر ساعت تابستانی. */
function dayIndex(date: Date): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS);
}

/** روز شروع هفته‌ی جاری (شنبه = ۰) */
function currentWeekStartIndex(): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  // jsDay: یکشنبه=0 ... شنبه=6 → شنبه‌محور: شنبه=0
  const satIndex = (today.getDay() + 1) % 7;
  return dayIndex(today) - satIndex;
}

export function dateToSlot(dateStr: string): { day: number; timeSlot: string; weekOffset: number } {
  const date = parseDateTime(dateStr) ?? new Date();
  const diffDays = dayIndex(date) - currentWeekStartIndex();
  const weekOffset = Math.floor(diffDays / 7);
  const day = ((diffDays % 7) + 7) % 7;
  const hour = date.getHours();

  let slotIndex = SLOT_START_HOURS.indexOf(hour);
  if (slotIndex === -1) {
    slotIndex = 0;
    for (let i = 0; i < SLOT_START_HOURS.length; i++) {
      if (SLOT_START_HOURS[i] <= hour) slotIndex = i;
    }
  }
  return { day, timeSlot: TIME_SLOTS[slotIndex], weekOffset };
}

export function slotToDate(day: number, timeSlot: string, weekOffset: number): string {
  const hour = SLOT_START_HOURS[TIME_SLOTS.indexOf(timeSlot)] ?? SLOT_START_HOURS[0];
  const target = slotDate(day, weekOffset);
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${target.getUTCFullYear()}-${pad(target.getUTCMonth() + 1)}-${pad(target.getUTCDate())}` +
    ` ${pad(hour)}:00:00`
  );
}

/**
 * تاریخ واقعی یک خانه از تقویم.
 * روز به‌صورت UTC ساخته می‌شود تا در منطقه‌ی زمانی منفی یک روز جابه‌جا نشود.
 */
export function slotDate(day: number, weekOffset: number): Date {
  return new Date((currentWeekStartIndex() + weekOffset * 7 + day) * DAY_MS);
}

function formatGregInPersian(date: Date, options: Intl.DateTimeFormatOptions): string {
  return date.toLocaleDateString('fa-IR', { ...options, timeZone: 'UTC' });
}

/** «۵ آذر» — برای سرستون روزهای تقویم */
export function formatShortDate(day: number, weekOffset: number): string {
  return formatGregInPersian(slotDate(day, weekOffset), { day: 'numeric', month: 'long' });
}

/** «۵ آذر ۱۴۰۵» */
export function formatFullDate(day: number, weekOffset: number): string {
  return formatGregInPersian(slotDate(day, weekOffset), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/** بازه‌ی تاریخ هفته‌ی در حال نمایش، مثل «۱ آذر تا ۷ آذر ۱۴۰۵» */
export function formatWeekRange(weekOffset: number): string {
  const start = slotDate(0, weekOffset);
  const end = slotDate(6, weekOffset);
  const dayMonth = (d: Date) => formatGregInPersian(d, { day: 'numeric', month: 'long' });
  const year = (d: Date) => formatGregInPersian(d, { year: 'numeric' });

  if (start.getUTCFullYear() === end.getUTCFullYear()) {
    return `${dayMonth(start)} تا ${dayMonth(end)} ${year(end)}`;
  }
  return `${dayMonth(start)} ${year(start)} تا ${dayMonth(end)} ${year(end)}`;
}

/** تاریخ شمسی برای نمایش، از روی رشته‌ی 'Y-m-d H:i:s' بک‌اند. */
export function formatReservationDate(dateStr: string): string {
  const date = parseDateTime(dateStr);
  if (!date) {
    return dateStr;
  }
  return date.toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' });
}

/* ---------------- API ---------------- */

interface ApiRequest {
  id: string;
  userId: string;
  userName: string;
  userColor: string;
  locationId: string;
  locationName: string;
  date: string;
  note: string;
  status: Reservation['status'];
  createdAt: string | null;
}

function toReservation(r: ApiRequest): Reservation {
  return {
    ...r,
    ...dateToSlot(r.date),
    note: r.note ?? '',
    createdAt: r.createdAt ?? null,
  };
}

export interface LoginResponse {
  isloggined: boolean;
  user: User | null;
}

export const api = {
  async checkSession(): Promise<LoginResponse> {
    return apiJson<LoginResponse>('/isloggined.php');
  },

  async login(username: string, password: string): Promise<LoginResponse> {
    return formPost<LoginResponse>('/login.php', { username, password });
  },

  async logout(): Promise<{ ok: boolean }> {
    return jsonPost('/logout.php', {});
  },

  /** فقط برای مدیر — بک‌اند برای کاربر عادی 403 برمی‌گرداند. */
  async getUsers(): Promise<User[]> {
    const data = await apiJson<{ users: User[] }>('/users.php');
    return data.users;
  },

  async getLocations(): Promise<Location[]> {
    const data = await apiJson<{ locations: Location[] }>('/locations.php');
    return data.locations;
  },

  async getRequests(): Promise<Reservation[]> {
    const data = await apiJson<{ requests: ApiRequest[] }>('/requests.php');
    return data.requests.map(toReservation);
  },

  async getNotifications(): Promise<{ id: number; title: string; date: string }[]> {
    const data = await apiJson<{ notifications: { id: number; title: string; date: string }[] }>(
      '/notifications.php',
    );
    return data.notifications ?? [];
  },

  async getStats(): Promise<{
    totalReservations: number;
    pendingRequests: number;
    acceptedReserves: number;
    activeUsers: number;
    users: number;
    locations: number;
  }> {
    return apiJson('/stats.php');
  },

  async createRequest(input: {
    userId: string;
    locationId: string;
    day: number;
    timeSlot: string;
    weekOffset: number;
    note: string;
  }): Promise<{ ok: boolean; id: string }> {
    return jsonPost('/requests.php', {
      action: 'create',
      userId: input.userId,
      locationId: input.locationId,
      date: slotToDate(input.day, input.timeSlot, input.weekOffset),
      note: input.note,
    });
  },

  async setRequestStatus(id: string, status: 'accepted' | 'rejected'): Promise<{ ok: boolean }> {
    return jsonPost('/requests.php', {
      action: status === 'accepted' ? 'accept' : 'reject',
      id,
    });
  },

  async deleteRequest(id: string): Promise<{ ok: boolean }> {
    return jsonPost('/requests.php', { action: 'delete', id });
  },

  async updateLocation(location: Location): Promise<{ ok: boolean }> {
    return jsonPost('/locations.php', {
      action: 'update',
      id: location.id,
      name: location.name,
      capacity: location.capacity,
      description: location.description,
      facilities: location.facilities,
    });
  },

  async addUser(user: NewUser): Promise<{ ok: boolean; id: string }> {
    return jsonPost('/users.php', { action: 'add', ...user });
  },

  /** password خالی یعنی «رمز تغییر نکند». */
  async updateUser(user: User, password: string): Promise<{ ok: boolean }> {
    return jsonPost('/users.php', {
      action: 'update',
      id: user.id,
      name: user.name,
      username: user.username,
      password,
      color: user.color,
      role: user.role,
      active: user.active,
    });
  },

  async deleteUser(id: string): Promise<{ ok: boolean }> {
    return jsonPost('/users.php', { action: 'delete', id });
  },
};
