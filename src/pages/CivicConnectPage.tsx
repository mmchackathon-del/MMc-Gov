import { useMemo, useState } from 'react';
import { ArrowRight, MapPin, Plus, Search } from 'lucide-react';
import { BUTWAL_WARDS } from '../data/wards';
import type { CivicIssue, CivicUpdate, Language, PageRoute } from '../types/civic';
import type { Translations } from '../i18n/translations';
import type { Phase2Translations } from '../i18n/phase2Translations';
import { filterUpdates } from '../services/civicRepository';
import { PageHeaderBanner } from '../components/PageHeaderBanner';
import { StatusBadge } from '../components/ui/StatusBadge';

interface CivicConnectPageProps {
  lang: Language;
  t: Translations;
  t2: Phase2Translations;
  updates: CivicUpdate[];
  issues: CivicIssue[];
  selectedWard: number | 'all';
  onWardChange: (ward: number | 'all') => void;
  onNavigate: (route: PageRoute) => void;
  onViewUpdate: (update: CivicUpdate) => void;
  onOpenReport: () => void;
  onOpenTrack: (id?: string) => void;
}

export function CivicConnectPage({
  lang,
  t,
  t2,
  updates,
  issues,
  selectedWard,
  onWardChange,
  onNavigate,
  onViewUpdate,
  onOpenReport,
  onOpenTrack,
}: CivicConnectPageProps) {
  const [category, setCategory] = useState<CivicUpdate['category'] | 'all'>('all');
  const [status, setStatus] = useState<CivicUpdate['status'] | 'all'>('all');
  const [query, setQuery] = useState('');

  const filteredUpdates = useMemo(
    () =>
      filterUpdates(updates, {
        ward: selectedWard,
        category,
        status,
        query,
        lang,
      }),
    [updates, selectedWard, category, status, query, lang]
  );

  const filteredIssues = useMemo(() => {
    const q = query.trim().toLowerCase();
    return issues.filter((issue) => {
      if (selectedWard !== 'all' && issue.ward !== selectedWard) return false;
      if (status !== 'all' && issue.status !== status) return false;
      if (!q) return true;
      return (
        issue.id.toLowerCase().includes(q) ||
        issue.title[lang].toLowerCase().includes(q) ||
        issue.landmark[lang].toLowerCase().includes(q)
      );
    });
  }, [issues, selectedWard, status, query, lang]);

  const statusLabel = (s: CivicUpdate['status']) => {
    if (s === 'notice') return lang === 'en' ? 'Notice' : 'सूचना';
    if (s === 'active') return lang === 'en' ? 'Active' : 'सक्रिय';
    if (s === 'completed') return lang === 'en' ? 'Completed' : 'सम्पन्न';
    return t.statusLabels[s];
  };

  return (
    <div>
      <PageHeaderBanner
        homeLabel={t2.utility.homeBreadcrumb}
        currentLabel={t2.nav['civic-connect']}
        title={t2.civicConnect.title}
        subtitle={t2.civicConnect.subtitle}
        onNavigateHome={() => onNavigate('home')}
        actions={
          <>
            <button
              type="button"
              onClick={onOpenReport}
              className="min-h-[44px] px-4 inline-flex items-center gap-2 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{t2.civicConnect.reportBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenTrack()}
              className="min-h-[44px] px-4 inline-flex items-center gap-2 text-sm font-semibold text-[#0F1E33] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg cursor-pointer"
            >
              <span>{t2.civicConnect.trackBtn}</span>
            </button>
          </>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        <p className="text-xs sm:text-sm text-[#78350F] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-4 py-3">
          {t2.civicConnect.demoBanner}
        </p>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#526071] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t2.civicConnect.filterSearch}
              className="w-full min-h-[44px] pl-10 pr-3 text-sm bg-white border border-[#CBD5E1] rounded-lg outline-none focus:border-[#0F1E33]"
            />
          </div>
          <select
            aria-label={t2.civicConnect.filterWard}
            value={selectedWard === 'all' ? 'all' : String(selectedWard)}
            onChange={(e) => onWardChange(e.target.value === 'all' ? 'all' : Number.parseInt(e.target.value, 10))}
            className="w-full min-h-[44px] px-3 text-sm bg-white border border-[#CBD5E1] rounded-lg outline-none"
          >
            <option value="all">{t2.utility.allWards}</option>
            {BUTWAL_WARDS.map((w) => (
              <option key={w.number} value={String(w.number)}>
                {w.label[lang]}
              </option>
            ))}
          </select>
          <select
            aria-label={t2.civicConnect.filterCategory}
            value={category}
            onChange={(e) => setCategory(e.target.value as CivicUpdate['category'] | 'all')}
            className="w-full min-h-[44px] px-3 text-sm bg-white border border-[#CBD5E1] rounded-lg outline-none"
          >
            <option value="all">{t2.civicConnect.allOption}</option>
            <option value="roads">{t.categories.roads}</option>
            <option value="waste">{t.categories.waste}</option>
            <option value="drainage">{t.categories.drainage}</option>
            <option value="water">{t.categories.water}</option>
            <option value="traffic">{t.categories.traffic}</option>
            <option value="streetlights">{t.categories.streetlights}</option>
            <option value="notice">{lang === 'en' ? 'Notice' : 'सूचना'}</option>
          </select>
          <select
            aria-label={t2.civicConnect.filterStatus}
            value={status}
            onChange={(e) => setStatus(e.target.value as CivicUpdate['status'] | 'all')}
            className="w-full min-h-[44px] px-3 text-sm bg-white border border-[#CBD5E1] rounded-lg outline-none"
          >
            <option value="all">{t2.civicConnect.allOption}</option>
            <option value="pending">{t.statusLabels.pending}</option>
            <option value="reported">{t.statusLabels.reported}</option>
            <option value="under_review">{t.statusLabels.under_review}</option>
            <option value="in_progress">{t.statusLabels.in_progress}</option>
            <option value="resolved">{t.statusLabels.resolved}</option>
            <option value="active">{lang === 'en' ? 'Active' : 'सक्रिय'}</option>
          </select>
        </div>

        {/* Updates Feed */}
        <section aria-labelledby="cc-updates-heading">
          <h2 id="cc-updates-heading" className="text-xl font-bold text-[#0F1E33] mb-4">
            {t2.civicConnect.updatesHeading}
          </h2>
          {filteredUpdates.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#526071] bg-white border border-dashed border-[#CBD5E1] rounded-xl">
              {t2.civicConnect.empty}
            </p>
          ) : (
            <div className="divide-y divide-[#E2E8F0] border border-[#DCE2EA] rounded-xl bg-white overflow-hidden">
              {filteredUpdates.map((upd) => (
                <article
                  key={upd.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-[#F8FAFC]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[#526071] flex flex-wrap gap-x-2 gap-y-1">
                      <span className="font-semibold text-[#0F1E33]">{upd.sourceLabel[lang]}</span>
                      <span>·</span>
                      <span>{upd.displayDate[lang]}</span>
                      {upd.ward && (
                        <>
                          <span>·</span>
                          <span>{t.map.wardLabel} {upd.ward}</span>
                        </>
                      )}
                    </p>
                    <h3 className="mt-1 text-base font-bold text-[#0F1E33]">{upd.title[lang]}</h3>
                    <p className="mt-1 text-sm text-[#526071] leading-relaxed">{upd.shortDescription[lang]}</p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-3">
                      <StatusBadge status={upd.status} label={statusLabel(upd.status)} compact />
                      {upd.location && (
                        <span className="text-xs text-[#526071] inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{upd.location[lang]}</span>
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onViewUpdate(upd)}
                    className="min-h-[40px] px-4 text-xs font-semibold text-[#0F1E33] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg whitespace-nowrap self-start cursor-pointer"
                  >
                    {t2.recentUpdates.viewDetailsBtn}
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Public Issue Directory */}
        <section aria-labelledby="cc-issues-heading">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 id="cc-issues-heading" className="text-xl font-bold text-[#0F1E33]">
              {t2.civicConnect.issuesHeading}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="text-xs sm:text-sm font-semibold text-[#0F1E33] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>{t2.city.viewOnMap}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          {filteredIssues.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#526071] bg-white border border-dashed border-[#CBD5E1] rounded-xl">
              {lang === 'en'
                ? 'No public complaints are currently loaded. Live citizen complaints appear here once Supabase database credentials are configured.'
                : 'हाल कुनै सार्वजनिक गुनासो लोड गरिएको छैन। Supabase डेटाबेस जोडिएपछि प्रत्यक्ष नागरिक गुनासोहरू यहाँ देखिनेछन्।'}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredIssues.map((issue) => (
                <button
                  key={issue.id}
                  type="button"
                  onClick={() => onOpenTrack(issue.id)}
                  className="text-left bg-white hover:bg-[#F8FAFC] border border-[#DCE2EA] rounded-xl p-4 flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[#334155]">{issue.id}</span>
                      <StatusBadge status={issue.status} label={t.statusLabels[issue.status]} compact />
                    </div>
                    <h3 className="mt-2 text-sm font-bold text-[#0F1E33] leading-snug">{issue.title[lang]}</h3>
                  </div>
                  <p className="mt-3 text-xs text-[#526071]">
                    {t.categories[issue.category]} · {t.map.wardLabel} {issue.ward} · {issue.landmark[lang]}
                  </p>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Public Consultation Placeholder */}
        <section className="rounded-xl border border-[#DCE2EA] bg-white p-6">
          <h2 className="text-lg font-bold text-[#0F1E33]">{t2.civicConnect.consultationHeading}</h2>
          <p className="mt-2 text-sm text-[#526071] leading-relaxed max-w-3xl">
            {t2.civicConnect.consultationBody}
          </p>
        </section>
      </div>
    </div>
  );
}
