import { useState, useCallback, useEffect } from 'react';
import { Menu, CalendarHeart } from 'lucide-react';
import { LoginPage } from '@/pages/LoginPage';
import { Sidebar } from '@/components/Sidebar';
import { CalendarPage } from '@/pages/CalendarPage';
import { UserDashboard } from '@/pages/UserDashboard';
import { AdminDashboard } from '@/pages/AdminDashboard';
import { LocationManagement } from '@/pages/LocationManagement';
import { RequestManagement } from '@/pages/RequestManagement';
import { UserManagement } from '@/pages/UserManagement';
import { AdminSettings } from '@/pages/AdminSettings';
import { ToastContainer } from '@/components/Toast';
import type { PageKey, User, Location, Reservation, Toast as ToastType } from '@/types';
import { api } from '@/api';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState<PageKey>('admin-dashboard');
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const [users, setUsers] = useState<User[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [toasts, setToasts] = useState<ToastType[]>([]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const addToast = useCallback((message: string, type: 'success' | 'error' | 'info') => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);


  useEffect(() => {
    const checkLogin = async () => {
        try {
            const response = await fetch('/api/isloggined.php', {
                credentials: 'include'
            });

            const data = await response.json();

            if (data.isloggined && data.user) {
                setCurrentUser(data.user);
                setIsLoggedIn(true);

                setCurrentPage(
                    data.user.role === 'admin'
                        ? 'admin-dashboard'
                        : 'dashboard'
                );
            }
        } catch (error) {
            console.error('Auth check failed:', error);
        } finally {
            setIsCheckingAuth(false);
        }
    };

    checkLogin();
}, []);




  useEffect(() => {
    if (toasts.length === 0) return;
    const timer = setTimeout(() => {
      setToasts((prev) => prev.slice(1));
    }, 3000);
    return () => clearTimeout(timer);
  }, [toasts]);

  useEffect(() => {
    if (!mobileSidebarOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileSidebarOpen(false);
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [mobileSidebarOpen]);

  const handleLogin = async (
    username: string,
    password: string
): Promise<boolean> => {
    try {
        const response = await fetch('/api/login.php', {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: new URLSearchParams({
                username,
                password
            })
        });

        const data = await response.json();

        if (!data.isloggined || !data.user) {
            return false;
        }

        setCurrentUser(data.user);
        setIsLoggedIn(true);

        setCurrentPage(
            data.user.role === 'admin'
                ? 'admin-dashboard'
                : 'dashboard'
        );

        return true;

    } catch (error) {
        console.error('Login failed:', error);
        return false;
    }
};

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // even if the call fails we log out locally
    }
    setIsLoggedIn(false);
    setCurrentUser(null);
    setUsers([]);
    setLocations([]);
    setReservations([]);
  };

  // بارگذاری داده‌های اصلی از بک‌اند بعد از ورود
  const loadData = useCallback(async () => {
    try {
      const [usersData, locationsData, requestsData] = await Promise.all([
        api.getUsers(),
        api.getLocations(),
        api.getRequests(),
      ]);
      setUsers(usersData);
      setLocations(locationsData);
      setReservations(requestsData);
    } catch (error) {
      console.error('Failed to load data:', error);
      addToast('خطا در دریافت اطلاعات از سرور', 'error');
    }
  }, [addToast]);

  useEffect(() => {
    if (isLoggedIn) {
      loadData();
    }
  }, [isLoggedIn, loadData]);

  const handleNavigate = (page: PageKey) => {
    setCurrentPage(page);
  };

  const handleCreateReservation = async (data: {
    userId: string;
    day: number;
    timeSlot: string;
    note: string;
    locationId: string;
    weekOffset: number;
  }) => {
    try {
      await api.createRequest(data);
      setReservations(await api.getRequests());
    } catch (error: any) {
      if (error?.data?.error === 'slot_taken') {
        addToast('این بازه قبلاً رزرو شده است', 'error');
      } else {
        addToast('خطا در ثبت درخواست رزرو', 'error');
      }
    }
  };

  const handleApproveReservation = async (id: string) => {
    try {
      await api.setRequestStatus(id, 'accepted');
      setReservations(await api.getRequests());
    } catch {
      addToast('خطا در تأیید رزرو', 'error');
    }
  };

  const handleRejectReservation = async (id: string) => {
    try {
      await api.setRequestStatus(id, 'rejected');
      setReservations(await api.getRequests());
    } catch {
      addToast('خطا در رد رزرو', 'error');
    }
  };

  const handleUpdateLocation = async (location: Location) => {
    try {
      await api.updateLocation(location);
      setLocations(await api.getLocations());
    } catch {
      addToast('خطا در به‌روزرسانی فضا', 'error');
    }
  };

  const handleAddUser = async (user: Omit<User, 'id' | 'createdAt' | 'reservationCount'>) => {
    try {
      await api.addUser(user);
      setUsers(await api.getUsers());
    } catch (error: any) {
      if (error?.data?.error === 'duplicate_username') {
        addToast('این نام کاربری قبلاً ثبت شده است', 'error');
      } else {
        addToast('خطا در افزودن کاربر', 'error');
      }
    }
  };

  const handleUpdateUser = async (user: User) => {
    try {
      await api.updateUser(user);
      const updated = await api.getUsers();
      setUsers(updated);
      if (currentUser?.id === user.id) {
        setCurrentUser(updated.find((u) => u.id === user.id) ?? user);
      }
    } catch (error: any) {
      if (error?.data?.error === 'duplicate_username') {
        addToast('این نام کاربری قبلاً ثبت شده است', 'error');
      } else {
        addToast('خطا در به‌روزرسانی کاربر', 'error');
      }
    }
  };

  const handleDeleteUser = async (id: string) => {
    try {
      await api.deleteUser(id);
      setUsers(await api.getUsers());
    } catch (error: any) {
      if (error?.data?.error === 'cannot_delete_self') {
        addToast('نمی‌توانید کاربر خودتان را حذف کنید', 'error');
      } else {
        addToast('خطا در حذف کاربر', 'error');
      }
    }
  };

  if (isCheckingAuth) {
    return null;
}

if (!isLoggedIn || !currentUser) {
    return (
        <>
            <LoginPage onLogin={handleLogin} />
            <ToastContainer
                toasts={toasts}
                onDismiss={dismissToast}
            />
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
            users={users}
            locations={locations}
            onNavigate={(page) => setCurrentPage(page)}
          />
        );
      case 'locations':
        return (
          <LocationManagement
            locations={locations}
            onUpdate={handleUpdateLocation}
            onToast={addToast}
          />
        );
      case 'requests':
        return (
          <RequestManagement
            reservations={reservations}
            users={users}
            onApprove={handleApproveReservation}
            onReject={handleRejectReservation}
            onToast={addToast}
          />
        );
      case 'users':
        return (
          <UserManagement
            users={users}
            onAdd={handleAddUser}
            onUpdate={handleUpdateUser}
            onDelete={handleDeleteUser}
            onToast={addToast}
          />
        );
      case 'settings':
        return <AdminSettings onToast={addToast} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50" dir="rtl">
      <Sidebar
        currentPage={currentPage}
        onNavigate={handleNavigate}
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
        <main className="flex-1 overflow-x-hidden">
          {renderPage()}
        </main>
      </div>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
