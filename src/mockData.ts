import type { User, Location, Reservation } from './types';

export const mockUsers: User[] = [
  { id: 'u1', name: 'علی رضایی', username: 'ali', password: '1234', color: '#ef4444', role: 'admin', active: true, createdAt: '۱۴۰۳/۰۵/۱۲', reservationCount: 24 },
  { id: 'u2', name: 'مریم حسینی', username: 'maryam', password: '1234', color: '#3b82f6', role: 'user', active: true, createdAt: '۱۴۰۳/۰۵/۱۵', reservationCount: 18 },
  { id: 'u3', name: 'حسن کریمی', username: 'hassan', password: '1234', color: '#22c55e', role: 'user', active: true, createdAt: '۱۴۰۳/۰۶/۰۱', reservationCount: 12 },
  { id: 'u4', name: 'زهرا محمدی', username: 'zahra', password: '1234', color: '#8b5cf6', role: 'user', active: true, createdAt: '۱۴۰۳/۰۶/۱۰', reservationCount: 31 },
  { id: 'u5', name: 'رضا احمدی', username: 'reza', password: '1234', color: '#f97316', role: 'user', active: true, createdAt: '۱۴۰۳/۰۶/۲۰', reservationCount: 7 },
  { id: 'u6', name: 'سارا نوری', username: 'sara', password: '1234', color: '#ec4899', role: 'user', active: true, createdAt: '۱۴۰۳/۰۷/۰۱', reservationCount: 15 },
  { id: 'u7', name: 'محمد تهرانی', username: 'mohammad', password: '1234', color: '#06b6d4', role: 'user', active: true, createdAt: '۱۴۰۳/۰۷/۱۵', reservationCount: 9 },
  { id: 'u8', name: 'نگار صادقی', username: 'negar', password: '1234', color: '#14b8a6', role: 'user', active: true, createdAt: '۱۴۰۳/۰۷/۲۰', reservationCount: 22 },
  { id: 'u9', name: 'امیر بهرامی', username: 'amir', password: '1234', color: '#eab308', role: 'user', active: true, createdAt: '۱۴۰۳/۰۸/۰۱', reservationCount: 5 },
  { id: 'u10', name: 'فاطمه قاسمی', username: 'fateme', password: '1234', color: '#f43f5e', role: 'user', active: true, createdAt: '۱۴۰۳/۰۸/۱۰', reservationCount: 14 },
];

export const mockLocations: Location[] = [
  { id: 'l1', name: 'سالن اجتماعات شماره ۱', capacity: 50, facilities: ['پروژکتور', 'سیستم صوتی', 'تهویه', 'وایت‌برد'], description: 'سالن اصلی طبقه همکمن با گنجایش بالا' },
  { id: 'l2', name: 'سالن اجتماعات شماره ۲', capacity: 30, facilities: ['پروژکتور', 'وایت‌برد', 'تهویه'], description: 'سالن متوسط با امکانات استاندارد' },
  { id: 'l3', name: 'اتاق همایش', capacity: 100, facilities: ['پروژکتور', 'سیستم صوتی', 'میکروفون', 'تهویه', 'نورپردازی'], description: 'سالن همایش بزرگ با امکانات حرفه‌ای' },
  { id: 'l4', name: 'اتاق آموزش', capacity: 25, facilities: ['وایت‌برد', 'تهویه'], description: 'اتاق آموزشی مناسب کارگاه‌های کوچک' },
  { id: 'l5', name: 'آزمایشگاه کامپیوتر', capacity: 20, facilities: ['کامپیوتر', 'پروژکتور', 'تهویه', 'اینترنت'], description: 'آزمایشگاه با ۲۰ ایستگاه کامپیوتری' },
  { id: 'l6', name: 'آتلیه هنری', capacity: 15, facilities: ['تهویه', 'نورپردازی', 'میز کار'], description: 'فضای هنری مناسب کارگاه‌های خلاقانه' },
  { id: 'l7', name: 'سالن ورزشی', capacity: 80, facilities: ['سیستم صوتی', 'تهویه', 'نورپردازی'], description: 'سالن چندمنظوره مناسب رویدادهای ورزشی' },
  { id: 'l8', name: 'اتاق جلسات مدیریتی', capacity: 12, facilities: ['تلویزیون', 'تهویه', 'اینترنت'], description: 'اتاق جلسات خصوصی با امکانات ویژه' },
];

