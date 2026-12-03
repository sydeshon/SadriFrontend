import { useMemo, useState } from 'react';
import { ChevronRight, ChevronLeft, Plus, Users, MapPin, Info } from 'lucide-react';
import { TIME_SLOTS, DAYS_OF_WEEK } from '@/types';
import type { Location, Reservation, User } from '@/types';
import { StatusBadge } from '@/components/StatusBadge';
import { ReservationModal } from '@/components/ReservationModal';
import { formatShortDate, formatWeekRange } from '@/api';

interface CalendarPageProps {
  locations: Location[];
  reservations: Reservation[];
  users: User[];
  currentUser: User;
  onCreateReservation: (data: { userId: string; day: number; timeSlot: string; note: string; locationId: string; weekOffset: number }) => Promise<boolean>;
  onToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export function CalendarPage({ locations, reservations, users, currentUser, onCreateReservation, onToast }: CalendarPageProps) {
  const [weekOffset, setWeekOffset] = useState(0);
  // هیچ id ای از پیش نگه نداشته می‌شود: فضاها بعد از mount بارگذاری می‌شوند
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [preselectedDay, setPreselectedDay] = useState<number | null>(null);
  const [preselectedTimeSlot, setPreselectedTimeSlot] = useState<string | null>(null);

  const selectedLocation = locations.find((l) => l.id === selectedLocationId) ?? locations[0] ?? null;
  const activeLocationId = selectedLocation?.id ?? '';

  // هفته بر اساس تاریخ واقعی نمایش داده می‌شود، نه «این هفته / دو هفته بعد»
  const weekRange = formatWeekRange(weekOffset);

  const visibleReservations = useMemo(
    () => reservations.filter((r) => r.locationId === activeLocationId && r.weekOffset === weekOffset),
    [reservations, activeLocationId, weekOffset],
  );

  const statusOrder = { confirmed: 0, pending: 1, rejected: 2 } as const;

  /** همه‌ی درخواست‌های یک خانه: بازه‌ی تأیید نشده می‌تواند چند درخواست در انتظار داشته باشد */
  const getSlotReservations = (day: number, timeSlot: string) =>
    visibleReservations
      .filter((r) => r.day === day && r.timeSlot === timeSlot)
      .sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);

  const isSlotLocked = (day: number, timeSlot: string) =>
    getSlotReservations(day, timeSlot).some((r) => r.status === 'confirmed');

  const pendingCount = visibleReservations.filter((r) => r.status === 'pending').length;
  const confirmedCount = visibleReservations.filter((r) => r.status === 'confirmed').length;

  const openModalForSlot = (day: number, timeSlot: string) => {
    // فقط بازه‌ی تأییدشده قفل است؛ «در انتظار تأیید» مانع ثبت درخواست دیگران نیست
    if (isSlotLocked(day, timeSlot)) {
      onToast('این بازه تأیید و رزرو شده است', 'info');
      return;
    }
    setPreselectedDay(day);
    setPreselectedTimeSlot(timeSlot);
    setModalOpen(true);
  };

  const openModalGeneral = () => {
    setPreselectedDay(null);
    setPreselectedTimeSlot(null);
    setModalOpen(true);
  };

  const handleSubmit = async (data: { userId: string; day: number; timeSlot: string; note: string }) => {
    if (!selectedLocation) return false;
    const saved = await onCreateReservation({
      ...data,
      locationId: selectedLocation.id,
      weekOffset,
    });
    if (saved) {
      setModalOpen(false);
    }
    return saved;
  };

