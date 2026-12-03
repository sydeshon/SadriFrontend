import { useState } from 'react';
import { Save, Bell, Shield, Palette, Globe, Clock } from 'lucide-react';

interface AdminSettingsProps {
  onToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export function AdminSettings({ onToast }: AdminSettingsProps) {
  const [notifOnApprove, setNotifOnApprove] = useState(true);
  const [notifOnReject, setNotifOnReject] = useState(true);
  const [notifOnNewRequest, setNotifOnNewRequest] = useState(true);
  const [autoApprove, setAutoApprove] = useState(false);
  const [maxAdvanceDays, setMaxAdvanceDays] = useState(30);
  const [workingDays, setWorkingDays] = useState(6);
  const [timeFormat, setTimeFormat] = useState('24h');

  const handleSave = () => {
    onToast('تنظیمات با موفقیت ذخیره شد', 'success');
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-800">تنظیمات سیستم</h1>
        <p className="text-sm text-slate-500 mt-1">پیکربندی سامانه رزرواسیون</p>
      </div>

      <div className="space-y-6">
        {/* Notifications */}
        <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100">
            <Bell className="w-5 h-5 text-primary-500" />
            <h2 className="text-sm font-semibold text-slate-700">اعلان‌ها</h2>
          </div>
          <div className="p-5 space-y-4">
            <ToggleRow
              label="اعلان درخواست جدید"
              description="هنگام ثبت درخواست رزرو جدید، مدیر مطلع شود"
              value={notifOnNewRequest}
              onChange={setNotifOnNewRequest}
            />
            <ToggleRow
              label="اعلان تأیید رزرو"
              description="کاربر پس از تأیید رزرو خود مطلع شود"
              value={notifOnApprove}
              onChange={setNotifOnApprove}
            />
            <ToggleRow
              label="اعلان رد رزرو"
              description="کاربر پس از رد درخواست خود مطلع شود"
              value={notifOnReject}
              onChange={setNotifOnReject}
            />
          </div>
        </section>

        {/* Reservation rules */}
        <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100">
            <Shield className="w-5 h-5 text-primary-500" />
            <h2 className="text-sm font-semibold text-slate-700">قوانین رزرو</h2>
          </div>
          <div className="p-5 space-y-4">
            <ToggleRow
              label="تأیید خودکار"
              description="درخواست‌های رزرو به‌صورت خودکار تأیید شوند (بدون نیاز به بررسی مدیر)"
              value={autoApprove}
              onChange={setAutoApprove}
            />
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-slate-400" />
                حداکثر رزرو پیشاپیش (روز)
              </label>
              <input
                type="number"
                value={maxAdvanceDays}
                onChange={(e) => setMaxAdvanceDays(parseInt(e.target.value) || 0)}
                className="w-full sm:w-48 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">روزهای کاری در هفته</label>
              <input
                type="range"
                min={1}
                max={7}
                value={workingDays}
                onChange={(e) => setWorkingDays(parseInt(e.target.value))}
                className="w-full max-w-xs accent-primary-600"
              />
              <span className="text-sm text-slate-500 mr-2">{workingDays} روز</span>
            </div>
          </div>
        </section>

        {/* Appearance */}
        <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100">
            <Palette className="w-5 h-5 text-primary-500" />
            <h2 className="text-sm font-semibold text-slate-700">ظاهر و نمایش</h2>
          </div>
          <div className="p-5 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-slate-400" />
                فرمت نمایش ساعت
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setTimeFormat('24h')}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    timeFormat === '24h' ? 'bg-primary-600 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  ۲۴ ساعته
                </button>
                <button
                  onClick={() => setTimeFormat('12h')}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    timeFormat === '12h' ? 'bg-primary-600 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  ۱۲ ساعته
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Save button */}
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium text-sm px-6 py-2.5 rounded-xl transition-colors shadow-sm"
          >
            <Save className="w-4 h-4" />
            ذخیره تنظیمات
          </button>
        </div>
      </div>
    </div>
  );
}

function ToggleRow({
  label,
  description,
  value,
  onChange,
}: {
  label: string;
  description: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex-1">
        <p className="text-sm font-medium text-slate-700">{label}</p>
        <p className="text-xs text-slate-400 mt-0.5">{description}</p>
      </div>
      <button
        onClick={() => onChange(!value)}
        className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
          value ? 'bg-primary-600' : 'bg-slate-200'
        }`}
      >
        <span
          className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-all ${
            value ? 'left-0.5' : 'right-0.5'
          }`}
        />
      </button>
    </div>
  );
}
