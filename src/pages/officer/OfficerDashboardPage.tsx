import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Clock,
  LayoutDashboard,
  Loader2,
  RefreshCw,
  Search,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  fetchOfficerDashboardMetrics,
  listOfficerComplaints,
} from '../../services/managementService';
import type { IssueCategory, Language, PageRoute } from '../../types/civic';
import type { ComplaintRecord } from '../../types/phase3';
import type {
  OfficerComplaintFilters,
  OfficerDashboardMetrics,
  OfficerTab,
} from '../../types/phase4';
import type { Translations } from '../../i18n/translations';
import type { Phase3Translations } from '../../i18n/phase3Translations';
import type { Phase4Translations } from '../../i18n/phase4Translations';
import { formatShortDay } from '../../utils/managementLogic';
import { WorkspaceShell, type WorkspaceNavItem } from '../../components/management/WorkspaceShell';
import { ComplaintStatusBadge } from '../../components/auth/ComplaintStatusBadge';
import { ResolutionBadge } from '../../components/management/ResolutionBadge';
import { OfficerComplaintDrawer } from '../../components/officer/OfficerComplaintDrawer';
import { ProfileSettingsPage } from '../citizen/ProfileSettingsPage';

interface OfficerDashboardPageProps {
  lang: Language;
  t: Translations;
  t3: Phase3Translations;
  t4: Phase4Translations;
  onNavigate: (route: PageRoute) => void;
}

const DEFAULT_FILTERS: OfficerComplaintFilters = {
  search: '',
  status: 'all',
  ward: 'all',
  category: 'all',
};

const CATEGORIES: IssueCategory[] = [
  'roads',
  'waste',
  'water',
  'traffic',
  'streetlights',
  'drainage',
  'infrastructure',
];

