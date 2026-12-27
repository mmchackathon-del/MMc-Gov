import type { ReactNode } from 'react';
import { AlertTriangle, Database, Loader2, Lock, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { PageRoute } from '../../types/civic';
import type { Phase3Translations } from '../../i18n/phase3Translations';
import { canAccessRoute, getDefaultRouteForRole } from '../../utils/authLogic';

interface ProtectedRouteProps {
  route: PageRoute;
  t3: Phase3Translations;
  onNavigate: (route: PageRoute) => void;
  children: ReactNode;
}

export function ProtectedRoute({ route, t3, onNavigate, children }: ProtectedRouteProps) {
  const { status, role, errorCode, refreshProfile, logout } = useAuth();

  if (status === 'loading') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center" role="status" aria-live="polite">
        <Loader2 className="w-7 h-7 animate-spin text-[#0F1E33] mx-auto" aria-hidden="true" />
        <p className="mt-3 text-sm font-medium text-[#526071]">{t3.guard.loadingText}</p>
      </div>
    );
  }

  if (status === 'unconfigured') {
    return (
      <section className="max-w-xl mx-auto px-4 py-12 sm:py-16">
        <div className="bg-white border border-[#DCE2EA] rounded-xl p-6 sm:p-8 shadow-sm">
          <div className="w-11 h-11 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] flex items-center justify-center">
            <Database className="w-5 h-5 text-[#B45309]" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-[#0F1E33]">{t3.unconfiguredBanner.title}</h1>
          <p className="mt-2 text-sm text-[#526071] leading-relaxed">{t3.unconfiguredBanner.body}</p>
          <p className="mt-4 text-xs font-mono text-[#334155] bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg p-3 leading-relaxed">
            {t3.unconfiguredBanner.envHint}
          </p>
          <div className="mt-6">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="min-h-[44px] px-5 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg cursor-pointer"
            >
              {t3.unconfiguredBanner.backHome}
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (status === 'session_expired') {
    return (
      <section className="max-w-xl mx-auto px-4 py-12 sm:py-16">
        <div className="bg-white border border-[#FDE68A] rounded-xl p-6 sm:p-8 shadow-sm">
          <AlertTriangle className="w-7 h-7 text-[#B45309]" aria-hidden="true" />
          <h1 className="mt-4 text-xl font-bold text-[#0F1E33]">{t3.guard.sessionExpiredTitle}</h1>
          <p className="mt-2 text-sm text-[#526071] leading-relaxed">{t3.guard.sessionExpiredBody}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={async () => {
                await logout();
                onNavigate('login');
              }}
              className="min-h-[44px] px-5 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg cursor-pointer"
            >
              {t3.guard.signInBtn}
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (status === 'profile_error') {
    const detailKey =
      errorCode === 'profile_missing' ||
      errorCode === 'profile_invalid' ||
      errorCode === 'account_inactive' ||
      errorCode === 'network_error'
        ? errorCode
        : 'generic';
    return (
      <section className="max-w-xl mx-auto px-4 py-12 sm:py-16">
        <div className="bg-white border border-[#FECACA] rounded-xl p-6 sm:p-8 shadow-sm">
          <ShieldAlert className="w-7 h-7 text-[#B91C1C]" aria-hidden="true" />
          <h1 className="mt-4 text-xl font-bold text-[#0F1E33]">{t3.guard.profileErrorTitle}</h1>
          <p className="mt-2 text-sm text-[#526071] leading-relaxed">{t3.guard.profileErrorBody}</p>
          <p className="mt-3 text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3.5 py-2.5">
            {t3.authErrors[detailKey]}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void refreshProfile()}
              className="min-h-[44px] px-5 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg cursor-pointer"
            >
              {t3.guard.retryBtn}
            </button>
            <button
              type="button"
              onClick={async () => {
                await logout();
                onNavigate('home');
              }}
              className="min-h-[44px] px-5 text-sm font-semibold text-[#0F1E33] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg cursor-pointer"
            >
              {t3.nav.logout}
            </button>
          </div>
        </div>
      </section>
    );
  }

  const access = canAccessRoute(route, role);
  if (!access.allowed && access.reason === 'auth_required') {
    return (
      <section className="max-w-xl mx-auto px-4 py-12 sm:py-16">
        <div className="bg-white border border-[#DCE2EA] rounded-xl p-6 sm:p-8 shadow-sm">
          <div className="w-11 h-11 rounded-lg bg-[#F1F5F9] border border-[#DCE2EA] flex items-center justify-center">
            <Lock className="w-5 h-5 text-[#0F1E33]" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-[#0F1E33]">{t3.guard.signInRequiredTitle}</h1>
          <p className="mt-2 text-sm text-[#526071] leading-relaxed">{t3.guard.signInRequiredBody}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="min-h-[44px] px-5 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg cursor-pointer"
            >
              {t3.guard.signInBtn}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="min-h-[44px] px-5 text-sm font-semibold text-[#0F1E33] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg cursor-pointer"
            >
              {t3.guard.registerBtn}
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (!access.allowed && access.reason === 'forbidden') {
    return (
      <section className="max-w-xl mx-auto px-4 py-12 sm:py-16">
        <div className="bg-white border border-[#FECACA] rounded-xl p-6 sm:p-8 shadow-sm">
          <ShieldAlert className="w-7 h-7 text-[#B91C1C]" aria-hidden="true" />
          <h1 className="mt-4 text-xl font-bold text-[#0F1E33]">{t3.guard.forbiddenTitle}</h1>
          <p className="mt-2 text-sm text-[#526071] leading-relaxed">{t3.guard.forbiddenBody}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate(getDefaultRouteForRole(role))}
              className="min-h-[44px] px-5 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg cursor-pointer"
            >
              {t3.guard.goToMyDashboardBtn}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="min-h-[44px] px-5 text-sm font-semibold text-[#0F1E33] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg cursor-pointer"
            >
              {t3.guard.goHomeBtn}
            </button>
          </div>
        </div>
      </section>
    );
  }

  return <>{children}</>;
}
