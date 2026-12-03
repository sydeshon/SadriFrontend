import { useState } from 'react';
import { UserPlus, Edit2, Trash2, Search, Users as UsersIcon, X } from 'lucide-react';
import type { User } from '@/types';
import { USER_COLORS } from '@/types';
import { Modal } from '@/components/Modal';

interface UserManagementProps {
  users: User[];
  onAdd: (user: Omit<User, 'id' | 'createdAt' | 'reservationCount'>) => void;
  onUpdate: (user: User) => void;
  onDelete: (id: string) => void;
  onToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export function UserManagement({ users, onAdd, onUpdate, onDelete, onToast }: UserManagementProps) {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<User | null>(null);

  // form state
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [color, setColor] = useState(USER_COLORS[0]);
  const [role, setRole] = useState<'admin' | 'user'>('user');
  const [active, setActive] = useState(true);

  const filtered = users.filter((u) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q);
  });

  const openAdd = () => {
    setEditingUser(null);
    setName('');
    setUsername('');
    setPassword('');
    setColor(USER_COLORS[users.length % USER_COLORS.length]);
    setRole('user');
    setActive(true);
    setModalOpen(true);
  };

  const openEdit = (u: User) => {
    setEditingUser(u);
    setName(u.name);
    setUsername(u.username);
    setPassword(u.password);
    setColor(u.color);
    setRole(u.role);
    setActive(u.active);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !username.trim() || !password.trim()) {
      onToast('لطفاً تمام فیلدها را پر کنید', 'error');
      return;
    }
    if (editingUser) {
      onUpdate({ ...editingUser, name, username, password, color, role, active });
      onToast('اطلاعات کاربر به‌روزرسانی شد', 'success');
    } else {
      if (users.length >= 50) {
        onToast('به محدودیت ۵۰ کاربر رسیده‌اید', 'error');
        return;
      }
      onAdd({ name, username, password, color, role, active });
      onToast('کاربر جدید با موفقیت اضافه شد', 'success');
    }
    setModalOpen(false);
  };

  const handleDelete = () => {
    if (deleteConfirm) {
      onDelete(deleteConfirm.id);
      onToast('کاربر حذف شد', 'info');
      setDeleteConfirm(null);
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-800">مدیریت کاربران</h1>
          <p className="text-sm text-slate-500 mt-1 flex items-center gap-1.5">
            <UsersIcon className="w-4 h-4" />
            {users.length} از ۵۰ کاربر ثبت شده
          </p>
        </div>
        <button
          onClick={openAdd}
          disabled={users.length >= 50}
          className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 disabled:bg-slate-300 text-white font-medium text-sm px-4 py-2.5 rounded-xl transition-colors shadow-sm"
        >
          <UserPlus className="w-4 h-4" />
          افزودن کاربر
        </button>
      </div>

      {/* User limit bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-slate-500">سقف کاربران</span>
          <span className="text-xs text-slate-400">{users.length} / 50</span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary-500 rounded-full transition-all"
            style={{ width: `${(users.length / 50) * 100}%` }}
          />
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="جستجو بر اساس نام یا نام کاربری..."
          className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 bg-white"
        />
      </div>

      {/* Users table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="text-right text-xs font-medium text-slate-400 px-5 py-3">کاربر</th>
                <th className="text-right text-xs font-medium text-slate-400 px-5 py-3">نام کاربری</th>
                <th className="text-right text-xs font-medium text-slate-400 px-5 py-3">نقش</th>
                <th className="text-right text-xs font-medium text-slate-400 px-5 py-3">رنگ</th>
                <th className="text-right text-xs font-medium text-slate-400 px-5 py-3">رزروها</th>
                <th className="text-right text-xs font-medium text-slate-400 px-5 py-3">وضعیت</th>
                <th className="text-center text-xs font-medium text-slate-400 px-5 py-3">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id} className="border-b border-slate-50 last:border-b-0 hover:bg-slate-50/30 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                        style={{ backgroundColor: u.color }}
                      >
                        {u.name.charAt(0)}
                      </span>
                      <span className="text-sm font-medium text-slate-700">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="text-sm text-slate-500 font-mono">{u.username}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                      u.role === 'admin' ? 'bg-primary-50 text-primary-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {u.role === 'admin' ? 'مدیر' : 'کاربر'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className="inline-block w-5 h-5 rounded-full border-2 border-white shadow-sm"
                      style={{ backgroundColor: u.color }}
                    />
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="text-sm text-slate-600">{u.reservationCount}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full ${
                      u.active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${u.active ? 'bg-green-500' : 'bg-slate-400'}`} />
                      {u.active ? 'فعال' : 'غیرفعال'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => openEdit(u)}
                        className="p-2 rounded-lg text-slate-400 hover:bg-slate-50 hover:text-primary-600 transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(u)}
                        className="p-2 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingUser ? 'ویرایش کاربر' : 'افزودن کاربر جدید'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">نام و نام خانوادگی</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: علی رضایی"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">نام کاربری</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="مثال: ali"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 font-mono"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">رمز عبور</label>
            <input
              type="text"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="رمز عبور"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">رنگ کاربر</label>
            <div className="flex flex-wrap gap-2">
              {USER_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-full transition-all ${
                    color === c ? 'ring-2 ring-offset-2 ring-slate-400 scale-110' : ''
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">نقش</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as 'admin' | 'user')}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 bg-white"
              >
                <option value="user">کاربر</option>
                <option value="admin">مدیر</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">وضعیت</label>
              <select
                value={active ? 'active' : 'inactive'}
                onChange={(e) => setActive(e.target.value === 'active')}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 bg-white"
              >
                <option value="active">فعال</option>
                <option value="inactive">غیرفعال</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-primary-600 text-white font-medium text-sm hover:bg-primary-700 transition-colors"
            >
              {editingUser ? 'ذخیره تغییرات' : 'افزودن کاربر'}
            </button>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-medium text-sm hover:bg-slate-50 transition-colors"
            >
              انصراف
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      <Modal
        open={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="حذف کاربر"
        maxWidth="max-w-sm"
      >
        <p className="text-sm text-slate-600 mb-5">
          آیا از حذف کاربر «{deleteConfirm?.name}» اطمینان دارید؟ این عملیات قابل بازگشت نیست.
        </p>
        <div className="flex gap-3">
          <button
            onClick={handleDelete}
            className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-medium text-sm transition-colors"
          >
            حذف کن
          </button>
          <button
            onClick={() => setDeleteConfirm(null)}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-medium text-sm hover:bg-slate-50 transition-colors"
          >
            انصراف
          </button>
        </div>
      </Modal>
    </div>
  );
}
