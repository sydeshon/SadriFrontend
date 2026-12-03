import { Calendar, Users, MapPin, Loader2, CheckCircle2, TrendingUp, Activity, Inbox } from 'lucide-react';
import type { Reservation, User, Location } from '@/types';
import { DAYS_OF_WEEK } from '@/types';
import { StatusBadge } from '@/components/StatusBadge';
import { useEffect, useState } from 'react';
import { recentActivity } from '@/mockData';

interface AdminDashboardProps {
  reservations: Reservation[];
  users: User[];
  locations: Location[];
  onNavigate: (page: 'requests' | 'users' | 'locations' | 'calendar') => void;
}

interface Notification {
    id: number;
    title: string;
    date: string;
}

export function AdminDashboard({ reservations, users, locations, onNavigate }: AdminDashboardProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const totalReservations = reservations.length;
  const pendingCount = reservations.filter((r) => r.status === 'pending').length;
  const confirmedCount = reservations.filter((r) => r.status === 'confirmed').length;
  const activeUsers = users.filter((u) => u.active).length;


  const [statsdata, setStats] = useState<{
    allreserves: number;
    pendingrequests: number;
    activeusers: number;
    locations: number;
    accpetedreserves: number;
    usercount: number;
} | null>(null);


  useEffect(() => {
    async function getNotifications() {
        try {
            const response = await fetch('/api/notifications.php', {
                credentials: 'include'
            });

            if (!response.ok) {
                throw new Error('خطا در دریافت نوتیفیکیشن‌ها');
            }

            const data = await response.json();

            setNotifications(data.notifications ?? []);

        } catch (error) {
            console.error(error);
        }
    }

    getNotifications();
}, []);
  useEffect(() => {
          async function getStats() {
                  const response = await fetch("/api/stats.php", {
                      credentials: "include"
                  });

                  if (!response.ok) {
                      throw new Error("خطا در دریافت اطلاعات");
                  }

                  const data = await response.json();

console.log(data);
console.log(data.accpetedreserves);

setStats(data);

              
          }

          getStats();
      }, []);
  const stats = [
    { label: 'کل رزروها', value: statsdata?.allreserves ?? 0, icon: <Calendar className="w-5 h-5" />, color: 'text-primary-600 bg-primary-50', page: 'calendar' as const },
    { label: 'در انتظار تأیید', value:  statsdata?.pendingrequests ?? 0, icon: <Loader2 className="w-5 h-5" />, color: 'text-amber-600 bg-amber-50', page: 'requests' as const },
    { label: 'کاربران فعال', value:  statsdata?.activeusers ?? 0, icon: <Users className="w-5 h-5" />, color: 'text-blue-600 bg-blue-50', page: 'users' as const },
    { label: 'فضاها', value:  statsdata?.locations ?? 0, icon: <MapPin className="w-5 h-5" />, color: 'text-teal-600 bg-teal-50', page: 'locations' as const },
  ];

  const recentReservations = [...reservations]
    .sort((a, b) => 0)
    .slice(0, 5);

  const pendingRequests = reservations.filter((r) => r.status === 'pending').slice(0, 4);

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-800">داشبورد مدیریت</h1>
        <p className="text-sm text-slate-500 mt-1">نمای کلی سیستم رزرواسیون</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat) => (
          <button
            key={stat.label}
            onClick={() => onNavigate(stat.page)}
            className="bg-white rounded-2xl border border-slate-200 p-5 text-right hover:border-primary-200 hover:shadow-sm transition-all group"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${stat.color}`}>
              {stat.icon}
            </div>
            <p className="text-2xl font-bold text-slate-800 group-hover:text-primary-700 transition-colors">{stat.value}</p>
            <p className="text-xs text-slate-500 mt-1">{stat.label}</p>
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Pending requests */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <Inbox className="w-4 h-4 text-amber-500" />
              درخواست‌های در انتظار
            </h2>
            <button
              onClick={() => onNavigate('requests')}
              className="text-xs text-primary-600 hover:text-primary-700 font-medium"
            >
              مشاهده همه
            </button>
          </div>
          <div className="divide-y divide-slate-50">
            {notifications.length === 0 ? (
    <p className="text-sm text-slate-400 text-center py-8">
        نوتیفیکیشنی وجود ندارد
    </p>
) : (
    notifications.map((act) => (
        <div
            key={act.id}
            className="flex items-center gap-3 px-5 py-3.5"
        >
            <span className="w-2.5 h-2.5 rounded-full bg-primary-500 shrink-0" />

            <p className="text-sm text-slate-600 flex-1">
                {act.title}
            </p>

            <span className="text-xs text-slate-400 whitespace-nowrap">
                {new Date(
                    act.date.replace(' ', 'T')
                ).toLocaleString('fa-IR')}
            </span>
        </div>
    ))
)}
          </div>
        </div>

        {/* Recent activity */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary-500" />
              فعالیت‌های اخیر
            </h2>
          </div>
          <div className="divide-y divide-slate-50">
            {recentActivity.map((act) => (
              <div key={act.id} className="flex items-center gap-3 px-5 py-3.5">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: act.color }}
                />
                <p className="text-sm text-slate-600 flex-1">{act.text}</p>
                <span className="text-xs text-slate-400 whitespace-nowrap">{act.time}</span>
              </div>
            ))}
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
              <p className="text-xl font-bold text-slate-800">{statsdata?.accpetedreserves ?? 0}</p>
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
              <p className="text-xl font-bold text-slate-800">{Math.round(((statsdata?.accpetedreserves ?? 0) / (statsdata?.allreserves ?? 1)) * 100)}%</p>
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
              <p className="text-xl font-bold text-slate-800">{statsdata?.usercount ?? 0}/50</p>
              <p className="text-xs text-slate-500">کاربران ثبت شده</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
