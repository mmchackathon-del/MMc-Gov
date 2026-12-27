import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Database, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { registerCitizen, signInWithGoogleOAuth } from '../../services/authService';
import type { PageRoute } from '../../types/civic';
import type { Phase3Translations } from '../../i18n/phase3Translations';
import { validateRegistrationForm, type AuthFormErrors } from '../../utils/authLogic';

interface RegisterPageProps {
  t3: Phase3Translations;
  onNavigate: (route: PageRoute) => void;
}

export function RegisterPage({ t3, onNavigate }: RegisterPageProps) {
  const { isConfigured } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<AuthFormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setServerError(null);

    const errors = validateRegistrationForm({
      fullName,
      email,
      password,
      confirmPassword,
    });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await registerCitizen({ fullName, email, password });
      if (!res.ok || !res.data) {
        const key = res.errorCode ?? 'generic';
        setServerError(t3.authErrors[key]);
        return;
      }

      if (res.data.needsEmailConfirmation) {
        setDone(true);
      } else {
        onNavigate('dashboard');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    if (submitting) return;
    setServerError(null);
    setSubmitting(true);
    try {
      const res = await signInWithGoogleOAuth();
      if (!res.ok) {
        setServerError(t3.authErrors[res.errorCode ?? 'generic']);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <section className="max-w-md mx-auto px-4 py-10 sm:py-16">
        <div className="bg-white border border-[#A7F3D0] rounded-xl p-6 sm:p-8 shadow-sm">
          <CheckCircle2 className="w-8 h-8 text-[#047857]" aria-hidden="true" />
          <h1 className="mt-4 text-xl font-bold text-[#0F1E33]">{t3.register.successTitle}</h1>
          <p className="mt-2 text-sm text-[#526071] leading-relaxed">{t3.register.successBody}</p>
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="mt-6 w-full min-h-[46px] px-5 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg cursor-pointer"
          >
            {t3.register.goToLoginBtn}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-md mx-auto px-4 py-10 sm:py-16">
      <div className="bg-white border border-[#DCE2EA] rounded-xl p-6 sm:p-8 shadow-sm">
        <h1 className="font-display text-2xl font-extrabold text-[#0F1E33] tracking-tight">
          {t3.register.title}
        </h1>
        <p className="mt-2 text-sm text-[#526071] leading-relaxed">{t3.register.subtitle}</p>

        {!isConfigured && (
          <div
            role="status"
            className="mt-5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-xs text-[#78350F] flex items-start gap-2.5"
          >
            <Database className="w-4 h-4 shrink-0 mt-0.5 text-[#B45309]" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-semibold">{t3.unconfiguredBanner.title}</p>
              <p className="leading-relaxed">{t3.unconfiguredBanner.envHint}</p>
            </div>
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
            <label htmlFor="reg-name" className="block text-sm font-semibold text-[#0F1E33] mb-1.5">
              {t3.register.fullNameLabel}
            </label>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (fieldErrors.fullName) setFieldErrors((prev) => ({ ...prev, fullName: undefined }));
              }}
              placeholder={t3.register.fullNamePlaceholder}
              aria-invalid={Boolean(fieldErrors.fullName)}
              className="w-full min-h-[44px] px-3.5 text-sm rounded-lg border border-[#CBD5E1] focus:border-[#0F1E33] bg-white text-[#0F172A] outline-none"
            />
            {fieldErrors.fullName && (
              <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                {fieldErrors.fullName === 'required'
                  ? t3.validation.fullNameRequired
                  : fieldErrors.fullName === 'tooShort'
                    ? t3.validation.fullNameTooShort
                    : t3.validation.fullNameTooLong}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-sm font-semibold text-[#0F1E33] mb-1.5">
              {t3.register.emailLabel}
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }}
              placeholder={t3.register.emailPlaceholder}
              aria-invalid={Boolean(fieldErrors.email)}
              className="w-full min-h-[44px] px-3.5 text-sm rounded-lg border border-[#CBD5E1] focus:border-[#0F1E33] bg-white text-[#0F172A] outline-none"
            />
            {fieldErrors.email && (
              <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                {fieldErrors.email === 'required'
                  ? t3.validation.emailRequired
                  : t3.validation.emailInvalid}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-sm font-semibold text-[#0F1E33] mb-1.5">
              {t3.register.passwordLabel}
            </label>
            <input
              id="reg-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }}
              aria-invalid={Boolean(fieldErrors.password)}
              className="w-full min-h-[44px] px-3.5 text-sm rounded-lg border border-[#CBD5E1] focus:border-[#0F1E33] bg-white text-[#0F172A] outline-none"
            />
            <p className="mt-1 text-xs text-[#64748B]">{t3.register.passwordHint}</p>
            {fieldErrors.password && (
              <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                {fieldErrors.password === 'required'
                  ? t3.validation.passwordRequired
                  : t3.validation.passwordTooShort}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="reg-confirm" className="block text-sm font-semibold text-[#0F1E33] mb-1.5">
              {t3.register.confirmPasswordLabel}
            </label>
            <input
              id="reg-confirm"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (fieldErrors.confirmPassword) {
                  setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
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

          <p className="text-xs text-[#334155] bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg px-3.5 py-2.5 leading-relaxed">
            {t3.register.roleNotice}
          </p>

          <button
            type="submit"
            disabled={submitting || !isConfigured}
            className="w-full min-h-[48px] px-5 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] disabled:opacity-60 disabled:cursor-not-allowed rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span>{submitting ? t3.register.submittingBtn : t3.register.submitBtn}</span>
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-[#E2E8F0]" aria-hidden="true" />
          <span className="text-xs font-medium text-[#64748B]">{t3.register.orDivider}</span>
          <span className="h-px flex-1 bg-[#E2E8F0]" aria-hidden="true" />
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={submitting || !isConfigured}
          className="w-full min-h-[44px] px-4 text-sm font-semibold text-[#0F1E33] bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] disabled:opacity-60 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
        >
          {t3.register.googleBtn}
        </button>

        <p className="mt-6 text-sm text-[#526071] text-center">
          {t3.register.haveAccountPrompt}{' '}
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="font-semibold text-[#0F1E33] hover:underline cursor-pointer"
          >
            {t3.register.loginLink}
          </button>
        </p>
      </div>
    </section>
  );
}
