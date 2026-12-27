import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Database, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { requestPasswordResetEmail } from '../../services/authService';
import type { PageRoute } from '../../types/civic';
import type { Phase3Translations } from '../../i18n/phase3Translations';
import { validateEmail } from '../../utils/authLogic';

interface ForgotPasswordPageProps {
  t3: Phase3Translations;
  onNavigate: (route: PageRoute) => void;
}

export function ForgotPasswordPage({ t3, onNavigate }: ForgotPasswordPageProps) {
  const { isConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState<'required' | 'invalid' | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setServerError(null);

    const err = validateEmail(email);
    if (err) {
      setFieldError(err);
      return;
    }
    setFieldError(null);
    setSubmitting(true);

    try {
      const res = await requestPasswordResetEmail(email);
      if (!res.ok) {
        setServerError(t3.authErrors[res.errorCode ?? 'generic']);
        return;
      }
      setSent(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-md mx-auto px-4 py-10 sm:py-16">
      <div className="bg-white border border-[#DCE2EA] rounded-xl p-6 sm:p-8 shadow-sm">
        {sent ? (
          <>
            <CheckCircle2 className="w-8 h-8 text-[#047857]" aria-hidden="true" />
            <h1 className="mt-4 text-xl font-bold text-[#0F1E33]">{t3.forgotPassword.successTitle}</h1>
            <p className="mt-2 text-sm text-[#526071] leading-relaxed">
              {t3.forgotPassword.successBody}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="mt-6 w-full min-h-[46px] px-5 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg cursor-pointer"
            >
              {t3.forgotPassword.backToLogin}
            </button>
          </>
        ) : (
          <>
            <h1 className="font-display text-2xl font-extrabold text-[#0F1E33] tracking-tight">
              {t3.forgotPassword.title}
            </h1>
            <p className="mt-2 text-sm text-[#526071] leading-relaxed">
              {t3.forgotPassword.subtitle}
            </p>

            {!isConfigured && (
              <div
                role="status"
                className="mt-5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-xs text-[#78350F] flex items-start gap-2.5"
              >
                <Database className="w-4 h-4 shrink-0 mt-0.5 text-[#B45309]" aria-hidden="true" />
                <span>{t3.unconfiguredBanner.title}</span>
              </div>
            )}

            {serverError && (
              <div
                role="alert"
                className="mt-5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs font-medium text-[#991B1B] flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#B91C1C]" aria-hidden="true" />
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="forgot-email"
                  className="block text-sm font-semibold text-[#0F1E33] mb-1.5"
                >
                  {t3.forgotPassword.emailLabel}
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldError) setFieldError(null);
                  }}
                  aria-invalid={Boolean(fieldError)}
                  className="w-full min-h-[44px] px-3.5 text-sm rounded-lg border border-[#CBD5E1] focus:border-[#0F1E33] bg-white text-[#0F172A] outline-none"
                />
                {fieldError && (
                  <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                    {fieldError === 'required'
                      ? t3.validation.emailRequired
                      : t3.validation.emailInvalid}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting || !isConfigured}
                className="w-full min-h-[48px] px-5 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] disabled:opacity-60 disabled:cursor-not-allowed rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>
                  {submitting ? t3.forgotPassword.submittingBtn : t3.forgotPassword.submitBtn}
                </span>
              </button>
            </form>

            <p className="mt-6 text-center">
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="text-sm font-semibold text-[#0F1E33] hover:underline cursor-pointer"
              >
                {t3.forgotPassword.backToLogin}
              </button>
            </p>
          </>
        )}
      </div>
    </section>
  );
}
