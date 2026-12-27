import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Pencil } from 'lucide-react';
import { createDepartment, updateDepartment } from '../../services/managementService';
import type { Language } from '../../types/civic';
import type { DepartmentRecord } from '../../types/phase4';
import type { Phase4Translations } from '../../i18n/phase4Translations';
import { validateDepartmentForm } from '../../utils/managementLogic';

interface AdminDepartmentsTabProps {
  lang: Language;
  t4: Phase4Translations;
  departments: DepartmentRecord[];
  onChanged: () => void;
}

export function AdminDepartmentsTab({
  lang,
  t4,
  departments,
  onChanged,
}: AdminDepartmentsTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nameEn, setNameEn] = useState('');
  const [nameNe, setNameNe] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setNameEn('');
    setNameNe('');
    setDescription('');
  };

  const handleEdit = (dept: DepartmentRecord) => {
    setEditingId(dept.id);
    setNameEn(dept.name_en);
    setNameNe(dept.name_ne);
    setDescription(dept.description ?? '');
    setFeedback(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setFeedback(null);

    const errs = validateDepartmentForm({ nameEn, nameNe, description });
    if (Object.keys(errs).length > 0) {
      setFeedback({ type: 'err', text: t4.errors.validation });
      return;
    }

    setSaving(true);
    try {
      const res = editingId
        ? await updateDepartment(editingId, { nameEn, nameNe, description })
        : await createDepartment({ nameEn, nameNe, description });
      if (!res.ok) {
        setFeedback({ type: 'err', text: t4.errors[res.errorCode ?? 'generic'] });
        return;
      }
      resetForm();
      setFeedback({ type: 'ok', text: t4.admin.departments.savedSuccess });
      onChanged();
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (dept: DepartmentRecord) => {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await updateDepartment(dept.id, { isActive: !dept.is_active });
      if (!res.ok) {
        setFeedback({ type: 'err', text: t4.errors[res.errorCode ?? 'generic'] });
        return;
      }
      onChanged();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-[#0F1E33]">{t4.admin.departments.heading}</h2>
        <p className="text-sm text-[#526071]">{t4.admin.departments.subtitle}</p>
        <p className="mt-2 text-xs text-[#78350F] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-3 py-2">
          {t4.admin.departments.disclaimer}
        </p>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'err' ? 'alert' : 'status'}
          className={`rounded-lg border p-3 text-xs font-semibold flex items-center gap-2 ${
            feedback.type === 'ok'
              ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]'
              : 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#DCE2EA] rounded-xl p-5 space-y-4"
      >
        <h3 className="text-base font-bold text-[#0F1E33]">
          {editingId ? t4.admin.departments.editBtn : t4.admin.departments.createHeading}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="dept-en" className="block text-xs font-semibold text-[#334155] mb-1">
              {t4.admin.departments.nameEnLabel}
            </label>
            <input
              id="dept-en"
              type="text"
              required
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              className="w-full min-h-[42px] px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
            />
          </div>
          <div>
            <label htmlFor="dept-ne" className="block text-xs font-semibold text-[#334155] mb-1">
              {t4.admin.departments.nameNeLabel}
            </label>
            <input
              id="dept-ne"
              type="text"
              required
              value={nameNe}
              onChange={(e) => setNameNe(e.target.value)}
              className="w-full min-h-[42px] px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="dept-desc" className="block text-xs font-semibold text-[#334155] mb-1">
              {t4.admin.departments.descriptionLabel}
            </label>
            <input
              id="dept-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full min-h-[42px] px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={saving}
            className="min-h-[42px] px-4 text-xs font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] disabled:opacity-60 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
            <span>
              {editingId ? t4.admin.departments.saveBtn : t4.admin.departments.createBtn}
            </span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="min-h-[42px] px-4 text-xs font-semibold text-[#334155] border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-lg cursor-pointer"
            >
              {t4.admin.departments.cancelBtn}
            </button>
          )}
        </div>
      </form>

      {departments.length === 0 ? (
        <div className="bg-white border border-[#DCE2EA] rounded-xl p-8 text-center text-sm text-[#526071]">
          {t4.admin.departments.emptyList}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {departments.map((d) => (
            <article
              key={d.id}
              className="bg-white border border-[#DCE2EA] rounded-xl p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#0F1E33]">
                      {lang === 'ne' ? d.name_ne : d.name_en}
                    </h3>
                    <p className="text-xs text-[#64748B]">
                      {lang === 'ne' ? d.name_en : d.name_ne}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 text-[11px] font-semibold rounded border whitespace-nowrap ${
                      d.is_active
                        ? 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]'
                        : 'bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]'
                    }`}
                  >
                    {d.is_active ? t4.admin.departments.activeLabel : t4.admin.departments.inactiveLabel}
                  </span>
                </div>
                {d.description && (
                  <p className="mt-2 text-xs text-[#526071] leading-relaxed">{d.description}</p>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-[#EEF2F6]">
                <button
                  type="button"
                  onClick={() => handleEdit(d)}
                  className="min-h-[36px] px-3 text-xs font-semibold text-[#0F1E33] border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-lg inline-flex items-center gap-1 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t4.admin.departments.editBtn}</span>
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleToggleActive(d)}
                  className="min-h-[36px] px-3 text-xs font-semibold text-[#334155] border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-lg cursor-pointer"
                >
                  {d.is_active ? t4.admin.departments.deactivateBtn : t4.admin.departments.activateBtn}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