export function OfficerDashboardPage({
  lang,
  t,
  t3,
  t4,
  onNavigate,
}: OfficerDashboardPageProps) {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState<OfficerTab>('overview');
  const [metrics, setMetrics] = useState<OfficerDashboardMetrics | null>(null);
  const [items, setItems] = useState<ComplaintRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [filters, setFilters] = useState<OfficerComplaintFilters>(DEFAULT_FILTERS);
  const [activeComplaintId, setActiveComplaintId] = useState<string | null>(null);

  const scope =
    activeTab === 'assigned'
      ? 'assigned'
      : activeTab === 'in_progress'
        ? 'in_progress'
        : activeTab === 'completed'
          ? 'completed'
          : 'all';

  const loadData = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    setErrorMsg(null);

    const [mRes, cRes] = await Promise.all([
      fetchOfficerDashboardMetrics(),
      listOfficerComplaints({
        officerId: profile.id,
        scope,
        filters,
        limit: 40,
        offset: 0,
      }),
    ]);

    if (!mRes.ok) {
      setErrorMsg(t4.errors[mRes.errorCode ?? 'generic']);
    } else if (mRes.data) {
      setMetrics(mRes.data);
    }

    if (cRes.ok && cRes.data) {
      setItems(cRes.data.items);
    } else if (!cRes.ok) {
      setErrorMsg(t4.errors[cRes.errorCode ?? 'generic']);
    }
    setLoading(false);
  }, [profile, scope, filters, t4.errors]);

  useEffect(() => {
    if (activeTab !== 'profile') {
      void loadData();
    }
  }, [activeTab, loadData]);

  const navItems: WorkspaceNavItem<OfficerTab>[] = [
    { id: 'overview', label: t4.officer.nav.overview, Icon: LayoutDashboard },
    {
      id: 'assigned',
      label: t4.officer.nav.assigned,
      Icon: ClipboardList,
      badge: (metrics?.assigned ?? 0) + (metrics?.under_review ?? 0),
    },
    {
      id: 'in_progress',
      label: t4.officer.nav.inProgress,
      Icon: Clock,
      badge: metrics?.in_progress ?? 0,
    },
    { id: 'completed', label: t4.officer.nav.completed, Icon: CheckCircle2 },
    { id: 'profile', label: t4.officer.nav.profile, Icon: User },
  ];

  const m = metrics ?? {
    total: 0,
    assigned: 0,
    under_review: 0,
    in_progress: 0,
    pending_verification: 0,
    resolved: 0,
  };

  const scopeParts: string[] = [];
  if (profile?.assigned_ward) scopeParts.push(`${t4.common.wardPrefix} ${profile.assigned_ward}`);
  if (profile?.department) scopeParts.push(profile.department);

  return (
    <>
      <WorkspaceShell
        title={t4.officer.portalTitle}
        subtitle={t4.officer.portalSubtitle}
        items={navItems}
        activeId={activeTab}
        onSelect={setActiveTab}
        headerActions={
          <>
            <span className="text-xs font-medium text-[#334155] bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg px-3 py-2">
              {t4.officer.scopeBadgeLabel}:{' '}
              <strong>{scopeParts.length > 0 ? scopeParts.join(' · ') : t4.officer.noScopeAssigned}</strong>
            </span>
            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loading}
              className="min-h-[40px] px-3.5 text-xs font-semibold text-[#0F1E33] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{t4.common.refresh}</span>
            </button>
          </>
        }
      >
        {activeTab === 'profile' ? (
          <ProfileSettingsPage t3={t3} onNavigate={onNavigate} />
        ) : (
          <div className="space-y-5">
            {errorMsg && (
              <div
                role="alert"
                className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3.5 text-xs font-medium text-[#991B1B] flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            {activeTab === 'overview' && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {[
                  { label: t4.officer.metrics.total, value: m.total },
                  { label: t4.officer.metrics.assigned, value: m.assigned + m.under_review },
                  { label: t4.officer.metrics.inProgress, value: m.in_progress },
                  { label: t4.officer.metrics.pendingVerification, value: m.pending_verification },
                  { label: t4.officer.metrics.resolved, value: m.resolved },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="bg-white border border-[#DCE2EA] rounded-xl p-4 space-y-1"
                  >
                    <p className="text-xs font-medium text-[#526071]">{kpi.label}</p>
                    <p className="font-display text-2xl font-extrabold text-[#0F1E33] tabular-nums">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Search & filters */}
            <div className="bg-white border border-[#DCE2EA] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  placeholder={t4.officer.list.searchPlaceholder}
                  aria-label={t4.officer.list.searchPlaceholder}
                  className="w-full min-h-[42px] pl-9 pr-3 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
                />
              </div>
              <select
                aria-label={t4.officer.list.wardFilter}
                value={filters.ward === 'all' ? 'all' : String(filters.ward)}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    ward: e.target.value === 'all' ? 'all' : Number(e.target.value),
                  })
                }
                className="w-full min-h-[42px] px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
              >
                <option value="all">{t4.officer.list.wardFilter}: {t4.officer.list.allOption}</option>
                {Array.from({ length: 19 }, (_, idx) => idx + 1).map((w) => (
                  <option key={w} value={String(w)}>
                    {t4.common.wardPrefix} {w}
                  </option>
                ))}
              </select>
              <select
                aria-label={t4.officer.list.categoryFilter}
                value={filters.category}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    category: e.target.value as OfficerComplaintFilters['category'],
                  })
                }
                className="w-full min-h-[42px] px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
              >
                <option value="all">{t4.officer.list.categoryFilter}: {t4.officer.list.allOption}</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {t.categories[c]}
                  </option>
                ))}
              </select>
            </div>

            {/* Assigned complaints list */}
            {loading ? (
              <div className="bg-white border border-[#DCE2EA] rounded-xl py-12 text-center" role="status">
                <Loader2 className="w-6 h-6 animate-spin text-[#0F1E33] mx-auto" aria-hidden="true" />
                <p className="mt-2 text-sm text-[#526071]">{t4.common.loading}</p>
              </div>
            ) : items.length === 0 ? (
              <div className="bg-white border border-[#DCE2EA] rounded-xl p-10 text-center space-y-1">
                <p className="text-base font-bold text-[#0F1E33]">{t4.officer.list.emptyTitle}</p>
                <p className="text-sm text-[#526071]">{t4.officer.list.emptyBody}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {items.map((item) => (
                  <article
                    key={item.id}
                    className="bg-white border border-[#DCE2EA] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#334155]">
                          {item.tracking_id}
                        </span>
                        <ComplaintStatusBadge
                          status={item.status}
                          label={t3.statuses[item.status]}
                          compact
                        />
                        {item.resolution_status && item.resolution_status !== 'none' && (
                          <ResolutionBadge
                            status={item.resolution_status}
                            label={t4.resolutionStatuses[item.resolution_status]}
                          />
                        )}
                      </div>
                      <h3 className="text-base font-bold text-[#0F1E33]">{item.title}</h3>
                      <p className="text-xs text-[#526071]">
                        {t4.common.wardPrefix} {item.ward_number} · {t.categories[item.category]} ·{' '}
                        {item.location_description} · {formatShortDay(item.updated_at, lang)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveComplaintId(item.id)}
                      className="min-h-[42px] px-4 text-xs font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg cursor-pointer shrink-0 self-start sm:self-center"
                    >
                      {t4.officer.list.openBtn}
                    </button>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </WorkspaceShell>

      {profile && (
        <OfficerComplaintDrawer
          complaintId={activeComplaintId}
          officerId={profile.id}
          lang={lang}
          t={t}
          t3={t3}
          t4={t4}
          onClose={() => setActiveComplaintId(null)}
          onChanged={() => void loadData()}
        />
      )}
    </>
  );
}
