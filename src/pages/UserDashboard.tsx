import { Calendar, Clock, MapPin, CheckCircle2, Loader2, XCircle, CalendarDays } from 'lucide-react';
import type { Reservation, User } from '@/types';
import { DAYS_OF_WEEK } from '@/types';
import { StatusBadge } from '@/components/StatusBadge';
import { formatReservationDate } from '@/api';

interface UserDashboardProps {
  currentUser: User;
  reservations: Reservation[];
  onNavigateCalendar: () => void;
}

export function UserDashboard({ currentUser, reservations, onNavigateCalendar }: UserDashboardProps) {
  const myReservations = reservations.filter((r) => r.userId === currentUser.id);
  const pending = myReservations.filter((r) => r.status === 'pending').length;
  const confirmed = myReservations.filter((r) => r.status === 'confirmed').length;
  const rejected = myReservations.filter((r) => r.status === 'rejected').length;

  const stats = [
    { label: 'کل رزروها', value: myReservations.length, icon: <Calendar className="w-5 h-5" />, color: 'text-primary-600 bg-primary-50' },
    { label: 'تأیید شده', value: confirmed, icon: <CheckCircle2 className="w-5 h-5" />, color: 'text-green-600 bg-green-50' },
    { label: 'در انتظار', value: pending, icon: <Loader2 className="w-5 h-5" />, color: 'text-amber-600 bg-amber-50' },
    { label: 'رد شده', value: rejected, icon: <XCircle className="w-5 h-5" />, color: 'text-red-600 bg-red-50' },
  ];

  const sortedReservations = [...myReservations].sort(
    (a, b) =>
      b.date.localeCompare(a.date) ||
      a.day - b.day ||
      a.timeSlot.localeCompare(b.timeSlot),
  );

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-800">داشبورد من</h1>
        <p className="text-sm text-slate-500 mt-1">خلاصه رزروهای {currentUser.name}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${stat.color}`}>
              {stat.icon}
            </div>
            <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
            <p className="text-xs text-slate-500 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Reservation history */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-700">تاریخچه رزروها</h2>
          <button
            onClick={onNavigateCalendar}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium transition-colors"
          >
            مشاهده تقویم
          </button>
        </div>

        {sortedReservations.length === 0 ? (
          <div className="text-center py-16">
            <CalendarDays className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-400">هنوز رزروی ثبت نکرده‌اید</p>
            <button
              onClick={onNavigateCalendar}
              className="mt-4 inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium text-sm px-4 py-2 rounded-xl transition-colors"
            >
              <Calendar className="w-4 h-4" />
              ثبت رزرو جدید
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full min-w-[640px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="text-right text-xs font-medium text-slate-400 px-5 py-3">فضا</th>
                  <th className="text-right text-xs font-medium text-slate-400 px-5 py-3">روز</th>
                  <th className="text-right text-xs font-medium text-slate-400 px-5 py-3">ساعت</th>
                  <th className="text-right text-xs font-medium text-slate-400 px-5 py-3">توضیحات</th>
                  <th className="text-right text-xs font-medium text-slate-400 px-5 py-3">وضعیت</th>
                </tr>
              </thead>
              <tbody>
                {sortedReservations.map((r) => (
                  <tr key={r.id} className="border-b border-slate-50 last:border-b-0 hover:bg-slate-50/30 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="text-sm text-slate-700">{r.locationName}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-sm text-slate-600">
                        {DAYS_OF_WEEK[r.day]} • {formatReservationDate(r.date)}
                      </span>
                      <span className="text-xs text-slate-400 block">
                        {r.weekOffset === 0 ? 'این هفته' : r.weekOffset > 0 ? `${r.weekOffset} هفته بعد` : `${Math.abs(r.weekOffset)} هفته قبل`}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-sm text-slate-600 whitespace-nowrap">{r.timeSlot}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 max-w-[200px]">
                      <span className="text-sm text-slate-500 truncate block">{r.note || '—'}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={r.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
