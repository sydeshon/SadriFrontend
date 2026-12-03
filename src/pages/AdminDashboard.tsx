import { useEffect, useState } from 'react';
import { Calendar, Users, MapPin, Loader2, CheckCircle2, TrendingUp, Activity, Inbox } from 'lucide-react';
import type { Reservation } from '@/types';
import { StatusBadge } from '@/components/StatusBadge';
import { api, formatReservationDate } from '@/api';

interface AdminDashboardProps {
  reservations: Reservation[];
  onNavigate: (page: 'requests' | 'users' | 'locations' | 'calendar') => void;
}

interface Stats {
  totalReservations: number;
  pendingRequests: number;
  acceptedReserves: number;
  activeUsers: number;
  users: number;
  locations: number;
}

interface Notification {
  id: number;
  title: string;
  date: string;
}

function formatNotificationTime(value: string): string {
  const date = new Date(value.replace(' ', 'T'));
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('fa-IR');
}

export function AdminDashboard({ reservations, onNavigate }: AdminDashboardProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    let cancelled = false;

    api
      .getNotifications()
      .then((data) => {
        if (!cancelled) setNotifications(data);
      })
      .catch(() => {
        if (!cancelled) setNotifications([]);
      });

    api
      .getStats()
      .then((data) => {
        if (!cancelled) setStats(data);
      })
      .catch(() => {
        if (!cancelled) setStats(null);
      });

    return () => {
      cancelled = true;
    };
  }, [reservations]);

  const cards = [
    { label: 'کل رزروها', value: stats?.totalReservations ?? 0, icon: <Calendar className="w-5 h-5" />, color: 'text-primary-600 bg-primary-50', page: 'calendar' as const },
    { label: 'در انتظار تأیید', value: stats?.pendingRequests ?? 0, icon: <Loader2 className="w-5 h-5" />, color: 'text-amber-600 bg-amber-50', page: 'requests' as const },
    { label: 'کاربران فعال', value: stats?.activeUsers ?? 0, icon: <Users className="w-5 h-5" />, color: 'text-blue-600 bg-blue-50', page: 'users' as const },
    { label: 'فضاها', value: stats?.locations ?? 0, icon: <MapPin className="w-5 h-5" />, color: 'text-teal-600 bg-teal-50', page: 'locations' as const },
  ];

  const recentReservations = [...reservations]
    .sort((a, b) => (b.createdAt ?? b.date).localeCompare(a.createdAt ?? a.date))
    .slice(0, 5);

  const approvalRate =
    stats && stats.totalReservations > 0
      ? Math.round((stats.acceptedReserves / stats.totalReservations) * 100)
      : 0;

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-800">داشبورد مدیریت</h1>
        <p className="text-sm text-slate-500 mt-1">نمای کلی سیستم رزرواسیون</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {cards.map((card) => (
          <button
            key={card.label}
            onClick={() => onNavigate(card.page)}
            className="bg-white rounded-2xl border border-slate-200 p-5 text-right hover:border-primary-200 hover:shadow-sm transition-all group"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${card.color}`}>
              {card.icon}
            </div>
            <p className="text-2xl font-bold text-slate-800 group-hover:text-primary-700 transition-colors">{card.value}</p>
            <p className="text-xs text-slate-500 mt-1">{card.label}</p>
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Notification feed */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <Inbox className="w-4 h-4 text-amber-500" />
              آخرین رویدادها
            </h2>
            <button
              onClick={() => onNavigate('requests')}
              className="text-xs text-primary-600 hover:text-primary-700 font-medium"
            >
              مشاهده درخواست‌ها
            </button>
          </div>
          <div className="divide-y divide-slate-50">
            {notifications.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">نوتیفیکیشنی وجود ندارد</p>
            ) : (
              notifications.map((act) => (
                <div key={act.id} className="flex items-center gap-3 px-5 py-3.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary-500 shrink-0" />
                  <p className="text-sm text-slate-600 flex-1">{act.title}</p>
                  <span className="text-xs text-slate-400 whitespace-nowrap">
                    {formatNotificationTime(act.date)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent reservations (from the server) */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary-500" />
              رزروهای اخیر
            </h2>
          </div>
          <div className="divide-y divide-slate-50">
            {recentReservations.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">رزروی ثبت نشده است</p>
            ) : (
              recentReservations.map((r) => (
                <div key={r.id} className="flex items-center gap-3 px-5 py-3.5">
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                    style={{ backgroundColor: r.userColor }}
                  >
                    {r.userName.charAt(0)}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-600 truncate">
                      {r.userName} — {r.locationName}
                    </p>
                    <p className="text-xs text-slate-400">
                      {formatReservationDate(r.date)} • {r.timeSlot}
                    </p>
                  </div>
                  <StatusBadge status={r.status} showIcon={false} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-800">{stats?.acceptedReserves ?? 0}</p>
              <p className="text-xs text-slate-500">رزروهای تأیید شده</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-800">{approvalRate}%</p>
              <p className="text-xs text-slate-500">نرخ تأیید</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-800">{stats?.users ?? 0}</p>
              <p className="text-xs text-slate-500">کاربران ثبت شده</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
