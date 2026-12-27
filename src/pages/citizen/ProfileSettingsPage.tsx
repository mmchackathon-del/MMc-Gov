import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { updateProfileSafeFields } from '../../services/authService';
import type { PageRoute } from '../../types/civic';
import type { Phase3Translations } from '../../i18n/phase3Translations';
import {
  getDefaultRouteForRole,
  validateProfileEditForm,
  type AuthFormErrors,
} from '../../utils/authLogic';

interface ProfileSettingsPageProps {
  t3: Phase3Translations;
  onNavigate: (route: PageRoute) => void;
}

export function ProfileSettingsPage({ t3, onNavigate }: ProfileSettingsPageProps) {
  const { profile, role, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [errors, setErrors] = useState<AuthFormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving || !profile) return;
    setServerError(null);
    setSaved(false);

    const validation = validateProfileEditForm({ fullName, phone });
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    setErrors({});
    setSaving(true);

    try {
      const res = await updateProfileSafeFields(profile.id, { fullName, phone });
      if (!res.ok) {
        setServerError(t3.profile.saveFailed);
        return;
      }
      await refreshProfile();
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="max-w-2xl mx-auto px-4 py-8 sm:py-10">
      <button
        type="button"
        onClick={() => onNavigate(getDefaultRouteForRole(role))}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#334155] hover:text-[#0F1E33] mb-4 cursor-pointer min-h-[36px]"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>{t3.profile.backBtn}</span>
      </button>

      <div className="bg-white border border-[#DCE2EA] rounded-xl p-6 sm:p-8 shadow-sm">
        <h1 className="font-display text-2xl font-extrabold text-[#0F1E33] tracking-tight">
          {t3.profile.title}
        </h1>
        <p className="mt-1.5 text-sm text-[#526071]">{t3.profile.subtitle}</p>

        {saved && (
          <div
            role="status"
            className="mt-5 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] p-3 text-xs font-semibold text-[#065F46] flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t3.profile.savedMessage}</span>
          </div>
        )}

        {serverError && (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs font-medium text-[#991B1B] flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label htmlFor="prof-name" className="block text-sm font-semibold text-[#0F1E33] mb-1.5">
              {t3.profile.fullNameLabel}
            </label>
            <input
              id="prof-name"
              type="text"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
              }}
              aria-invalid={Boolean(errors.fullName)}
              className="w-full min-h-[44px] px-3.5 text-sm rounded-lg border border-[#CBD5E1] focus:border-[#0F1E33] bg-white text-[#0F172A] outline-none"
            />
            {errors.fullName && (
              <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                {errors.fullName === 'required'
                  ? t3.validation.fullNameRequired
                  : errors.fullName === 'tooShort'
                    ? t3.validation.fullNameTooShort
                    : t3.validation.fullNameTooLong}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="prof-email" className="block text-sm font-semibold text-[#0F1E33] mb-1.5">
              {t3.profile.emailLabel}
            </label>
            <input
              id="prof-email"
              type="email"
              readOnly
              value={profile?.email ?? ''}
              className="w-full min-h-[44px] px-3.5 text-sm rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#526071]"
            />
            <p className="mt-1 text-xs text-[#64748B]">{t3.profile.emailReadonlyNote}</p>
          </div>

          <div>
            <label htmlFor="prof-phone" className="block text-sm font-semibold text-[#0F1E33] mb-1.5">
              {t3.profile.phoneLabel}
            </label>
            <input
              id="prof-phone"
              type="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
              }}
              placeholder={t3.profile.phonePlaceholder}
              aria-invalid={Boolean(errors.phone)}
              className="w-full min-h-[44px] px-3.5 text-sm rounded-lg border border-[#CBD5E1] focus:border-[#0F1E33] bg-white text-[#0F172A] outline-none"
            />
            {errors.phone && (
              <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                {t3.validation.phoneInvalid}
              </p>
            )}
          </div>

          <div className="rounded-lg border border-[#DCE2EA] bg-[#F8FAFC] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-[#526071]">{t3.profile.roleLabel}</p>
              <p className="mt-0.5 font-bold text-[#0F1E33]">{t3.roles[profile?.role ?? 'citizen']}</p>
              <p className="mt-1 text-[11px] text-[#64748B]">{t3.profile.roleReadonlyNote}</p>
            </div>
            {profile?.role === 'officer' && (
              <div>
                <p className="text-[#526071]">{t3.profile.assignedWardLabel}</p>
                <p className="mt-0.5 font-semibold text-[#0F1E33]">
                  {profile.assigned_ward ? `Ward ${profile.assigned_ward}` : '—'}
                </p>
                {profile.department && (
                  <p className="mt-1 text-[#334155]">
                    {t3.profile.departmentLabel}: {profile.department}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[46px] px-6 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] disabled:opacity-60 rounded-lg inline-flex items-center gap-2 cursor-pointer"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>{saving ? t3.profile.savingBtn : t3.profile.saveBtn}</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
