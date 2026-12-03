import type { Location, Reservation, User, ReservationStatus } from '@/types';
import { TIME_SLOTS } from '@/types';

const SLOT_START_HOURS = [8, 10, 13, 15, 17, 19];

async function apiJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, { credentials: 'include', ...options });
  const data = await res.json();
  if (!res.ok) {
    throw Object.assign(new Error(data?.error || `HTTP ${res.status}`), { status: res.status, data });
  }
  return data as T;
}

function jsonPost(url: string, body: object) {
  return apiJson(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

// ---------- تبدیل تاریخ <-> بازه تقویم ----------

// شنبه = روز صفر هفته
function getWeekStart(now = new Date()): Date {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  // jsDay: یکشنبه=0 ... شنبه=6 → شنبه‌محور: شنبه=0
  const satIndex = (d.getDay() + 1) % 7;
  d.setDate(d.getDate() - satIndex);
  return d;
}

export function dateToSlot(dateStr: string): { day: number; timeSlot: string; weekOffset: number } {
  const date = new Date(dateStr.replace(' ', 'T'));
  const weekStart = getWeekStart();
  const diffDays = Math.floor((date.getTime() - weekStart.getTime()) / 86400000);
  const weekOffset = Math.floor(diffDays / 7);
  const day = ((diffDays % 7) + 7) % 7;
  const hour = date.getHours();
  let slotIndex = SLOT_START_HOURS.findIndex((h: number) => h === hour);
  if (slotIndex === -1) {
    slotIndex = 0;
    for (let i = 0; i < SLOT_START_HOURS.length; i++) {
      if (SLOT_START_HOURS[i] <= hour) slotIndex = i;
    }
  }
  return { day, timeSlot: TIME_SLOTS[slotIndex], weekOffset };
}

export function slotToDate(day: number, timeSlot: string, weekOffset: number): string {
  const hour = SLOT_START_HOURS[TIME_SLOTS.indexOf(timeSlot)] ?? 8;
  const d = getWeekStart();
  d.setDate(d.getDate() + weekOffset * 7 + day);
  d.setHours(hour, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:00:00`;
}

// ---------- API ----------

export interface ApiRequest {
  id: string;
  userId: string;
  userName: string;
  userColor: string;
  locationId: string;
  locationName: string;
  date: string;
  note: string;
  status: 'pending' | 'confirmed' | 'rejected';
  createdAt: string;
}

function toReservation(r: ApiRequest): Reservation {
  const { day, timeSlot, weekOffset } = dateToSlot(r.date);
  return {
    id: r.id,
    userId: r.userId,
    userName: r.userName,
    userColor: r.userColor,
    locationId: r.locationId,
    locationName: r.locationName,
    day,
    timeSlot,
    weekOffset,
    status: r.status as ReservationStatus,
    note: r.note,
    createdAt: r.createdAt ?? r.date,
  };
}

export const api = {
  async getUsers(): Promise<User[]> {
    const data = await apiJson<{ users: User[] }>('/api/users.php');
    return data.users;
  },

  async getLocations(): Promise<Location[]> {
    const data = await apiJson<{ locations: Location[] }>('/api/locations.php');
    return data.locations;
  },

  async getRequests(): Promise<Reservation[]> {
    const data = await apiJson<{ requests: ApiRequest[] }>('/api/requests.php');
    return data.requests.map(toReservation);
  },

  async createRequest(input: {
    userId: string;
    locationId: string;
    day: number;
    timeSlot: string;
    weekOffset: number;
    note: string;
  }) {
    return jsonPost('/api/requests.php', {
      action: 'create',
      userId: input.userId,
      locationId: input.locationId,
      date: slotToDate(input.day, input.timeSlot, input.weekOffset),
      note: input.note,
    });
  },

  async setRequestStatus(id: string, status: 'accepted' | 'rejected') {
    return jsonPost('/api/requests.php', {
      action: status === 'accepted' ? 'accept' : 'reject',
      id,
    });
  },

  async deleteRequest(id: string) {
    return jsonPost('/api/requests.php', { action: 'delete', id });
  },

  async updateLocation(location: Location) {
    return jsonPost('/api/locations.php', {
      action: 'update',
      id: location.id,
      name: location.name,
      capacity: location.capacity,
      description: location.description,
      facilities: location.facilities,
    });
  },

  async addUser(user: Omit<User, 'id' | 'createdAt' | 'reservationCount'>) {
    return jsonPost('/api/users.php', {
      action: 'add',
      name: user.name,
      username: user.username,
      password: user.password,
      color: user.color,
      role: user.role,
      active: user.active,
    });
  },

  async updateUser(user: User) {
    return jsonPost('/api/users.php', {
      action: 'update',
      id: user.id,
      name: user.name,
      username: user.username,
      password: user.password,
      color: user.color,
      role: user.role,
      active: user.active,
    });
  },

  async deleteUser(id: string) {
    return jsonPost('/api/users.php', { action: 'delete', id });
  },

  async logout() {
    return jsonPost('/api/logout.php', {});
  },
};
