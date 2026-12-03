import { useState } from 'react';
import { Users, Edit2, Save, X, Building } from 'lucide-react';
import type { Location } from '@/types';

interface LocationManagementProps {
  locations: Location[];
  /** نتیجه در App و به‌صورت Toast از روی پاسخ واقعی سرور اعلام می‌شود. */
  onUpdate: (location: Location) => Promise<boolean>;
}

export function LocationManagement({ locations, onUpdate }: LocationManagementProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editCapacity, setEditCapacity] = useState(0);
  const [editFacilities, setEditFacilities] = useState<string[]>([]);
  const [editDescription, setEditDescription] = useState('');
  const [facilityInput, setFacilityInput] = useState('');
  const [validationError, setValidationError] = useState('');

  const startEdit = (loc: Location) => {
    setEditingId(loc.id);
    setEditName(loc.name);
    setEditCapacity(loc.capacity);
    setEditFacilities([...loc.facilities]);
    setEditDescription(loc.description);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFacilityInput('');
    setValidationError('');
  };

  const saveEdit = async () => {
    const loc = locations.find((l) => l.id === editingId);
    if (!loc) return;

    const name = editName.trim();
    const description = editDescription.trim();
    if (!name) {
      setValidationError('نام فضا نمی‌تواند خالی باشد');
      return;
    }
    if (!Number.isFinite(editCapacity) || editCapacity < 1) {
      setValidationError('ظرفیت باید دست‌کم ۱ نفر باشد');
      return;
    }

    setValidationError('');
    const saved = await onUpdate({ ...loc, name, capacity: editCapacity, facilities: editFacilities, description });
    if (saved) {
      cancelEdit();
    }
  };

  const addFacility = () => {
    const trimmed = facilityInput.trim();
    if (trimmed && !editFacilities.includes(trimmed)) {
      setEditFacilities([...editFacilities, trimmed]);
      setFacilityInput('');
    }
  };

  const removeFacility = (f: string) => {
    setEditFacilities(editFacilities.filter((x) => x !== f));
  };

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-800">مدیریت فضاها</h1>
        <p className="text-sm text-slate-500 mt-1">ویرایش اطلاعات و امکانات {locations.length} فضای رزرو</p>
      </div>

      {locations.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <p className="text-sm text-slate-400">هنوز فضایی تعریف نشده است</p>
        </div>
      ) : (
      <div className="grid sm:grid-cols-2 gap-4">
        {locations.map((loc) => {
          const isEditing = editingId === loc.id;
          return (
            <div key={loc.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center">
                      <Building className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-800">{loc.name}</h3>
                      <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                        <Users className="w-3.5 h-3.5" /> ظرفیت: {loc.capacity} نفر
                      </p>
                    </div>
                  </div>
                  {!isEditing && (
                    <button
                      onClick={() => startEdit(loc)}
                      className="p-2 rounded-lg text-slate-400 hover:bg-slate-50 hover:text-primary-600 transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {!isEditing ? (
                  <>
                    <p className="text-xs text-slate-500 mb-3 leading-relaxed">{loc.description}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {loc.facilities.map((f) => (
                        <span key={f} className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-md">{f}</span>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="space-y-3 animate-fade-in">
                    {validationError && (
                      <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                        {validationError}
                      </p>
                    )}
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">نام فضا</label>
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">ظرفیت (نفر)</label>
                      <input
                        type="number"
                        min={1}
                        value={editCapacity}
                        onChange={(e) => setEditCapacity(parseInt(e.target.value, 10) || 0)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">توضیحات</label>
                      <textarea
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        rows={2}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">امکانات</label>
                      <div className="flex gap-2 mb-2">
                        <input
                          type="text"
                          value={facilityInput}
                          onChange={(e) => setFacilityInput(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addFacility(); } }}
                          placeholder="افزودن امکان..."
                          className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                        />
                        <button
                          onClick={addFacility}
                          className="px-3 py-1.5 rounded-lg bg-primary-50 text-primary-600 text-sm font-medium hover:bg-primary-100 transition-colors"
                        >
                          افزودن
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {editFacilities.map((f) => (
                          <span key={f} className="inline-flex items-center gap-1 text-xs bg-primary-50 text-primary-700 px-2 py-1 rounded-md">
                            {f}
                            <button onClick={() => removeFacility(f)} className="hover:text-primary-900">
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={saveEdit}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition-colors"
                      >
                        <Save className="w-4 h-4" /> ذخیره
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="flex-1 py-2 rounded-lg border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition-colors"
                      >
                        انصراف
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
}
