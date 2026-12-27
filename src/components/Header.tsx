import { useEffect, useRef, useState } from 'react';
import { Globe, LogIn, LogOut, Menu, Plus, Search, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { Language, PageRoute, PublicPageRoute } from '../types/civic';
import type { Translations } from '../i18n/translations';
import type { Phase2Translations } from '../i18n/phase2Translations';
import type { Phase3Translations } from '../i18n/phase3Translations';
import { getDefaultRouteForRole } from '../utils/authLogic';

interface HeaderProps {
  currentRoute: PageRoute;
  lang: Language;
  t: Translations;
  t2: Phase2Translations;
  t3: Phase3Translations;
  onNavigate: (route: PageRoute) => void;
  onToggleLanguage: () => void;
  onOpenReport: () => void;
  onOpenSearch: () => void;
}

const NAV_ROUTES: PublicPageRoute[] = [
  'home',
  'city',
  'services',
  'explore',
  'civic-connect',
  'news',
  'development',
  'about',
];

export function Header({
  currentRoute,
  lang,
  t,
  t2,
  t3,
  onNavigate,
  onToggleLanguage,
  onOpenReport,
  onOpenSearch,
}: HeaderProps) {
  const { status, profile, role, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mobileMenuOpen && !accountOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setAccountOpen(false);
      }
    };
    const handleOutside = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    window.addEventListener('mousedown', handleOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('mousedown', handleOutside);
    };
  }, [mobileMenuOpen, accountOpen]);

  const handleNav = (route: PageRoute) => {
    setMobileMenuOpen(false);
    setAccountOpen(false);
    onNavigate(route);
  };

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    setAccountOpen(false);
    await logout();
    onNavigate('home');
  };

  const isSignedIn = status === 'authenticated' && profile !== null;
  const workspaceRoute = getDefaultRouteForRole(role);
  const workspaceLabel =
    role === 'admin'
      ? t3.nav.adminPanel
      : role === 'officer'
        ? t3.nav.officerPanel
        : t3.nav.dashboard;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#DCE2EA]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 lg:gap-3">
        {/* Brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-base sm:text-lg font-extrabold tracking-tight text-[#0F1E33] whitespace-nowrap shrink-0 flex items-center gap-2 min-h-[44px] cursor-pointer"
        >
          <span
            aria-hidden="true"
            className="w-7 h-7 rounded-md bg-[#0F1E33] text-white flex items-center justify-center shrink-0"
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
              <path d="M2 12L6.2 5.2L9.4 10L11.6 7L14 12H2Z" fill="currentColor" />
            </svg>
          </span>
          <span>{t.brand}</span>
        </button>

        {/* Desktop 8-destination Navigation */}
        <nav aria-label="Primary" className="hidden xl:flex items-center gap-0.5">
          {NAV_ROUTES.map((route) => {
            const isActive = currentRoute === route;
            return (
              <button
                key={route}
                type="button"
                onClick={() => handleNav(route)}
                aria-current={isActive ? 'page' : undefined}
                className={`px-2 min-h-[40px] rounded-md text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#EEF2F6] text-[#0F1E33]'
                    : 'text-[#334155] hover:text-[#0F1E33] hover:bg-[#F8FAFC]'
                }`}
              >
                {t2.nav[route]}
              </button>
            );
          })}
        </nav>

        {/* Compact actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label={t2.utility.searchBtn}
            className="min-w-[40px] min-h-[40px] sm:min-h-[42px] px-2.5 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#0F1E33] bg-[#F8FAFC] hover:bg-[#E2E8F0] border border-[#DCE2EA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden 2xl:inline">{t2.utility.searchBtn}</span>
          </button>

          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={`${t.nav.langLabel}: ${lang === 'en' ? t.nav.switchToNepali : t.nav.switchToEnglish}`}
            className="inline-flex items-center gap-1 min-h-[40px] sm:min-h-[42px] px-2.5 text-xs font-semibold text-[#0F1E33] bg-[#F1F5F9] hover:bg-[#E2E8F0] border border-[#DCE2EA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{lang === 'en' ? 'नेपाली' : 'EN'}</span>
          </button>

          {isSignedIn ? (
            <div className="relative hidden sm:block" ref={accountRef}>
              <button
                type="button"
                onClick={() => setAccountOpen((prev) => !prev)}
                aria-expanded={accountOpen}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-2.5 text-xs font-semibold text-[#0F1E33] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                <User className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="max-w-[100px] truncate">{profile.full_name}</span>
              </button>
              {accountOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-52 bg-white border border-[#CBD5E1] rounded-xl shadow-xl py-1.5 z-50"
                >
                  <div className="px-3.5 py-2 border-b border-[#EEF2F6]">
                    <p className="text-xs font-bold text-[#0F1E33] truncate">{profile.full_name}</p>
                    <p className="text-[11px] text-[#526071]">{t3.roles[role]}</p>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleNav(workspaceRoute)}
                    className="w-full text-left px-3.5 py-2.5 text-xs font-semibold text-[#0F1E33] hover:bg-[#F8FAFC] cursor-pointer"
                  >
                    {workspaceLabel}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleNav('profile')}
                    className="w-full text-left px-3.5 py-2.5 text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
                  >
                    {t3.nav.profile}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => void handleLogout()}
                    className="w-full text-left px-3.5 py-2.5 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] flex items-center gap-1.5 border-t border-[#EEF2F6] cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t3.nav.logout}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('login')}
              className="hidden sm:inline-flex items-center gap-1.5 min-h-[42px] px-3 text-xs font-semibold text-[#0F1E33] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t3.nav.login}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenReport}
            className="hidden md:inline-flex items-center gap-1.5 min-h-[42px] px-3 text-xs font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.nav.reportIssue}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
            className="xl:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg border border-[#DCE2EA] text-[#0F1E33] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Tablet / Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="xl:hidden border-t border-[#DCE2EA] bg-white px-4 pt-3 pb-5 shadow-xl max-h-[82vh] overflow-y-auto"
        >
          <nav aria-label="Mobile" className="grid grid-cols-1 sm:grid-cols-2 gap-1">
            {NAV_ROUTES.map((route) => {
              const isActive = currentRoute === route;
              return (
                <button
                  key={route}
                  type="button"
                  onClick={() => handleNav(route)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-3.5 py-3 text-left text-sm font-semibold rounded-lg min-h-[44px] cursor-pointer ${
                    isActive
                      ? 'bg-[#0F1E33] text-white'
                      : 'text-[#0F1E33] hover:bg-[#F1F5F9]'
                  }`}
                >
                  {t2.nav[route]}
                </button>
              );
            })}
          </nav>

          <div className="mt-4 pt-4 border-t border-[#EEF2F6] space-y-2">
            {isSignedIn ? (
              <>
                <div className="px-2 pb-1 text-xs text-[#526071]">
                  <span className="font-bold text-[#0F1E33]">{profile.full_name}</span> ·{' '}
                  {t3.roles[role]}
                </div>
                <button
                  type="button"
                  onClick={() => handleNav(workspaceRoute)}
                  className="w-full min-h-[44px] px-4 text-sm font-semibold text-[#0F1E33] bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg text-left cursor-pointer"
                >
                  {workspaceLabel}
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('profile')}
                  className="w-full min-h-[44px] px-4 text-sm font-semibold text-[#334155] hover:bg-[#F8FAFC] rounded-lg text-left cursor-pointer"
                >
                  {t3.nav.profile}
                </button>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="w-full min-h-[44px] px-4 text-sm font-semibold text-[#B91C1C] bg-[#FEF2F2] rounded-lg text-left cursor-pointer"
                >
                  {t3.nav.logout}
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleNav('login')}
                  className="min-h-[44px] px-4 text-sm font-semibold text-[#0F1E33] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg cursor-pointer"
                >
                  {t3.nav.login}
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('register')}
                  className="min-h-[44px] px-4 text-sm font-semibold text-[#0F1E33] bg-[#F1F5F9] hover:bg-[#E2E8F0] border border-[#DCE2EA] rounded-lg cursor-pointer"
                >
                  {t3.nav.register}
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenReport();
              }}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{t.nav.reportCta.replace(/^\+\s*/, '')}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
