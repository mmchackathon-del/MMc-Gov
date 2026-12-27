import { useMemo, useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import type { CivicUpdate, Language } from '../types/civic';
import type { Translations } from '../i18n/translations';
import type { Phase2Translations } from '../i18n/phase2Translations';
import { StatusBadge } from './ui/StatusBadge';

interface RecentCivicUpdatesSectionProps {
  updates: CivicUpdate[];
  selectedWard: number | 'all';
  lang: Language;
  t: Translations;
  t2: Phase2Translations['recentUpdates'];
  onViewDetails: (update: CivicUpdate) => void;
  onViewAll: () => void;
}

type QuickFilter = 'all' | 'citizen' | 'official' | 'infra';

export function RecentCivicUpdatesSection({
  updates,
  selectedWard,
  lang,
  t,
  t2,
  onViewDetails,
  onViewAll,
}: RecentCivicUpdatesSectionProps) {
  const [filter, setFilter] = useState<QuickFilter>('all');

  const filtered = useMemo(() => {
    return updates.filter((u) => {
      if (selectedWard !== 'all' && u.ward !== null && u.ward !== selectedWard) return false;
      if (filter === 'citizen') return u.sourceType === 'citizen_report';
      if (filter === 'official')
        return u.sourceType === 'municipal_announcement' || u.sourceType === 'department_update';
      if (filter === 'infra')
        return (
          u.category === 'roads' ||
          u.category === 'waste' ||
          u.category === 'water' ||
          u.category === 'drainage' ||
          u.category === 'traffic'
        );
      return true;
    });
  }, [updates, filter, selectedWard]);

  const featured = filtered.find((u) => u.isFeatured) ?? filtered[0] ?? null;
  const listItems = filtered.filter((u) => u.id !== featured?.id).slice(0, 5);

  const getStatusLabel = (status: CivicUpdate['status']) => {
    if (status === 'notice') return lang === 'en' ? 'Notice' : 'सूचना';
    if (status === 'active') return lang === 'en' ? 'Active' : 'सक्रिय';
    if (status === 'completed') return lang === 'en' ? 'Completed' : 'सम्पन्न';
    return t.statusLabels[status];
  };

  const getCategoryLabel = (cat: CivicUpdate['category']) => {
    if (cat === 'notice') return lang === 'en' ? 'Notice' : 'सूचना';
    if (cat === 'public_service') return lang === 'en' ? 'Public Service' : 'सार्वजनिक सेवा';
    if (cat === 'community') return lang === 'en' ? 'Community' : 'समुदाय';
    return t.categories[cat];
  };

  return (
    <section
      id="recent-updates"
      aria-labelledby="recent-updates-heading"
      className="bg-white border-y border-[#DCE2EA] py-10 sm:py-14"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
          <div>
            <h2
              id="recent-updates-heading"
              className="text-2xl sm:text-3xl font-bold text-[#0F1E33] tracking-tight"
            >
              {t2.title}
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-[#526071] max-w-2xl">
              {t2.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onViewAll}
            className="min-h-[44px] px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-[#0F1E33] bg-[#F1F5F9] hover:bg-[#E2E8F0] border border-[#DCE2EA] rounded-lg transition-colors whitespace-nowrap self-start cursor-pointer"
          >
            <span>{t2.viewAllBtn}</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-[#526071] bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg px-3.5 py-2.5 mb-5">
          {t2.sourceDistinctionNote}
        </p>

        {/* Quick filters */}
        <div className="flex flex-wrap items-center gap-1.5 mb-6" role="group" aria-label="Filter updates">
          {(
            [
              { key: 'all', label: t2.filterAll },
              { key: 'citizen', label: t2.filterCitizen },
              { key: 'official', label: t2.filterOfficial },
              { key: 'infra', label: t2.filterInfra },
            ] as const
          ).map((item) => {
            const active = filter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setFilter(item.key)}
                aria-pressed={active}
                className={`min-h-[40px] px-3.5 text-xs sm:text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#0F1E33] text-white border-[#0F1E33]'
                    : 'bg-white text-[#334155] border-[#DCE2EA] hover:bg-[#F1F5F9]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {!featured ? (
          <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-8 text-center text-sm text-[#526071]">
            {t2.empty}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Featured Update */}
            <article className="lg:col-span-5 rounded-xl border border-[#DCE2EA] bg-[#F8FAFC] p-5 sm:p-6 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-bold text-[#0F1E33] uppercase tracking-wider">
                    {t2.featuredLabel}
                  </span>
                  <StatusBadge
                    status={featured.status}
                    label={getStatusLabel(featured.status)}
                    compact
                  />
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-[#0F1E33] leading-snug">
                  {featured.title[lang]}
                </h3>

                <p className="mt-2.5 text-sm text-[#334155] leading-relaxed">
                  {featured.shortDescription[lang]}
                </p>

                <dl className="mt-5 pt-4 border-t border-[#DCE2EA] space-y-2 text-xs text-[#334155]">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#526071]">{t2.modal.issuerLabel}</dt>
                    <dd className="font-semibold text-[#0F1E33] text-right">
                      {featured.sourceLabel[lang]}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#526071]">{t2.modal.locationLabel}</dt>
                    <dd className="font-medium text-right">
                      {featured.ward ? `${t.map.wardLabel} ${featured.ward}` : ''}
                      {featured.ward && featured.location ? ' · ' : ''}
                      {featured.location?.[lang] ?? ''}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#526071]">{t2.modal.dateLabel}</dt>
                    <dd className="font-medium text-right">{featured.displayDate[lang]}</dd>
                  </div>
                </dl>
              </div>

              <button
                type="button"
                onClick={() => onViewDetails(featured)}
                className="mt-5 w-full min-h-[44px] px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg transition-colors cursor-pointer"
              >
                <span>{t2.viewDetailsBtn}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </article>

            {/* Chronological List */}
            <div className="lg:col-span-7 divide-y divide-[#E2E8F0] border border-[#DCE2EA] rounded-xl bg-white overflow-hidden">
              {listItems.map((item) => (
                <article
                  key={item.id}
                  className="p-4 sm:p-5 hover:bg-[#F8FAFC] transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[#526071] flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span
                        className={`font-semibold ${
                          item.sourceType === 'citizen_report'
                            ? 'text-[#B45309]'
                            : item.sourceType === 'municipal_announcement'
                              ? 'text-[#047857]'
                              : 'text-[#334155]'
                        }`}
                      >
                        {item.sourceLabel[lang]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{getCategoryLabel(item.category)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.displayDate[lang]}</span>
                    </p>

                    <h3 className="mt-1.5 text-base font-bold text-[#0F1E33] leading-snug">
                      {item.title[lang]}
                    </h3>

                    <p className="mt-1 text-sm text-[#526071] line-clamp-2 leading-relaxed">
                      {item.shortDescription[lang]}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#334155]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#64748B]" aria-hidden="true" />
                        <span>
                          {item.ward ? `${t.map.wardLabel} ${item.ward}` : ''}
                          {item.ward && item.location ? ' · ' : ''}
                          {item.location?.[lang] ?? ''}
                        </span>
                      </span>
                      <StatusBadge status={item.status} label={getStatusLabel(item.status)} compact />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onViewDetails(item)}
                    className="min-h-[40px] px-3.5 text-xs font-semibold text-[#0F1E33] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg whitespace-nowrap self-start cursor-pointer"
                  >
                    {t2.viewDetailsBtn}
                  </button>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
