import { useState } from 'react';
import { Check, X, Clock, MapPin, Calendar, FileText, Filter, Search } from 'lucide-react';
import type { Reservation } from '@/types';
import { DAYS_OF_WEEK } from '@/types';
import { StatusBadge } from '@/components/StatusBadge';
import { Modal } from '@/components/Modal';
import { formatReservationDate } from '@/api';

type RequestStatusFilter = 'all' | Reservation['status'];

interface RequestManagementProps {
  reservations: Reservation[];
  onApprove: (id: string) => Promise<boolean>;
  onReject: (id: string) => Promise<boolean>;
}

export function RequestManagement({ reservations, onApprove, onReject }: RequestManagementProps) {
  const [filter, setFilter] = useState<RequestStatusFilter>('pending');
  const [isSaving, setIsSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [confirmAction, setConfirmAction] = useState<{ id: string; type: 'approve' | 'reject' } | null>(null);
  const [detailReservation, setDetailReservation] = useState<Reservation | null>(null);

  const filtered = reservations
    .filter((r) => filter === 'all' || r.status === filter)
    .filter((r) => {
      if (!search) return true;
      const q = search.toLowerCase();
      return r.userName.toLowerCase().includes(q) || r.locationName.toLowerCase().includes(q) || r.note.toLowerCase().includes(q);
    });

  const counts = {
    all: reservations.length,
    pending: reservations.filter((r) => r.status === 'pending').length,
    confirmed: reservations.filter((r) => r.status === 'confirmed').length,
    rejected: reservations.filter((r) => r.status === 'rejected').length,
  };

  const handleConfirm = async () => {
    if (!confirmAction || isSaving) return;
    setIsSaving(true);
    const done = confirmAction.type === 'approve'
      ? await onApprove(confirmAction.id)
      : await onReject(confirmAction.id);
    setIsSaving(false);
    // در خطا گفتار باز می‌ماند تا کاربر دوباره تلاش کند
    if (done) {
      setConfirmAction(null);
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-800">مدیریت درخواست‌های رزرو</h1>
        <p className="text-sm text-slate-500 mt-1">بررسی، تأیید و رد درخواست‌های رزرو</p>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-2 mb-4 overflow-x-auto scrollbar-thin">
        {([
          { key: 'pending', label: 'در انتظار', count: counts.pending },
          { key: 'confirmed', label: 'تأیید شده', count: counts.confirmed },
          { key: 'rejected', label: 'رد شده', count: counts.rejected },
          { key: 'all', label: 'همه', count: counts.all },
        ] as const).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
              filter === tab.key
                ? 'bg-primary-600 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab.label}
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${filter === tab.key ? 'bg-white/20' : 'bg-slate-100'}`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="جستجو بر اساس نام، فضا یا توضیحات..."
          className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 bg-white"
        />
      </div>

      {/* Requests table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <Filter className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-400">درخواستی یافت نشد</p>
          </div>
        ) : (
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="text-right text-xs font-medium text-slate-400 px-5 py-3">کاربر</th>
                  <th className="text-right text-xs font-medium text-slate-400 px-5 py-3">فضا</th>
                  <th className="text-right text-xs font-medium text-slate-400 px-5 py-3">زمان</th>
                  <th className="text-right text-xs font-medium text-slate-400 px-5 py-3">توضیحات</th>
                  <th className="text-right text-xs font-medium text-slate-400 px-5 py-3">وضعیت</th>
                  <th className="text-center text-xs font-medium text-slate-400 px-5 py-3">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} className="border-b border-slate-50 last:border-b-0 hover:bg-slate-50/30 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                          style={{ backgroundColor: r.userColor }}
                        >
                          {r.userName.charAt(0)}
                        </span>
                        <span className="text-sm text-slate-700">{r.userName}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="text-sm text-slate-600">{r.locationName}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-sm text-slate-600 whitespace-nowrap">
                          {DAYS_OF_WEEK[r.day]} • {formatReservationDate(r.date)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-xs text-slate-400 whitespace-nowrap">{r.timeSlot}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 max-w-[180px]">
                      <button
                        onClick={() => setDetailReservation(r)}
                        className="text-sm text-slate-500 truncate block hover:text-primary-600 transition-colors text-right"
                      >
                        {r.note || '—'}
                      </button>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={r.status} showIcon={false} />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-center gap-1.5">
                        {r.status === 'pending' ? (
                          <>
                            <button
                              onClick={() => setConfirmAction({ id: r.id, type: 'approve' })}
                              className="p-2 rounded-lg text-green-600 hover:bg-green-50 transition-colors"
                              title="تأیید"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setConfirmAction({ id: r.id, type: 'reject' })}
                              className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
                              title="رد"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <span className="text-xs text-slate-300">—</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Confirm dialog */}
      <Modal
        open={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        title={confirmAction?.type === 'approve' ? 'تأیید درخواست' : 'رد درخواست'}
        maxWidth="max-w-sm"
      >
        <p className="text-sm text-slate-600 mb-5">
          {confirmAction?.type === 'approve'
            ? 'آیا از تأیید این درخواست رزرو اطمینان دارید؟'
            : 'آیا از رد این درخواست رزرو اطمینان دارید؟'}
        </p>
        <div className="flex gap-3">
          <button
            onClick={handleConfirm}
            disabled={isSaving}
            className={`flex-1 py-2.5 rounded-xl text-white font-medium text-sm transition-colors disabled:opacity-60 ${
              confirmAction?.type === 'approve' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-500 hover:bg-red-600'
            }`}
          >
            {confirmAction?.type === 'approve' ? 'تأیید می‌کنم' : 'رد می‌کنم'}
          </button>
          <button
            onClick={() => setConfirmAction(null)}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-medium text-sm hover:bg-slate-50 transition-colors"
          >
            انصراف
          </button>
        </div>
      </Modal>

      {/* Detail modal */}
      <Modal
        open={!!detailReservation}
        onClose={() => setDetailReservation(null)}
        title="جزئیات درخواست"
        maxWidth="max-w-md"
      >
        {detailReservation && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 bg-slate-50 rounded-xl p-4">
              <span
                className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
                style={{ backgroundColor: detailReservation.userColor }}
              >
                {detailReservation.userName.charAt(0)}
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-700">{detailReservation.userName}</p>
                <p className="text-xs text-slate-400">{detailReservation.createdAt}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-xs text-slate-400 mb-1">فضا</p>
                <p className="text-sm text-slate-700">{detailReservation.locationName}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-xs text-slate-400 mb-1">روز</p>
                <p className="text-sm text-slate-700">
                  {DAYS_OF_WEEK[detailReservation.day]} • {formatReservationDate(detailReservation.date)}
                </p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-xs text-slate-400 mb-1">ساعت</p>
                <p className="text-sm text-slate-700">{detailReservation.timeSlot}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-xs text-slate-400 mb-1">وضعیت</p>
                <StatusBadge status={detailReservation.status} showIcon={false} />
              </div>
            </div>
            <div className="bg-slate-50 rounded-xl p-4">
              <p className="text-xs text-slate-400 mb-1 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" /> توضیحات
              </p>
              <p className="text-sm text-slate-600">{detailReservation.note || 'بدون توضیحات'}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
