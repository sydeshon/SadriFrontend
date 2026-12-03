import { useState, useEffect } from 'react';
import { Modal } from '@/components/Modal';
import { TIME_SLOTS, DAYS_OF_WEEK } from '@/types';
import type { Location, User } from '@/types';
import { Send, CalendarDays, Clock, MapPin, FileText } from 'lucide-react';
import { formatFullDate, formatShortDate } from '@/api';

interface ReservationModalProps {
  open: boolean;
  onClose: () => void;
  location: Location | null;
  users: User[];
  currentUser: User;
  preselectedDay: number | null;
  preselectedTimeSlot: string | null;
  weekOffset: number;
  onSubmit: (data: { userId: string; day: number; timeSlot: string; note: string }) => Promise<boolean>;
}

export function ReservationModal({
  open,
  onClose,
  location,
  users,
  currentUser,
  preselectedDay,
  preselectedTimeSlot,
  weekOffset,
  onSubmit,
}: ReservationModalProps) {
  const isAdmin = currentUser.role === 'admin';
  const selectableUsers = users.filter((u) => u.active);
  const [selectedUser, setSelectedUser] = useState(currentUser.id);
  const [selectedDay, setSelectedDay] = useState<number>(preselectedDay ?? 0);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>(preselectedTimeSlot ?? TIME_SLOTS[0]);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (open) {
      setSelectedUser(currentUser.id);
      setSelectedDay(preselectedDay ?? 0);
      setSelectedTimeSlot(preselectedTimeSlot ?? TIME_SLOTS[0]);
      setNote('');
    }
  }, [open, currentUser.id, preselectedDay, preselectedTimeSlot]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // کاربر عادی فقط می‌تواند برای خودش رزرو ثبت کند
    await onSubmit({
      userId: isAdmin ? selectedUser : currentUser.id,
      day: selectedDay,
      timeSlot: selectedTimeSlot,
      note,
    });
  };

  if (!location) return null;

  const selectedDateLabel = `${formatFullDate(selectedDay, weekOffset)} • ${selectedTimeSlot}`;

  return (
    <Modal open={open} onClose={onClose} title={`ثبت درخواست رزرو`} maxWidth="max-w-xl">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="flex items-center gap-3 bg-primary-50 rounded-xl px-4 py-3">
          <div className="w-10 h-10 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center">
            <MapPin className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-slate-700">{location.name}</p>
            <p className="text-xs text-slate-500">ظرفیت: {location.capacity} نفر</p>
            <p className="text-xs text-slate-500" aria-live="polite">{selectedDateLabel}</p>
          </div>
        </div>

        {isAdmin ? (
          <div>
            <label htmlFor="reservation-user" className="block text-sm font-medium text-slate-700 mb-2">کاربر</label>
            <select
              id="reservation-user"
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition-all bg-white"
            >
              {selectableUsers.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>
        ) : (
          <div className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-3">
            <span
              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
              style={{ backgroundColor: currentUser.color }}
            >
              {currentUser.name.charAt(0)}
            </span>
            <p className="text-sm text-slate-600">{currentUser.name}</p>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <span className="inline-flex items-center gap-1.5"><CalendarDays className="w-4 h-4 text-slate-400" /> روز</span>
          </label>
          <div className="grid grid-cols-4 gap-2">
            {DAYS_OF_WEEK.map((day, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setSelectedDay(i)}
                className={`px-2 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  selectedDay === i
                    ? 'bg-primary-600 text-white'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span className="block">{day}</span>
                <span
                  className={`block text-[10px] font-normal mt-0.5 ${
                    selectedDay === i ? 'text-white/80' : 'text-slate-400'
                  }`}
                >
                  {formatShortDate(i, weekOffset)}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <span className="inline-flex items-center gap-1.5"><Clock className="w-4 h-4 text-slate-400" /> ساعت</span>
          </label>
          <div className="grid grid-cols-3 gap-2">
            {TIME_SLOTS.map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setSelectedTimeSlot(slot)}
                className={`px-2 py-2 rounded-lg text-sm font-medium transition-all ${
                  selectedTimeSlot === slot
                    ? 'bg-primary-600 text-white'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <span className="inline-flex items-center gap-1.5"><FileText className="w-4 h-4 text-slate-400" /> توضیحات</span>
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder="موضوع رزرو و توضیحات لازم..."
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition-all resize-none"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-medium text-sm hover:bg-slate-50 transition-colors"
          >
            انصراف
          </button>
          <button
            type="submit"
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary-600 text-white font-medium text-sm hover:bg-primary-700 transition-colors"
          >
            <Send className="w-4 h-4" />
            ثبت درخواست
          </button>
        </div>
      </form>
    </Modal>
  );
}
