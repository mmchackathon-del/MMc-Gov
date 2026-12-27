import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DEMO_CITY_ALERTS, INITIAL_DEMO_ISSUES } from './data/demoData';
import { INITIAL_CIVIC_UPDATES } from './data/phase2Data';
import { TRANSLATIONS } from './i18n/translations';
import { PHASE2_TRANSLATIONS } from './i18n/phase2Translations';
import { PHASE3_TRANSLATIONS } from './i18n/phase3Translations';
import { PHASE4_TRANSLATIONS } from './i18n/phase4Translations';
import type {
  CivicIssue,
  CivicUpdate,
  IssueCategory,
  Language,
  PageRoute,
  QuickActionId,
} from './types/civic';
import { CityStatusStrip } from './components/CityStatusStrip';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ReportIssueModal } from './components/ReportIssueModal';
import { TrackComplaintModal } from './components/TrackComplaintModal';
import { ServiceDrawerModal, type ServiceDrawerType } from './components/ServiceDrawerModal';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { UpdateDetailModal } from './components/UpdateDetailModal';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { CityPage } from './pages/CityPage';
import { ServicesPage } from './pages/ServicesPage';
import { ExplorePage } from './pages/ExplorePage';
import { CivicConnectPage } from './pages/CivicConnectPage';
import { NewsPage } from './pages/NewsPage';
import { DevelopmentPage } from './pages/DevelopmentPage';
import { AboutPage } from './pages/AboutPage';