  return (
    <div className="p-6 lg:p-8 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-800">تقویم رزرو هفتگی</h1>
          <p className="text-sm text-slate-500 mt-1">{selectedLocation?.name} • {weekRange}</p>
        </div>
        <button
          onClick={openModalGeneral}
          disabled={!selectedLocation}
          className="inline-flex items-center gap-2 bg-primary-600 disabled:bg-slate-300 hover:bg-primary-700 text-white font-medium text-sm px-4 py-2.5 rounded-xl transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          ثبت درخواست رزرو
        </button>
      </div>

      {/* Location selector */}
      <div className="flex gap-2 overflow-x-auto scrollbar-thin pb-2 mb-4">
        {locations.map((loc) => {
          const isActive = loc.id === activeLocationId;
          return (
            <button
              key={loc.id}
              onClick={() => setSelectedLocationId(loc.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all border ${
                isActive
                  ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-primary-300 hover:text-primary-600'
              }`}
            >
              <MapPin className="w-4 h-4" />
              {loc.name}
            </button>
          );
        })}
      </div>

      {/* Stats bar */}
      <div className="flex flex-wrap items-center gap-4 mb-5 text-sm">
        <div className="flex items-center gap-2 text-slate-600">
          <span className="w-3 h-3 rounded bg-slate-200"></span>
          آزاد
        </div>
        <div className="flex items-center gap-2 text-slate-600">
          <span className="w-3 h-3 rounded bg-amber-200"></span>
          در انتظار تأیید
        </div>
        <div className="flex items-center gap-2 text-slate-600">
          <span className="w-3 h-3 rounded bg-green-200"></span>
          تأیید شده
        </div>
        <div className="flex items-center gap-2 text-slate-600">
          <span className="w-3 h-3 rounded bg-red-200"></span>
          رد شده
        </div>
        <div className="mr-auto flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-slate-600">
            <Users className="w-4 h-4 text-slate-400" />
            {visibleReservations.length} رزرو
          </span>
          <span className="inline-flex items-center gap-1.5 text-amber-600">
            {pendingCount} در انتظار
          </span>
          <span className="inline-flex items-center gap-1.5 text-green-600">
            {confirmedCount} تأیید شده
          </span>
        </div>
      </div>

      {/* Week navigation */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setWeekOffset((w) => w - 1)}
          className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
        <span className="text-sm font-semibold text-slate-700">{weekRange}</span>
        <button
          onClick={() => setWeekOffset((w) => w + 1)}
          className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      </div>

      {/* Calendar grid */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full border-collapse min-w-[900px]">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="w-32 min-w-[120px] px-3 py-3 text-xs font-medium text-slate-400 text-center bg-slate-50/50">
                  ساعت / روز
                </th>
                {DAYS_OF_WEEK.map((day, dayIndex) => (
                  <th
                    key={day}
                    className="px-2 py-3 text-center border-r border-slate-100 last:border-r-0 align-middle"
                  >
                    <span className="block text-sm font-semibold text-slate-700">{day}</span>
                    <span className="block text-[11px] font-normal text-slate-400 mt-0.5 whitespace-nowrap">
                      {formatShortDate(dayIndex, weekOffset)}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TIME_SLOTS.map((timeSlot) => (
                <tr key={timeSlot} className="border-b border-slate-100 last:border-b-0">
                  <td className="px-3 py-3 text-xs font-medium text-slate-500 text-center bg-slate-50/50 whitespace-nowrap">
                    {timeSlot}
                  </td>
                  {DAYS_OF_WEEK.map((_, dayIndex) => {
                    const slotReservations = getSlotReservations(dayIndex, timeSlot);
                    const locked = slotReservations.some((r) => r.status === 'confirmed');
                    const shown = slotReservations.slice(0, 2);
                    const hiddenCount = slotReservations.length - shown.length;

                    if (slotReservations.length === 0) {
                      return (
                        <td key={dayIndex} className="p-1.5 border-r border-slate-100 last:border-r-0 align-top">
                          <button
                            onClick={() => openModalForSlot(dayIndex, timeSlot)}
                            className="w-full rounded-lg p-2.5 min-h-[80px] flex flex-col items-center justify-center gap-1 text-slate-300 hover:bg-primary-50 hover:text-primary-400 border border-dashed border-slate-200 hover:border-primary-300 transition-all group"
                          >
                            <Plus className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                            <span className="text-[11px] opacity-0 group-hover:opacity-100 transition-opacity">رزرو</span>
                          </button>
                        </td>
                      );
                    }

                    return (
                      <td key={dayIndex} className="p-1.5 border-r border-slate-100 last:border-r-0 align-top">
                        <div className="flex flex-col gap-1.5">
                          {shown.map((reservation) => (
                            <div
                              key={reservation.id}
                              title={`${reservation.userName}: ${reservation.note || 'بدون توضیحات'}`}
                              className={`rounded-lg p-2 text-right ${
                                reservation.status === 'pending' ? 'bg-amber-50 border border-amber-200' :
                                reservation.status === 'confirmed' ? 'bg-green-50 border border-green-200' :
                                'bg-red-50 border border-red-200'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 mb-1">
                                <span
                                  className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                                  style={{ backgroundColor: reservation.userColor }}
                                >
                                  {reservation.userName.charAt(0)}
                                </span>
                                <span className="text-xs font-medium text-slate-700 truncate">{reservation.userName}</span>
                              </div>
                              {reservation.note && (
                                <p className="text-[11px] text-slate-500 line-clamp-1 leading-relaxed">{reservation.note}</p>
                              )}
                              <div className="mt-1">
                                <StatusBadge status={reservation.status} showIcon={false} />
                              </div>
                            </div>
                          ))}

                          {hiddenCount > 0 && (
                            <p className="text-[11px] text-slate-400 text-center">
                              +{hiddenCount} درخواست دیگر
                            </p>
                          )}

                          {!locked && (
                            <button
                              onClick={() => openModalForSlot(dayIndex, timeSlot)}
                              className="rounded-lg px-2 py-1.5 text-[11px] font-medium text-primary-600 hover:bg-primary-50 border border-dashed border-primary-200 transition-colors"
                            >
                              + ثبت درخواست این بازه
                            </button>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Location info */}
      {selectedLocation && (
        <div className="mt-5 flex items-start gap-3 bg-white rounded-xl border border-slate-200 p-4">
          <Info className="w-5 h-5 text-primary-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-slate-700 mb-1">{selectedLocation.name}</p>
            <p className="text-xs text-slate-500 mb-2">{selectedLocation.description}</p>
            <div className="flex flex-wrap gap-2">
              <span className="text-xs text-slate-400">امکانات:</span>
              {selectedLocation.facilities.map((f) => (
                <span key={f} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">{f}</span>
              ))}
              <span className="text-xs bg-primary-50 text-primary-600 px-2 py-0.5 rounded-md">ظرفیت: {selectedLocation.capacity} نفر</span>
            </div>
          </div>
        </div>
      )}

      <ReservationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        location={selectedLocation}
        users={users}
        currentUser={currentUser}
        preselectedDay={preselectedDay}
        preselectedTimeSlot={preselectedTimeSlot}
        weekOffset={weekOffset}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
