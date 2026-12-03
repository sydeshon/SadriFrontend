import { CalendarHeart, LayoutDashboard, MapPin, Inbox, Users, Settings, LogOut, Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { PageKey, User } from '@/types';

interface SidebarProps {
  currentPage: PageKey;
  onNavigate: (page: PageKey) => void;
  currentUser: User;
  onLogout: () => void;
  pendingCount: number;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const adminNavItems: { key: PageKey; label: string; icon: React.ReactNode }[] = [
  { key: 'admin-dashboard', label: 'داشبورد مدیریت', icon: <LayoutDashboard className="w-5 h-5" /> },
  { key: 'calendar', label: 'تقویم رزرو', icon: <Calendar className="w-5 h-5" /> },
  { key: 'requests', label: 'مدیریت درخواست‌ها', icon: <Inbox className="w-5 h-5" /> },
  { key: 'locations', label: 'مدیریت فضاها', icon: <MapPin className="w-5 h-5" /> },
  { key: 'users', label: 'مدیریت کاربران', icon: <Users className="w-5 h-5" /> },
  { key: 'settings', label: 'تنظیمات', icon: <Settings className="w-5 h-5" /> },
];

const userNavItems: { key: PageKey; label: string; icon: React.ReactNode }[] = [
  { key: 'dashboard', label: 'داشبورد من', icon: <LayoutDashboard className="w-5 h-5" /> },
  { key: 'calendar', label: 'تقویم رزرو', icon: <Calendar className="w-5 h-5" /> },
];

export function Sidebar({
  currentPage,
  onNavigate,
  currentUser,
  onLogout,
  pendingCount,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navItems = currentUser.role === 'admin' ? adminNavItems : userNavItems;

  const handleNavigate = (page: PageKey) => {
    onNavigate(page);
    onCloseMobile();
  };

  const handleLogout = () => {
    onLogout();
    onCloseMobile();
  };

  const labelHideClass = collapsed ? 'md:hidden lg:block' : '';
  const collapsedJustify = collapsed ? 'md:justify-center lg:justify-start' : '';

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-40 md:hidden animate-fade-in"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`
          fixed md:sticky top-0 right-0 h-screen z-50 md:z-auto
          bg-white border-l border-slate-200 flex flex-col shrink-0
          transition-transform duration-300 ease-in-out
          ${mobileOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}
          w-64 ${collapsed ? 'md:w-20 lg:w-64' : 'md:w-64'}
        `}
      >
        {/* Collapse toggle — tablet only (md to lg) */}
        <button
          onClick={onToggleCollapse}
          className="absolute left-0 top-20 -translate-x-1/2 w-8 h-8 rounded-full bg-white border border-slate-200 shadow-sm hidden md:flex lg:hidden items-center justify-center hover:bg-slate-50 transition-colors z-10"
          aria-label={collapsed ? 'باز کردن منو' : 'جمع کردن منو'}
        >
          {collapsed ? <ChevronLeft className="w-4 h-4 text-slate-600" /> : <ChevronRight className="w-4 h-4 text-slate-600" />}
        </button>

        {/* Header */}
        <div className="px-5 py-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-600 text-white flex items-center justify-center shadow-sm shadow-primary-600/30 shrink-0">
              <CalendarHeart className="w-5 h-5" />
            </div>
            <div className={`flex-1 min-w-0 ${labelHideClass}`}>
              <h1 className="text-sm font-bold text-slate-800">سامانه رزرواسیون</h1>
              <p className="text-xs text-slate-400">نسخه ۱.۰</p>
            </div>
            {/* Mobile close button */}
            <button
              onClick={onCloseMobile}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors md:hidden shrink-0"
              aria-label="بستن منو"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto scrollbar-thin">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const isActive = currentPage === item.key;
              return (
                <li key={item.key}>
                  <button
                    onClick={() => handleNavigate(item.key)}
                    title={collapsed ? item.label : undefined}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${collapsedJustify} ${
                      isActive
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'
                    }`}
                  >
                    <span className={`shrink-0 ${isActive ? 'text-primary-600' : 'text-slate-400'}`}>{item.icon}</span>
                    <span className={`flex-1 text-right ${labelHideClass}`}>{item.label}</span>
                    {item.key === 'requests' && pendingCount > 0 && (
                      <span className={`bg-primary-600 text-white text-xs font-bold px-2 py-0.5 rounded-full min-w-[20px] text-center ${collapsed ? 'md:hidden lg:inline-block' : ''}`}>
                        {pendingCount}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="px-3 py-4 border-t border-slate-100">
          <div className={`flex items-center gap-3 px-3 py-2 rounded-xl bg-slate-50 mb-2 ${collapsedJustify}`}>
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
              style={{ backgroundColor: currentUser.color }}
            >
              {currentUser.name.charAt(0)}
            </div>
            <div className={`flex-1 min-w-0 ${labelHideClass}`}>
              <p className="text-sm font-medium text-slate-700 truncate">{currentUser.name}</p>
              <p className="text-xs text-slate-400">
                {currentUser.role === 'admin' ? 'مدیر سیستم' : 'کاربر'}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title={collapsed ? 'خروج از حساب' : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors ${collapsedJustify}`}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span className={`flex-1 text-right ${labelHideClass}`}>خروج از حساب</span>
          </button>
        </div>
      </aside>
    </>
  );
}