export const mockReservations: Reservation[] = [
  { id: 'r1', userId: 'u2', userName: 'مریم حسینی', userColor: '#3b82f6', locationId: 'l1', locationName: 'سالن اجتماعات شماره ۱', day: 0, timeSlot: '08:00 - 10:00', weekOffset: 0, status: 'confirmed', note: 'جلسه هیئت علمی', createdAt: '۱۴۰۳/۰۹/۱۰' },
  { id: 'r2', userId: 'u3', userName: 'حسن کریمی', userColor: '#22c55e', locationId: 'l1', locationName: 'سالن اجتماعات شماره ۱', day: 1, timeSlot: '10:00 - 12:00', weekOffset: 0, status: 'pending', note: 'کارگاه آموزشی پایتون', createdAt: '۱۴۰۳/۰۹/۱۱' },
  { id: 'r3', userId: 'u4', userName: 'زهرا محمدی', userColor: '#8b5cf6', locationId: 'l1', locationName: 'سالن اجتماعات شماره ۱', day: 2, timeSlot: '13:00 - 15:00', weekOffset: 0, status: 'confirmed', note: 'سمینار پایان‌نامه', createdAt: '۱۴۰۳/۰۹/۱۲' },
  { id: 'r4', userId: 'u5', userName: 'رضا احمدی', userColor: '#f97316', locationId: 'l2', locationName: 'سالن اجتماعات شماره ۲', day: 0, timeSlot: '15:00 - 17:00', weekOffset: 0, status: 'rejected', note: 'جلسه دپارتمان', createdAt: '۱۴۰۳/۰۹/۱۰' },
  { id: 'r5', userId: 'u6', userName: 'سارا نوری', userColor: '#ec4899', locationId: 'l3', locationName: 'اتاق همایش', day: 3, timeSlot: '08:00 - 10:00', weekOffset: 0, status: 'confirmed', note: 'همایش فناوری', createdAt: '۱۴۰۳/۰۹/۱۳' },
  { id: 'r6', userId: 'u7', userName: 'محمد تهرانی', userColor: '#06b6d4', locationId: 'l5', locationName: 'آزمایشگاه کامپیوتر', day: 1, timeSlot: '13:00 - 15:00', weekOffset: 0, status: 'pending', note: 'آزمایش شبکه', createdAt: '۱۴۰۳/۰۹/۱۱' },
  { id: 'r7', userId: 'u8', userName: 'نگار صادقی', userColor: '#14b8a6', locationId: 'l6', locationName: 'آتلیه هنری', day: 2, timeSlot: '17:00 - 19:00', weekOffset: 0, status: 'confirmed', note: 'کارshop نقاشی', createdAt: '۱۴۰۳/۰۹/۱۲' },
  { id: 'r8', userId: 'u9', userName: 'امیر بهرامی', userColor: '#eab308', locationId: 'l4', locationName: 'اتاق آموزش', day: 4, timeSlot: '10:00 - 12:00', weekOffset: 0, status: 'pending', note: 'دوره آموزش مدیرییت', createdAt: '۱۴۰۳/۰۹/۱۴' },
  { id: 'r9', userId: 'u10', userName: 'فاطمه قاسمی', userColor: '#f43f5e', locationId: 'l8', locationName: 'اتاق جلسات مدیریتی', day: 0, timeSlot: '13:00 - 15:00', weekOffset: 0, status: 'confirmed', note: 'جلسه برنامه‌ریزی استراتژیک', createdAt: '۱۴۰۳/۰۹/۱۰' },
  { id: 'r10', userId: 'u2', userName: 'مریم حسینی', userColor: '#3b82f6', locationId: 'l7', locationName: 'سالن ورزشی', day: 5, timeSlot: '17:00 - 19:00', weekOffset: 0, status: 'pending', note: 'مسابقات ورزشی', createdAt: '۱۴۰۳/۰۹/۱۵' },
  { id: 'r11', userId: 'u4', userName: 'زهرا محمدی', userColor: '#8b5cf6', locationId: 'l2', locationName: 'سالن اجتماعات شماره ۲', day: 3, timeSlot: '15:00 - 17:00', weekOffset: -1, status: 'confirmed', note: 'جلسه بازنگری', createdAt: '۱۴۰۳/۰۹/۰۶' },
  { id: 'r12', userId: 'u3', userName: 'حسن کریمی', userColor: '#22c55e', locationId: 'l1', locationName: 'سالن اجتماعات شماره ۱', day: 2, timeSlot: '19:00 - 21:00', weekOffset: -1, status: 'confirmed', note: 'جلسه هماهنگی', createdAt: '۱۴۰۳/۰۹/۰۵' },
  { id: 'r13', userId: 'u6', userName: 'سارا نوری', userColor: '#ec4899', locationId: 'l3', locationName: 'اتاق همایش', day: 1, timeSlot: '08:00 - 10:00', weekOffset: -1, status: 'rejected', note: 'جلسه عمومی', createdAt: '۱۴۰۳/۰۹/۰۴' },
  { id: 'r14', userId: 'u8', userName: 'نگار صادقی', userColor: '#14b8a6', locationId: 'l6', locationName: 'آتلیه هنری', day: 4, timeSlot: '13:00 - 15:00', weekOffset: -2, status: 'confirmed', note: 'کارگاه طراحی', createdAt: '۱۴۰۳/۰۸/۲۸' },
  { id: 'r15', userId: 'u10', userName: 'فاطمه قاسمی', userColor: '#f43f5e', locationId: 'l5', locationName: 'آزمایشگاه کامپیوتر', day: 0, timeSlot: '10:00 - 12:00', weekOffset: -2, status: 'confirmed', note: 'آزمایش هوش مصنوعی', createdAt: '۱۴۰۳/۰۸/۲۵' },
];

export const recentActivity = [
  { id: 'a1', type: 'reservation', text: 'مریم حسینی یک رزرو جدید ثبت کرد', time: '۱۰ دقیقه پیش', color: '#3b82f6' },
  { id: 'a2', type: 'approval', text: 'رزرو زهرا محمدی تأیید شد', time: '۲۵ دقیقه پیش', color: '#8b5cf6' },
  { id: 'a3', type: 'rejection', text: 'رزرو رضا احمدی رد شد', time: '۱ ساعت پیش', color: '#f97316' },
  { id: 'a4', type: 'user', text: 'کاربر جدید «امیر بهرامی» اضافه شد', time: '۲ ساعت پیش', color: '#eab308' },
  { id: 'a5', type: 'reservation', text: 'حسن کریمی درخواست رزرو ثبت کرد', time: '۳ ساعت پیش', color: '#22c55e' },
  { id: 'a6', type: 'location', text: 'سالن ورزشی به‌روزرسانی شد', time: '۵ ساعت پیش', color: '#06b6d4' },
];
