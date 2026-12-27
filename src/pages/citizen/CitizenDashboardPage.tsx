import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Loader2, Plus, RefreshCw, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  getCitizenDashboardSummary,
  listCitizenComplaints,
} from '../../services/complaintService';
import type { Language, PageRoute } from '../../types/civic';
import type { ComplaintRecord, ComplaintSummaryCounts } from '../../types/phase3';
import type { Translations } from '../../i18n/translations';
import type { Phase3Translations } from '../../i18n/phase3Translations';
import { ComplaintStatusBadge } from '../../components/auth/ComplaintStatusBadge';

interface CitizenDashboardPageProps {
  lang: Language;
  t: Translations;
  t3: Phase3Translations;
  onNavigate: (route: PageRoute) => void;
  onOpenComplaint: (trackingId: string) => void;
}

const PAGE_SIZE = 10;

export function CitizenDashboardPage({
  lang,
  t,
  t3,
  onNavigate,
  onOpenComplaint,
}: CitizenDashboardPageProps) {
  const { profile } = useAuth();
  const [counts, setCounts] = useState<ComplaintSummaryCounts | null>(null);
  const [items, setItems] = useState<ComplaintRecord[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadInitial = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    setError(null);
    try {
      const [summaryRes, listRes] = await Promise.all([
        getCitizenDashboardSummary(profile.id),
        listCitizenComplaints({ limit: PAGE_SIZE, offset: 0 }),
      ]);
      if (!summaryRes.ok || !listRes.ok || !summaryRes.data || !listRes.data) {
        setError(t3.dashboard.loadError);
        return;
      }
      setCounts(summaryRes.data);
      setItems(listRes.data.items);
      setTotalCount(listRes.data.totalCount);
    } finally {
      setLoading(false);
    }
  }, [profile, t3.dashboard.loadError]);

  useEffect(() => {
    void loadInitial();
  }, [loadInitial]);

  const handleLoadMore = async () => {
    if (loadingMore || items.length >= totalCount) return;
    setLoadingMore(true);
    try {
      const res = await listCitizenComplaints({ limit: PAGE_SIZE, offset: items.length });
      if (res.ok && res.data) {
        setItems((prev) => [...prev, ...res.data!.items]);
        setTotalCount(res.data.totalCount);
      }
    } finally {
      setLoadingMore(false);
    }
  };

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(lang === 'ne' ? 'ne-NP' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(new Date(iso));
    } catch {
      return iso.slice(0, 10);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="bg-white border border-[#DCE2EA] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#526071] uppercase tracking-wider">
            {t3.roles[profile?.role ?? 'citizen']}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#0F1E33] tracking-tight">
            {t3.dashboard.welcomePrefix} {profile?.full_name ?? ''}
          </h1>
          <p className="mt-1 text-sm text-[#526071]">{t3.dashboard.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="min-h-[44px] px-4 inline-flex items-center gap-2 text-sm font-semibold text-[#0F1E33] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg cursor-pointer"
          >
            <User className="w-4 h-4" aria-hidden="true" />
            <span>{t3.dashboard.editProfileBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('complaint-new')}
            className="min-h-[44px] px-4 inline-flex items-center gap-2 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{t3.dashboard.newComplaintBtn}</span>
          </button>
        </div>
      </div>

      <p className="text-xs sm:text-sm text-[#78350F] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-4 py-3 leading-relaxed">
        {t3.dashboard.municipalDisclaimer}
      </p>

      {/* Metrics */}
      {counts && (
        <dl className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: t3.dashboard.metrics.total, value: counts.total, tone: 'text-[#0F1E33]' },
            { label: t3.dashboard.metrics.submitted, value: counts.submitted, tone: 'text-[#334155]' },
            { label: t3.dashboard.metrics.underReview, value: counts.under_review, tone: 'text-[#1D4ED8]' },
            { label: t3.dashboard.metrics.inProgress, value: counts.in_progress, tone: 'text-[#B45309]' },
            { label: t3.dashboard.metrics.resolved, value: counts.resolved, tone: 'text-[#047857]' },
          ].map((metric) => (
            <div
              key={metric.label}
              className="bg-white border border-[#DCE2EA] rounded-xl px-4 py-4"
            >
              <dt className="text-xs font-medium text-[#526071]">{metric.label}</dt>
              <dd className={`mt-1 text-2xl font-extrabold tabular-nums ${metric.tone}`}>
                {metric.value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {/* Complaints List */}
      <section aria-labelledby="citizen-complaints-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 id="citizen-complaints-heading" className="text-xl font-bold text-[#0F1E33]">
            {t3.dashboard.recentHeading}
          </h2>
          <button
            type="button"
            onClick={() => void loadInitial()}
            disabled={loading}
            className="min-h-[40px] px-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#334155] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{t3.dashboard.retryBtn}</span>
          </button>
        </div>

        {loading ? (
          <div className="bg-white border border-[#DCE2EA] rounded-xl p-10 text-center" role="status">
            <Loader2 className="w-6 h-6 animate-spin text-[#0F1E33] mx-auto" aria-hidden="true" />
          </div>
        ) : error ? (
          <div
            role="alert"
            className="bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-[#991B1B]"
          >
            <span className="inline-flex items-center gap-2 font-medium">
              <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </span>
            <button
              type="button"
              onClick={() => void loadInitial()}
              className="min-h-[40px] px-4 text-xs font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-lg cursor-pointer"
            >
              {t3.dashboard.retryBtn}
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white border border-dashed border-[#CBD5E1] rounded-xl p-10 text-center">
            <h3 className="text-base font-bold text-[#0F1E33]">{t3.dashboard.emptyTitle}</h3>
            <p className="mt-1.5 text-sm text-[#526071] max-w-md mx-auto">{t3.dashboard.emptyBody}</p>
            <button
              type="button"
              onClick={() => onNavigate('complaint-new')}
              className="mt-5 min-h-[44px] px-5 inline-flex items-center gap-2 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{t3.dashboard.newComplaintBtn}</span>
            </button>
          </div>
        ) : (
          <>
            <div className="divide-y divide-[#E2E8F0] bg-white border border-[#DCE2EA] rounded-xl overflow-hidden">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8FAFC]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-[#334155]">
                        {item.tracking_id}
                      </span>
                      <ComplaintStatusBadge
                        status={item.status}
                        label={t3.statuses[item.status]}
                        compact
                      />
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-[#0F1E33] leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#526071]">
                      {t.categories[item.category]} · {t3.dashboard.wardPrefix} {item.ward_number} ·{' '}
                      {item.location_description} · {t3.dashboard.updatedLabel}:{' '}
                      {formatDate(item.updated_at)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenComplaint(item.tracking_id)}
                    className="min-h-[42px] px-4 text-xs font-semibold text-[#0F1E33] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg whitespace-nowrap self-start sm:self-center cursor-pointer"
                  >
                    {t3.dashboard.viewDetailsBtn}
                  </button>
                </article>
              ))}
            </div>

            {items.length < totalCount && (
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => void handleLoadMore()}
                  disabled={loadingMore}
                  className="min-h-[44px] px-6 text-sm font-semibold text-[#0F1E33] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg inline-flex items-center gap-2 cursor-pointer"
                >
                  {loadingMore && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  <span>{t3.dashboard.loadMoreBtn}</span>
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
