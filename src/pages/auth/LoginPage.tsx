import { useState, type FormEvent } from 'react';
import { AlertCircle, Database, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  fetchUserProfile,
  signInWithEmailPassword,
  signInWithGoogleOAuth,
  signOutAccount,
} from '../../services/authService';
import type { PageRoute } from '../../types/civic';
import type { Phase3Translations } from '../../i18n/phase3Translations';
import {
  getDefaultRouteForRole,
  validateLoginForm,
  type AuthFormErrors,
} from '../../utils/authLogic';

interface LoginPageProps {
  t3: Phase3Translations;
  onNavigate: (route: PageRoute) => void;
}

export function LoginPage({ t3, onNavigate }: LoginPageProps) {
  const { isConfigured, status } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<AuthFormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setServerError(null);

    const errors = validateLoginForm(email, password);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await signInWithEmailPassword(email, password);
      if (!res.ok || !res.data) {
        const key = res.errorCode ?? 'generic';
        setServerError(t3.authErrors[key]);
        return;
      }

      // Immediately resolve role strictly from the database profile row
      const profileRes = await fetchUserProfile(res.data.userId);
      if (!profileRes.ok || !profileRes.data) {
        const key = profileRes.errorCode ?? 'profile_missing';
        setServerError(t3.authErrors[key]);
        return;
      }

      if (profileRes.data.account_status && profileRes.data.account_status !== 'active') {
        await signOutAccount();
        setServerError(t3.authErrors.account_inactive);
        return;
      }

      onNavigate(getDefaultRouteForRole(profileRes.data.role));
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
        const key = res.errorCode ?? 'generic';
        setServerError(t3.authErrors[key]);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-md mx-auto px-4 py-10 sm:py-16">
      <div className="bg-white border border-[#DCE2EA] rounded-xl p-6 sm:p-8 shadow-sm">
        <h1 className="font-display text-2xl font-extrabold text-[#0F1E33] tracking-tight">
          {t3.login.title}
        </h1>
        <p className="mt-2 text-sm text-[#526071] leading-relaxed">{t3.login.subtitle}</p>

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

        {status === 'session_expired' && (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs font-medium text-[#78350F]"
          >
            {t3.authErrors.session_expired}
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
            <label htmlFor="login-email" className="block text-sm font-semibold text-[#0F1E33] mb-1.5">
              {t3.login.emailLabel}
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }}
              placeholder={t3.login.emailPlaceholder}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'login-email-err' : undefined}
              className="w-full min-h-[44px] px-3.5 text-sm rounded-lg border border-[#CBD5E1] focus:border-[#0F1E33] bg-white text-[#0F172A] outline-none"
            />
            {fieldErrors.email && (
              <p id="login-email-err" role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                {fieldErrors.email === 'required'
                  ? t3.validation.emailRequired
                  : t3.validation.emailInvalid}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label htmlFor="login-password" className="text-sm font-semibold text-[#0F1E33]">
                {t3.login.passwordLabel}
              </label>
              <button
                type="button"
                onClick={() => onNavigate('forgot-password')}
                className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                {t3.login.forgotLink}
              </button>
            </div>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }}
              placeholder={t3.login.passwordPlaceholder}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? 'login-password-err' : undefined}
              className="w-full min-h-[44px] px-3.5 text-sm rounded-lg border border-[#CBD5E1] focus:border-[#0F1E33] bg-white text-[#0F172A] outline-none"
            />
            {fieldErrors.password && (
              <p id="login-password-err" role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                {t3.validation.passwordRequired}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting || !isConfigured}
            className="w-full min-h-[48px] px-5 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] disabled:opacity-60 disabled:cursor-not-allowed rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span>{submitting ? t3.login.submittingBtn : t3.login.submitBtn}</span>
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-[#E2E8F0]" aria-hidden="true" />
          <span className="text-xs font-medium text-[#64748B]">{t3.login.orDivider}</span>
          <span className="h-px flex-1 bg-[#E2E8F0]" aria-hidden="true" />
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={submitting || !isConfigured}
          className="w-full min-h-[44px] px-4 text-sm font-semibold text-[#0F1E33] bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] disabled:opacity-60 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
        >
          {t3.login.googleBtn}
        </button>

        <p className="mt-6 text-sm text-[#526071] text-center">
          {t3.login.noAccountPrompt}{' '}
          <button
            type="button"
            onClick={() => onNavigate('register')}
            className="font-semibold text-[#0F1E33] hover:underline cursor-pointer"
          >
            {t3.login.registerLink}
          </button>
        </p>

        <p className="mt-4 pt-4 border-t border-[#EEF2F6] text-xs text-[#64748B] text-center leading-relaxed">
          {t3.login.guestNote}
        </p>
      </div>
    </section>
  );
}