// Lazy-load Phase 3 auth & dashboard pages to keep initial public bundle light
const LoginPage = lazy(() =>
  import('./pages/auth/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('./pages/auth/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('./pages/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage }))
);
const ResetPasswordPage = lazy(() =>
  import('./pages/auth/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage }))
);
const CitizenDashboardPage = lazy(() =>
  import('./pages/citizen/CitizenDashboardPage').then((m) => ({ default: m.CitizenDashboardPage }))
);
const SubmitComplaintPage = lazy(() =>
  import('./pages/citizen/SubmitComplaintPage').then((m) => ({ default: m.SubmitComplaintPage }))
);
const ComplaintDetailPage = lazy(() =>
  import('./pages/citizen/ComplaintDetailPage').then((m) => ({ default: m.ComplaintDetailPage }))
);
const ProfileSettingsPage = lazy(() =>
  import('./pages/citizen/ProfileSettingsPage').then((m) => ({ default: m.ProfileSettingsPage }))
);
const OfficerDashboardPage = lazy(() =>
  import('./pages/officer/OfficerDashboardPage').then((m) => ({ default: m.OfficerDashboardPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);

interface ParsedRoute {
  route: PageRoute;
  trackingId?: string;
}

const SIMPLE_ROUTES: PageRoute[] = [
  'home',
  'city',
  'services',
  'explore',
  'civic-connect',
  'news',
  'development',
  'about',
  'login',
  'register',
  'forgot-password',
  'reset-password',
  'dashboard',
  'profile',
  'officer',
  'admin',
];

const BOOKMARKS_KEY = 'hamro_butwal_news_bookmarks_v1';

function parseLocationHash(): ParsedRoute {
  const rawHash = window.location.hash;
  if (rawHash.includes('type=recovery') || window.location.search.includes('type=recovery')) {
    return { route: 'reset-password' };
  }
  const cleaned = rawHash.replace(/^#\/?/, '').split('?')[0];
  if (!cleaned) return { route: 'home' };

  const lower = cleaned.toLowerCase();
  if (lower === 'complaints/new') {
    return { route: 'complaint-new' };
  }
  if (lower.startsWith('complaints/')) {
    const tracking = cleaned.slice('complaints/'.length).trim().toUpperCase();
    if (tracking) {
      return { route: 'complaint-detail', trackingId: tracking };
    }
    return { route: 'dashboard' };
  }

  return SIMPLE_ROUTES.includes(lower as PageRoute)
    ? { route: lower as PageRoute }
    : { route: 'home' };
}

function loadBookmarks(): string[] {
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function RouteFallback() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center" role="status">
      <Loader2 className="w-6 h-6 animate-spin text-[#0F1E33] mx-auto" aria-hidden="true" />
    </div>
  );
}

function AppShell() {
  const { isPasswordRecovery } = useAuth();
  const [parsed, setParsed] = useState<ParsedRoute>(parseLocationHash);
  const [lang, setLang] = useState<Language>('en');
  const [selectedWard, setSelectedWard] = useState<number | 'all'>('all');
  const [issues, setIssues] = useState<CivicIssue[]>(INITIAL_DEMO_ISSUES);
  const [updates, setUpdates] = useState<CivicUpdate[]>(INITIAL_CIVIC_UPDATES);
  const [bookmarks, setBookmarks] = useState<string[]>(loadBookmarks);

  // Modals & Drawers
  const [reportOpen, setReportOpen] = useState(false);
  const [reportInitialTitle, setReportInitialTitle] = useState('');
  const [reportInitialCategory, setReportInitialCategory] = useState<Exclude<IssueCategory, 'infrastructure'>>('roads');
  const [trackOpen, setTrackOpen] = useState(false);
  const [trackInitialId, setTrackInitialId] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeUpdate, setActiveUpdate] = useState<CivicUpdate | null>(null);
  const [serviceDrawer, setServiceDrawer] = useState<ServiceDrawerType>(null);

  const t = TRANSLATIONS[lang];
  const t2 = PHASE2_TRANSLATIONS[lang];
  const t3 = PHASE3_TRANSLATIONS[lang];
  const t4 = PHASE4_TRANSLATIONS[lang];
  const route = parsed.route;

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const onHashChange = () => {
      setParsed(parseLocationHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (isPasswordRecovery) {
      window.location.hash = '#/reset-password';
      setParsed({ route: 'reset-password' });
    }
  }, [isPasswordRecovery]);

  const navigate = useCallback((target: PageRoute) => {
    const hash =
      target === 'home'
        ? '#/'
        : target === 'complaint-new'
          ? '#/complaints/new'
          : `#/${target}`;
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
    setParsed({ route: target });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToComplaint = useCallback((trackingId: string) => {
    const clean = trackingId.trim().toUpperCase();
    window.location.hash = `#/complaints/${encodeURIComponent(clean)}`;
    setParsed({ route: 'complaint-detail', trackingId: clean });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleBookmark = useCallback((id: string) => {
    setBookmarks((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors in restricted environments
      }
      return next;
    });
  }, []);

  const handleOpenReport = useCallback(
    (prefillTitle = '', category: IssueCategory = 'roads') => {
      const safeCat: Exclude<IssueCategory, 'infrastructure'> =
        category === 'infrastructure' ? 'roads' : category;
      setReportInitialTitle(prefillTitle);
      setReportInitialCategory(safeCat);
      setServiceDrawer(null);
      setReportOpen(true);
    },
    []
  );

  const handleOpenTrack = useCallback((initialId = '') => {
    setTrackInitialId(initialId);
    setReportOpen(false);
    setTrackOpen(true);
  }, []);

  const handleIssueCreated = useCallback((newIssue: CivicIssue) => {
    setIssues((prev) => [newIssue, ...prev]);

    const mirroredUpdate: CivicUpdate = {
      id: `UPD-${newIssue.id}`,
      title: newIssue.title,
      shortDescription: newIssue.description,
      fullDescription: newIssue.description,
      category: newIssue.category,
      ward: newIssue.ward,
      location: newIssue.landmark,
      dateIso: new Date().toISOString().slice(0, 10),
      displayDate: { en: 'Session demo · Just now', ne: 'सत्र नमुना · भर्खरै' },
      status: 'reported',
      sourceType: 'citizen_report',
      sourceLabel: { en: 'Citizen Report (Session Demo)', ne: 'नागरिक रिपोर्ट (सत्र नमुना)' },
      departmentOrIssuer: { en: 'Local Session Submission', ne: 'स्थानीय सत्र नमुना' },
      relatedIssueId: newIssue.id,
      isDemonstration: true,
    };
    setUpdates((prev) => [mirroredUpdate, ...prev]);
  }, []);

  const handleOpenServiceDrawer = useCallback(
    (id: QuickActionId | 'about') => {
      if (id === 'about') {
        navigate('about');
        return;
      }
      setServiceDrawer(id);
    },
    [navigate]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA] text-[#0F172A]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:bg-[#0F1E33] focus:text-white focus:rounded-lg focus:text-sm focus:font-semibold"
      >
        {lang === 'en' ? 'Skip to main content' : 'मुख्य सामग्रीमा जानुहोस्'}
      </a>

      <Header
        currentRoute={route}
        lang={lang}
        t={t}
        t2={t2}
        t3={t3}
        onNavigate={navigate}
        onToggleLanguage={() => setLang((prev) => (prev === 'en' ? 'ne' : 'en'))}
        onOpenReport={() => handleOpenReport()}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <CityStatusStrip
        alerts={DEMO_CITY_ALERTS}
        recentUpdates={updates}
        selectedWard={selectedWard}
        lang={lang}
        t={t.statusStrip}
        t2={t2.utility}
        onWardChange={setSelectedWard}
        onAlertClick={handleOpenServiceDrawer}
        onSelectUpdate={setActiveUpdate}
      />

      <main id="main-content" className="flex-1">
        {route === 'home' && (
          <HomePage
            lang={lang}
            t={t}
            t2={t2}
            issues={issues}
            updates={updates}
            selectedWard={selectedWard}
            onOpenReport={(prefill) => handleOpenReport(prefill ?? '')}
            onOpenTrack={handleOpenTrack}
            onOpenServiceDrawer={handleOpenServiceDrawer}
            onViewUpdateDetails={setActiveUpdate}
            onNavigate={navigate}
          />
        )}

        {route === 'city' && (
          <CityPage
            lang={lang}
            t2={t2}
            selectedWard={selectedWard}
            onNavigate={navigate}
            onSelectWard={setSelectedWard}
          />
        )}

        {route === 'services' && (
          <ServicesPage lang={lang} t2={t2} onNavigate={navigate} />
        )}

        {route === 'explore' && (
          <ExplorePage
            lang={lang}
            t={t}
            t2={t2}
            issues={issues}
            selectedWard={selectedWard}
            onWardChange={setSelectedWard}
            onNavigate={navigate}
            onTrackIssue={handleOpenTrack}
          />
        )}

        {route === 'civic-connect' && (
          <CivicConnectPage
            lang={lang}
            t={t}
            t2={t2}
            updates={updates}
            issues={issues}
            selectedWard={selectedWard}
            onWardChange={setSelectedWard}
            onNavigate={navigate}
            onViewUpdate={setActiveUpdate}
            onOpenReport={() => handleOpenReport()}
            onOpenTrack={handleOpenTrack}
          />
        )}

        {route === 'news' && (
          <NewsPage
            lang={lang}
            t2={t2}
            selectedWard={selectedWard}
            onWardChange={setSelectedWard}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            onNavigate={navigate}
          />
        )}

        {route === 'development' && (
          <DevelopmentPage
            lang={lang}
            t2={t2}
            selectedWard={selectedWard}
            onWardChange={setSelectedWard}
            onNavigate={navigate}
          />
        )}

        {route === 'about' && <AboutPage lang={lang} t2={t2} onNavigate={navigate} />}

        {/* Phase 3 Auth Routes */}
        {route === 'login' && (
          <Suspense fallback={<RouteFallback />}>
            <LoginPage t3={t3} onNavigate={navigate} />
          </Suspense>
        )}

        {route === 'register' && (
          <Suspense fallback={<RouteFallback />}>
            <RegisterPage t3={t3} onNavigate={navigate} />
          </Suspense>
        )}

        {route === 'forgot-password' && (
          <Suspense fallback={<RouteFallback />}>
            <ForgotPasswordPage t3={t3} onNavigate={navigate} />
          </Suspense>
        )}

        {route === 'reset-password' && (
          <Suspense fallback={<RouteFallback />}>
            <ResetPasswordPage t3={t3} onNavigate={navigate} />
          </Suspense>
        )}

        {/* Phase 3 Protected Citizen / Officer / Admin Routes */}
        {route === 'dashboard' && (
          <ProtectedRoute route="dashboard" t3={t3} onNavigate={navigate}>
            <Suspense fallback={<RouteFallback />}>
              <CitizenDashboardPage
                lang={lang}
                t={t}
                t3={t3}
                onNavigate={navigate}
                onOpenComplaint={navigateToComplaint}
              />
            </Suspense>
          </ProtectedRoute>
        )}

        {route === 'complaint-new' && (
          <ProtectedRoute route="complaint-new" t3={t3} onNavigate={navigate}>
            <Suspense fallback={<RouteFallback />}>
              <SubmitComplaintPage
                lang={lang}
                t={t}
                t3={t3}
                onNavigate={navigate}
                onOpenComplaint={navigateToComplaint}
              />
            </Suspense>
          </ProtectedRoute>
        )}

        {route === 'complaint-detail' && (
          <ProtectedRoute route="complaint-detail" t3={t3} onNavigate={navigate}>
            <Suspense fallback={<RouteFallback />}>
              <ComplaintDetailPage
                trackingId={parsed.trackingId ?? ''}
                lang={lang}
                t={t}
                t3={t3}
                onNavigate={navigate}
              />
            </Suspense>
          </ProtectedRoute>
        )}

        {route === 'profile' && (
          <ProtectedRoute route="profile" t3={t3} onNavigate={navigate}>
            <Suspense fallback={<RouteFallback />}>
              <ProfileSettingsPage t3={t3} onNavigate={navigate} />
            </Suspense>
          </ProtectedRoute>
        )}

        {route === 'officer' && (
          <ProtectedRoute route="officer" t3={t3} onNavigate={navigate}>
            <Suspense fallback={<RouteFallback />}>
              <OfficerDashboardPage
                lang={lang}
                t={t}
                t3={t3}
                t4={t4}
                onNavigate={navigate}
              />
            </Suspense>
          </ProtectedRoute>
        )}

        {route === 'admin' && (
          <ProtectedRoute route="admin" t3={t3} onNavigate={navigate}>
            <Suspense fallback={<RouteFallback />}>
              <AdminDashboardPage lang={lang} t={t} t3={t3} t4={t4} />
            </Suspense>
          </ProtectedRoute>
        )}
      </main>

      <Footer
        lang={lang}
        t={t}
        t2={t2}
        onNavigate={navigate}
        onOpenReport={() => handleOpenReport()}
        onOpenTrack={() => handleOpenTrack()}
      />

      {/* Shared Modals / Drawers */}
      <ReportIssueModal
        isOpen={reportOpen}
        lang={lang}
        t={t}
        t3={t3}
        existingIssues={issues}
        initialTitle={reportInitialTitle}
        initialCategory={reportInitialCategory}
        onClose={() => setReportOpen(false)}
        onNavigate={navigate}
        onIssueCreated={handleIssueCreated}
        onTrackCreated={handleOpenTrack}
        onViewCreatedOnMap={() => {
          setReportOpen(false);
          navigate('explore');
        }}
      />

      <TrackComplaintModal
        isOpen={trackOpen}
        lang={lang}
        t={t}
        issues={issues}
        initialComplaintId={trackInitialId}
        onClose={() => setTrackOpen(false)}
      />

      <GlobalSearchModal
        isOpen={searchOpen}
        lang={lang}
        t2={t2.searchModal}
        closeLabel={lang === 'en' ? 'Close' : 'बन्द गर्नुहोस्'}
        issues={issues}
        updates={updates}
        onClose={() => setSearchOpen(false)}
        onNavigate={navigate}
        onSelectUpdate={setActiveUpdate}
        onOpenTrack={handleOpenTrack}
        onOpenReport={(prefill) => handleOpenReport(prefill)}
      />

      <UpdateDetailModal
        update={activeUpdate}
        lang={lang}
        t={t}
        t2={t2.recentUpdates.modal}
        closeLabel={lang === 'en' ? 'Close' : 'बन्द गर्नुहोस्'}
        onClose={() => setActiveUpdate(null)}
        onTrackIssue={handleOpenTrack}
        onNavigate={navigate}
      />

      <ServiceDrawerModal
        drawerType={serviceDrawer}
        lang={lang}
        t={t}
        onClose={() => setServiceDrawer(null)}
        onReportWithCategory={(category) => handleOpenReport('', category)}
        onFilterMap={() => {
          setServiceDrawer(null);
          navigate('explore');
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
