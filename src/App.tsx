import { useCallback, useEffect, useRef, useState } from 'react';
import { Menu, CalendarHeart, Loader2 } from 'lucide-react';
import { LoginPage } from '@/pages/LoginPage';
import { Sidebar } from '@/components/Sidebar';
import { CalendarPage } from '@/pages/CalendarPage';
import { UserDashboard } from '@/pages/UserDashboard';
import { AdminDashboard } from '@/pages/AdminDashboard';
import { LocationManagement } from '@/pages/LocationManagement';
import { RequestManagement } from '@/pages/RequestManagement';
import { UserManagement } from '@/pages/UserManagement';
import { ToastContainer } from '@/components/Toast';
import type { Location, NewUser, PageKey, Reservation, Toast as ToastType, User } from '@/types';
import { api, ApiError, apiErrorCode } from '@/api';

const TOAST_DURATION = 3500;

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState<PageKey>('dashboard');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const [users, setUsers] = useState<User[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [toasts, setToasts] = useState<ToastType[]>([]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const toastTimers = useRef<number[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message: string, type: 'success' | 'error' | 'info') => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      // هر پیام زمان حذف مستقل خودش را دارد
      const timer = window.setTimeout(() => dismissToast(id), TOAST_DURATION);
      toastTimers.current.push(timer);
    },
    [dismissToast],
  );

  useEffect(() => {
    const timers = toastTimers.current;
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);

  const pageForRole = (role: User['role']): PageKey =>
    role === 'admin' ? 'admin-dashboard' : 'dashboard';

  useEffect(() => {
    let cancelled = false;

    api
      .checkSession()
      .then((data) => {
        if (cancelled) return;
        if (data.isloggined && data.user) {
          setCurrentUser(data.user);
          setIsLoggedIn(true);
          setCurrentPage(pageForRole(data.user.role));
        }
      })
      .catch(() => {
        if (!cancelled) setIsLoggedIn(false);
      })
      .finally(() => {
        if (!cancelled) setIsCheckingAuth(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!mobileSidebarOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileSidebarOpen(false);
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [mobileSidebarOpen]);

  const handleLogin = async (username: string, password: string): Promise<boolean> => {
    try {
      const data = await api.login(username, password);
      if (!data.isloggined || !data.user) {
        return false;
      }
      setCurrentUser(data.user);
      setIsLoggedIn(true);
      setCurrentPage(pageForRole(data.user.role));
      return true;
    } catch (error) {
      if (error instanceof ApiError) {
        addToast('خطا در ارتباط با سرور', 'error');
      }
      return false;
    }
  };

  const clearSession = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setUsers([]);
    setLocations([]);
    setReservations([]);
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } finally {
      // حتی اگر تماس با سرور شکست بخورد، از نمایه خارج می‌شویم
      clearSession();
    }
  };

  /** بارگذاری داده‌ها؛ لیست کاربران فقط برای مدیر درخواست می‌شود. */
  const loadData = useCallback(async () => {
    try {
      const isAdmin = currentUser?.role === 'admin';
      const [usersData, locationsData, requestsData] = await Promise.all([
        isAdmin ? api.getUsers() : Promise.resolve<User[]>([]),
        api.getLocations(),
        api.getRequests(),
      ]);
      setUsers(usersData);
      setLocations(locationsData);
      setReservations(requestsData);
    } catch {
      addToast('خطا در دریافت اطلاعات از سرور', 'error');
    }
  }, [addToast, currentUser?.role]);

  useEffect(() => {
    if (isLoggedIn && currentUser) {
      loadData();
    }
  }, [isLoggedIn, currentUser, loadData]);

  const refreshRequests = useCallback(async () => {
    setReservations(await api.getRequests());
  }, []);

  const handleCreateReservation = async (data: {
    userId: string;
    day: number;
    timeSlot: string;
    note: string;
    locationId: string;
    weekOffset: number;
  }): Promise<boolean> => {
    try {
      await api.createRequest(data);
      await refreshRequests();
      addToast('درخواست رزرو با موفقیت ثبت شد', 'success');
      return true;
    } catch (error) {
      if (apiErrorCode(error) === 'slot_taken') {
        addToast('این بازه تأیید و رزرو شده است', 'error');
      } else if (apiErrorCode(error) === 'already_requested') {
        addToast('شما قبلاً برای این بازه درخواست ثبت کرده‌اید', 'error');
      } else {
        addToast('خطا در ثبت درخواست رزرو', 'error');
      }
      return false;
    }
  };

  const handleApproveReservation = async (id: string): Promise<boolean> => {
    try {
      await api.setRequestStatus(id, 'accepted');
      await refreshRequests();
      addToast('درخواست رزرو تأیید شد', 'success');
      return true;
    } catch (error) {
      addToast(
        apiErrorCode(error) === 'slot_taken'
          ? 'این بازه توسط رزرو تأییدشده‌ی دیگری گرفته شده است'
          : 'خطا در تأیید رزرو',
        'error',
      );
      return false;
    }
  };

  const handleRejectReservation = async (id: string): Promise<boolean> => {
    try {
      await api.setRequestStatus(id, 'rejected');
      await refreshRequests();
      addToast('درخواست رزرو رد شد', 'info');
      return true;
    } catch {
      addToast('خطا در رد رزرو', 'error');
      return false;
    }
  };

  const handleUpdateLocation = async (location: Location): Promise<boolean> => {
    try {
      await api.updateLocation(location);
      setLocations(await api.getLocations());
      addToast('اطلاعات فضا به‌روزرسانی شد', 'success');
      return true;
    } catch {
      addToast('خطا در به‌روزرسانی فضا', 'error');
      return false;
    }
  };

  const handleAddUser = async (user: NewUser): Promise<boolean> => {
    try {
      await api.addUser(user);
      setUsers(await api.getUsers());
      addToast('کاربر جدید با موفقیت اضافه شد', 'success');
      return true;
    } catch (error) {
      if (apiErrorCode(error) === 'duplicate_username') {
        addToast('این نام کاربری قبلاً ثبت شده است', 'error');
      } else if (apiErrorCode(error) === 'invalid_input') {
        addToast('نام، نام کاربری و رمز عبور (حداقل ۴ کاراکتر) الزامی است', 'error');
      } else {
        addToast('خطا در افزودن کاربر', 'error');
      }
      return false;
    }
  };

  const handleUpdateUser = async (user: User, password: string): Promise<boolean> => {
    try {
      await api.updateUser(user, password);
      const updated = await api.getUsers();
      setUsers(updated);
      const me = updated.find((u) => u.id === user.id);
      if (me && currentUser?.id === user.id) {
        setCurrentUser(me);
      }
      addToast('اطلاعات کاربر به‌روزرسانی شد', 'success');
      return true;
    } catch (error) {
      if (apiErrorCode(error) === 'duplicate_username') {
        addToast('این نام کاربری قبلاً ثبت شده است', 'error');
      } else if (apiErrorCode(error) === 'cannot_modify_own_role') {
        addToast('نمی‌توانید نقش یا وضعیت حساب خودتان را تغییر دهید', 'error');
      } else {
        addToast('خطا در به‌روزرسانی کاربر', 'error');
      }
      return false;
    }
  };

  const handleDeleteUser = async (id: string): Promise<boolean> => {
    try {
      await api.deleteUser(id);
      setUsers(await api.getUsers());
      addToast('کاربر حذف شد', 'info');
      return true;
    } catch (error) {
      if (apiErrorCode(error) === 'cannot_delete_self') {
        addToast('نمی‌توانید کاربر خودتان را حذف کنید', 'error');
      } else {
        addToast('خطا در حذف کاربر', 'error');
      }
      return false;
    }
  };

  if (isCheckingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50" dir="rtl">
        <Loader2 className="w-6 h-6 animate-spin text-primary-500" />
      </div>
    );
  }

  if (!isLoggedIn || !currentUser) {
    return (
      <>
        <LoginPage onLogin={handleLogin} />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  const pendingCount = reservations.filter((r) => r.status === 'pending').length;

  const renderPage = () => {
    switch (currentPage) {
      case 'calendar':
        return (
          <CalendarPage
            locations={locations}
            reservations={reservations}
            users={users}
            currentUser={currentUser}
            onCreateReservation={handleCreateReservation}
            onToast={addToast}
          />
        );
      case 'dashboard':
        return (
          <UserDashboard
            currentUser={currentUser}
            reservations={reservations}
            onNavigateCalendar={() => setCurrentPage('calendar')}
          />
        );
      case 'admin-dashboard':
        return (
          <AdminDashboard
            reservations={reservations}
            onNavigate={(page) => setCurrentPage(page)}
          />
        );
      case 'locations':
        return (
          <LocationManagement locations={locations} onUpdate={handleUpdateLocation} />
        );
      case 'requests':
        return (
          <RequestManagement
            reservations={reservations}
            onApprove={handleApproveReservation}
            onReject={handleRejectReservation}
          />
        );
      case 'users':
        return (
          <UserManagement
            users={users}
            currentUserId={currentUser.id}
            onAdd={handleAddUser}
            onUpdate={handleUpdateUser}
            onDelete={handleDeleteUser}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50" dir="rtl">
      <Sidebar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        currentUser={currentUser}
        onLogout={handleLogout}
        pendingCount={pendingCount}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />
      <div className="flex-1 overflow-x-hidden flex flex-col">
        {/* Mobile header */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3 flex items-center gap-3 md:hidden">
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label="باز کردن منو"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary-600 text-white flex items-center justify-center">
              <CalendarHeart className="w-4 h-4" />
            </div>
            <span className="text-sm font-bold text-slate-800">سامانه رزرواسیون</span>
          </div>
        </header>
        <main className="flex-1 overflow-x-hidden">{renderPage()}</main>
      </div>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
