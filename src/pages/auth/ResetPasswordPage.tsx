import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { updateAccountPassword } from '../../services/authService';
import type { PageRoute } from '../../types/civic';
import type { Phase3Translations } from '../../i18n/phase3Translations';
import {
  getDefaultRouteForRole,
  validatePasswordResetForm,
  type AuthFormErrors,
} from '../../utils/authLogic';

interface ResetPasswordPageProps {
  t3: Phase3Translations;
  onNavigate: (route: PageRoute) => void;
}

export function ResetPasswordPage({ t3, onNavigate }: ResetPasswordPageProps) {
  const { isConfigured, role, clearPasswordRecovery } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<AuthFormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [updated, setUpdated] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setServerError(null);

    const errors = validatePasswordResetForm(password, confirmPassword);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await updateAccountPassword(password);
      if (!res.ok) {
        setServerError(t3.authErrors[res.errorCode ?? 'generic']);
        return;
      }
      clearPasswordRecovery();
      setUpdated(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-md mx-auto px-4 py-10 sm:py-16">
      <div className="bg-white border border-[#DCE2EA] rounded-xl p-6 sm:p-8 shadow-sm">
        {updated ? (
          <>
            <CheckCircle2 className="w-8 h-8 text-[#047857]" aria-hidden="true" />
            <h1 className="mt-4 text-xl font-bold text-[#0F1E33]">{t3.resetPassword.successTitle}</h1>
            <p className="mt-2 text-sm text-[#526071] leading-relaxed">
              {t3.resetPassword.successBody}
            </p>
            <button
              type="button"
              onClick={() => onNavigate(role === 'guest' ? 'login' : getDefaultRouteForRole(role))}
              className="mt-6 w-full min-h-[46px] px-5 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg cursor-pointer"
            >
              {t3.resetPassword.goToDashboard}
            </button>
          </>
        ) : (
          <>
            <h1 className="font-display text-2xl font-extrabold text-[#0F1E33] tracking-tight">
              {t3.resetPassword.title}
            </h1>
            <p className="mt-2 text-sm text-[#526071] leading-relaxed">
              {t3.resetPassword.subtitle}
            </p>

            <p className="mt-4 text-xs text-[#526071] bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg px-3.5 py-2.5">
              {t3.resetPassword.invalidSessionNote}
            </p>

            {serverError && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs font-medium text-[#991B1B] flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#B91C1C]" aria-hidden="true" />
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="reset-new-pw"
                  className="block text-sm font-semibold text-[#0F1E33] mb-1.5"
                >
                  {t3.resetPassword.newPasswordLabel}
                </label>
                <input
                  id="reset-new-pw"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
                  }}
                  aria-invalid={Boolean(fieldErrors.password)}
                  className="w-full min-h-[44px] px-3.5 text-sm rounded-lg border border-[#CBD5E1] focus:border-[#0F1E33] bg-white text-[#0F172A] outline-none"
                />
                {fieldErrors.password && (
                  <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                    {fieldErrors.password === 'required'
                      ? t3.validation.passwordRequired
                      : t3.validation.passwordTooShort}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reset-confirm-pw"
                  className="block text-sm font-semibold text-[#0F1E33] mb-1.5"
                >
                  {t3.resetPassword.confirmPasswordLabel}
                </label>
                <input
                  id="reset-confirm-pw"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (fieldErrors.confirmPassword) {
                      setFieldErrors((p) => ({ ...p, confirmPassword: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(fieldErrors.confirmPassword)}
                  className="w-full min-h-[44px] px-3.5 text-sm rounded-lg border border-[#CBD5E1] focus:border-[#0F1E33] bg-white text-[#0F172A] outline-none"
                />
                {fieldErrors.confirmPassword && (
                  <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                    {t3.validation.passwordMismatch}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting || !isConfigured}
                className="w-full min-h-[48px] px-5 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] disabled:opacity-60 disabled:cursor-not-allowed rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>{submitting ? t3.resetPassword.submittingBtn : t3.resetPassword.submitBtn}</span>
              </button>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
