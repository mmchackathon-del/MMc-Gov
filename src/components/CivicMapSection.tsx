import { Component, Suspense, lazy, useState, type ReactNode } from 'react';
import {
  ArrowRight,
  Image as ImageIcon,
  List,
  Map as MapIcon,
  MapPin,
  WifiOff,
} from 'lucide-react';
import { REFERENCE_LANDMARKS } from '../data/wards';
import type { CivicIssue, Language, MapFilterCategory } from '../types/civic';
import type { Translations } from '../i18n/translations';
import { countIssuesByStatus } from '../utils/civicLogic';
import { StatusBadge } from './ui/StatusBadge';

const LazyButwalMap = lazy(() => import('./ButwalLeafletMap'));

interface MapErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

class MapErrorBoundary extends Component<MapErrorBoundaryProps, { hasError: boolean }> {
  constructor(props: MapErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface CivicMapSectionProps {
  lang: Language;
  t: Translations;
  allIssues: CivicIssue[];
  filteredIssues: CivicIssue[];
  activeFilter: MapFilterCategory;
  selectedIssue: CivicIssue | null;
  onFilterChange: (filter: MapFilterCategory) => void;
  onSelectIssue: (issue: CivicIssue) => void;
  onTrackIssue: (issueId: string) => void;
}

const FILTER_OPTIONS: MapFilterCategory[] = ['all', 'roads', 'waste', 'water', 'traffic'];

const PIN_BG: Record<CivicIssue['status'], string> = {
  pending: 'bg-[#B91C1C]',
  reported: 'bg-[#B91C1C]',
  under_review: 'bg-[#1D4ED8]',
  in_progress: 'bg-[#B45309]',
  resolved: 'bg-[#047857]',
};

/**
 * Offline schematic spatial grid centered on Butwal landmarks.
 * Used cleanly whenever OpenStreetMap tiles cannot be fetched so the page remains completely functional.
 */
function SchematicFallbackGrid({
  issues,
  selectedIssueId,
  lang,
  t,
  onSelectIssue,
}: {
  issues: CivicIssue[];
  selectedIssueId: string | null;
  lang: Language;
  t: Translations;
  onSelectIssue: (issue: CivicIssue) => void;
}) {
  const minLat = 27.656;
  const maxLat = 27.716;
  const minLng = 83.412;
  const maxLng = 83.474;

  const project = ([lat, lng]: [number, number]) => {
    const x = Math.min(92, Math.max(8, ((lng - minLng) / (maxLng - minLng)) * 100));
    const y = Math.min(90, Math.max(10, ((maxLat - lat) / (maxLat - minLat)) * 100));
    return { x, y };
  };

  return (
    <div className="w-full h-[380px] sm:h-[440px] lg:h-[480px] bg-[#EEF2F6] relative overflow-hidden p-4 flex flex-col">
      <div className="flex items-start justify-between gap-3 bg-white border border-[#DCE2EA] rounded-lg px-3.5 py-2.5 z-10">
        <div className="flex items-start gap-2.5 min-w-0">
          <WifiOff className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#0F1E33]">{t.map.tileFallbackTitle}</p>
            <p className="text-xs text-[#526071] mt-0.5">{t.map.tileFallbackDesc}</p>
          </div>
        </div>
      </div>

      <div className="relative flex-1 mt-3 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] overflow-hidden">
        {/* Subtle reference grid lines */}
        <svg className="absolute inset-0 w-full h-full" aria-hidden="true">
          <defs>
            <pattern id="butwal-grid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#E2E8F0" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#butwal-grid)" />
          {/* Approximate north-south highway corridor line */}
          <line x1="78%" y1="6%" x2="83%" y2="94%" stroke="#CBD5E1" strokeWidth="6" strokeLinecap="round" />
          <line x1="12%" y1="36%" x2="80%" y2="34%" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
        </svg>

        <div className="absolute top-2.5 left-3 text-[11px] font-medium text-[#526071]">
          {t.map.schematicTitle} · {t.map.schematicHint}
        </div>

        {/* Landmarks */}
        {REFERENCE_LANDMARKS.map((lm) => {
          const { x, y } = project(lm.coordinates);
          return (
            <div
              key={lm.id}
              style={{ left: `${x}%`, top: `${y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none flex items-center gap-1"
            >
              <span className="w-2 h-2 rounded-full bg-[#0F1E33]/50 border border-white" />
              <span className="text-[10px] font-semibold text-[#334155] bg-white/90 border border-[#DCE2EA] rounded px-1.5 py-0.5 whitespace-nowrap">
                {lm.name[lang]}
              </span>
            </div>
          );
        })}

        {/* Interactive issue pins */}
        {issues.map((issue) => {
          const { x, y } = project(issue.approximateCoordinates);
          const isSelected = issue.id === selectedIssueId;
          return (
            <button
              key={issue.id}
              type="button"
              onClick={() => onSelectIssue(issue)}
              style={{ left: `${x}%`, top: `${y}%` }}
              aria-label={`${issue.id}: ${issue.title[lang]}`}
              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md cursor-pointer transition-transform ${
                PIN_BG[issue.status]
              } ${isSelected ? 'w-8 h-8 ring-4 ring-[#0F1E33]/25 z-20 scale-110' : 'w-6 h-6 hover:scale-110 z-10'}`}
            />
          );
        })}
      </div>
    </div>
  );
}

export function CivicMapSection({
  lang,
  t,
  allIssues,
  filteredIssues,
  activeFilter,
  selectedIssue,
  onFilterChange,
  onSelectIssue,
  onTrackIssue,
}: CivicMapSectionProps) {
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [tileFailed, setTileFailed] = useState(false);

  const statusCounts = countIssuesByStatus(allIssues);

  const fallbackElement = (
    <SchematicFallbackGrid
      issues={filteredIssues}
      selectedIssueId={selectedIssue?.id ?? null}
      lang={lang}
      t={t}
      onSelectIssue={onSelectIssue}
    />
  );

  return (
    <section
      id="issue-map"
      aria-labelledby="issue-map-heading"
      className="bg-white border-y border-[#DCE2EA] py-10 sm:py-14"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-5">
          <div>
            <h2
              id="issue-map-heading"
              className="text-2xl sm:text-3xl font-bold text-[#0F1E33] tracking-tight"
            >
              {t.map.sectionTitle}
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-[#526071] max-w-2xl">
              {t.map.sectionSubtitle}
            </p>
          </div>

          {/* Map / List toggle for accessibility & low-bandwidth devices */}
          <div
            role="group"
            aria-label="View mode"
            className="inline-flex items-center p-1 bg-[#F1F5F9] border border-[#DCE2EA] rounded-lg self-start"
          >
            <button
              type="button"
              onClick={() => setViewMode('map')}
              aria-pressed={viewMode === 'map'}
              className={`min-h-[40px] px-3.5 inline-flex items-center gap-1.5 text-sm font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'map'
                  ? 'bg-white text-[#0F1E33] shadow-sm'
                  : 'text-[#526071] hover:text-[#0F1E33]'
              }`}
            >
              <MapIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.map.viewMap}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-pressed={viewMode === 'list'}
              className={`min-h-[40px] px-3.5 inline-flex items-center gap-1.5 text-sm font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-white text-[#0F1E33] shadow-sm'
                  : 'text-[#526071] hover:text-[#0F1E33]'
              }`}
            >
              <List className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.map.viewList}</span>
            </button>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-[#526071] bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg px-3.5 py-2.5 mb-5">
          {t.map.approxNotice}
        </p>

        {/* Filters + Status Legend */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div
            role="group"
            aria-label={t.map.filterGroupLabel}
            className="flex flex-wrap items-center gap-1.5"
          >
            {FILTER_OPTIONS.map((filterKey) => {
              const isActive = activeFilter === filterKey;
              return (
                <button
                  key={filterKey}
                  type="button"
                  onClick={() => onFilterChange(filterKey)}
                  aria-pressed={isActive}
                  className={`min-h-[44px] px-4 text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#0F1E33] text-white border-[#0F1E33]'
                      : 'bg-white text-[#334155] border-[#DCE2EA] hover:bg-[#F1F5F9] hover:text-[#0F1E33]'
                  }`}
                >
                  {t.map.filters[filterKey]}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-[13px] text-[#334155] tabular-nums">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="w-3 h-3 rounded-full bg-[#B91C1C]" aria-hidden="true" />
              <span>
                {t.statusLabels.pending} ({statusCounts.pending})
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="w-3 h-3 rounded-full bg-[#B45309]" aria-hidden="true" />
              <span>
                {t.statusLabels.in_progress} ({statusCounts.in_progress})
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="w-3 h-3 rounded-full bg-[#047857]" aria-hidden="true" />
              <span>
                {t.statusLabels.resolved} ({statusCounts.resolved})
              </span>
            </span>
          </div>
        </div>

        {/* Main Map + Selected Issue Inspector Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 rounded-xl overflow-hidden border border-[#DCE2EA] bg-[#F8FAFC] flex flex-col">
            {viewMode === 'map' ? (
              tileFailed ? (
                fallbackElement
              ) : (
                <MapErrorBoundary fallback={fallbackElement}>
                  <Suspense
                    fallback={
                      <div className="w-full h-[380px] sm:h-[440px] lg:h-[480px] flex items-center justify-center bg-[#F1F5F9] text-sm font-medium text-[#526071]">
                        {t.map.loadingMap}
                      </div>
                    }
                  >
                    <LazyButwalMap
                      issues={filteredIssues}
                      selectedIssueId={selectedIssue?.id ?? null}
                      lang={lang}
                      onSelectIssue={onSelectIssue}
                      onTileFailure={() => setTileFailed(true)}
                    />
                  </Suspense>
                </MapErrorBoundary>
              )
            ) : (
              <div className="h-[380px] sm:h-[440px] lg:h-[480px] overflow-y-auto divide-y divide-[#EEF2F6] bg-white">
                {filteredIssues.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center p-6 text-center">
                    <p className="text-sm text-[#526071]">{t.map.noFilteredIssues}</p>
                    <button
                      type="button"
                      onClick={() => onFilterChange('all')}
                      className="mt-3 min-h-[44px] px-4 text-sm font-semibold text-[#0F1E33] border border-[#DCE2EA] rounded-lg hover:bg-[#F1F5F9] cursor-pointer"
                    >
                      {t.map.resetFilter}
                    </button>
                  </div>
                ) : (
                  filteredIssues.map((issue) => {
                    const isSelected = selectedIssue?.id === issue.id;
                    return (
                      <button
                        key={issue.id}
                        type="button"
                        onClick={() => onSelectIssue(issue)}
                        className={`w-full text-left px-4 py-3.5 sm:px-5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 cursor-pointer ${
                          isSelected ? 'bg-[#F1F5F9]' : 'hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#0F1E33] leading-snug">
                            {issue.title[lang]}
                          </p>
                          <p className="mt-1 text-xs text-[#526071] tabular-nums">
                            <span className="font-mono font-semibold text-[#334155]">{issue.id}</span>
                            {' · '}
                            {t.categories[issue.category]}
                            {' · '}
                            {t.map.wardLabel} {issue.ward}
                            {' · '}
                            {issue.landmark[lang]}
                          </p>
                        </div>
                        <div className="shrink-0">
                          <StatusBadge
                            status={issue.status}
                            label={t.statusLabels[issue.status]}
                            compact
                          />
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            )}

            {/* Quick bottom strip showing filtered count and clickable reference landmarks */}
            <div className="px-4 py-2.5 bg-[#F8FAFC] border-t border-[#DCE2EA] flex flex-wrap items-center justify-between gap-2 text-xs text-[#526071]">
              <span className="font-medium tabular-nums">
                {t.map.showingCount} {filteredIssues.length} / {allIssues.length}
              </span>
              <span>
                {REFERENCE_LANDMARKS.map((lm) => lm.name[lang]).join(' · ')}
              </span>
            </div>
          </div>

          {/* Right Panel: Selected Issue Detail Card */}
          <div className="lg:col-span-4 rounded-xl border border-[#DCE2EA] bg-white p-5 flex flex-col justify-between">
            {selectedIssue ? (
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="font-mono text-xs font-semibold text-[#334155] tabular-nums">
                    {selectedIssue.id}
                  </span>
                  <StatusBadge
                    status={selectedIssue.status}
                    label={t.statusLabels[selectedIssue.status]}
                    compact
                  />
                </div>

                <h3 className="mt-3 text-lg font-bold text-[#0F1E33] leading-snug">
                  {selectedIssue.title[lang]}
                </h3>

                <p className="mt-1.5 text-xs text-[#526071]">
                  {selectedIssue.isUserSubmittedInSession
                    ? t.map.sessionRecordLabel
                    : t.map.demoRecordLabel}
                  {' · '}
                  {t.map.approxBadge}
                </p>

                {/* Photo preview or accessible placeholder */}
                <div className="mt-4 rounded-lg border border-[#DCE2EA] bg-[#F1F5F9] overflow-hidden aspect-[16/9] flex flex-col items-center justify-center text-center p-3">
                  {selectedIssue.photoPreviewUrl ? (
                    <img
                      src={selectedIssue.photoPreviewUrl}
                      alt={selectedIssue.photoLabel?.[lang] ?? t.map.photoPlaceholderTitle}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <>
                      <ImageIcon className="w-6 h-6 text-[#64748B] mb-1.5" aria-hidden="true" />
                      <p className="text-xs font-medium text-[#526071]">
                        {selectedIssue.photoLabel?.[lang] ?? t.map.photoPlaceholderTitle}
                      </p>
                    </>
                  )}
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs border-t border-[#EEF2F6] pt-3.5">
                  <div>
                    <dt className="text-[#526071]">{t.map.categoryLabel}</dt>
                    <dd className="font-semibold text-[#0F1E33] mt-0.5">
                      {t.categories[selectedIssue.category]}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#526071]">{t.map.wardLabel}</dt>
                    <dd className="font-semibold text-[#0F1E33] mt-0.5 tabular-nums">
                      {t.map.wardLabel} {selectedIssue.ward}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-[#526071]">{t.map.reportedLabel}</dt>
                    <dd className="font-semibold text-[#0F1E33] mt-0.5">
                      {selectedIssue.reportedAt[lang]} · {selectedIssue.landmark[lang]}
                    </dd>
                  </div>
                </dl>

                <p className="mt-3 text-sm text-[#334155] leading-relaxed">
                  {selectedIssue.description[lang]}
                </p>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
                <MapPin className="w-8 h-8 text-[#64748B] mb-2" aria-hidden="true" />
                <p className="text-sm font-bold text-[#0F1E33]">{t.map.selectedEmpty}</p>
                <p className="mt-1 text-sm text-[#526071] max-w-xs">{t.map.selectIssuePrompt}</p>
              </div>
            )}

            {selectedIssue && (
              <button
                type="button"
                onClick={() => onTrackIssue(selectedIssue.id)}
                className="mt-5 w-full min-h-[44px] px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg transition-colors cursor-pointer"
              >
                <span>{t.map.trackThisId}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Always-accessible compact directory of filtered issues below the map */}
        {viewMode === 'map' && filteredIssues.length > 0 && (
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredIssues.map((issue) => {
              const isSelected = selectedIssue?.id === issue.id;
              return (
                <button
                  key={issue.id}
                  type="button"
                  onClick={() => onSelectIssue(issue)}
                  className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#F1F5F9] border-[#0F1E33]'
                      : 'bg-white border-[#DCE2EA] hover:border-[#94A3B8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#334155] tabular-nums">
                      {issue.id}
                    </span>
                    <StatusBadge
                      status={issue.status}
                      label={t.statusLabels[issue.status]}
                      compact
                    />
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[#0F1E33] line-clamp-1">
                    {issue.title[lang]}
                  </p>
                  <p className="mt-0.5 text-xs text-[#526071] truncate">
                    {t.categories[issue.category]} · {t.map.wardLabel} {issue.ward} ·{' '}
                    {issue.landmark[lang]}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
