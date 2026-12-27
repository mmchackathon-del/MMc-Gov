import { Component, Suspense, lazy, useMemo, useState, type ReactNode } from 'react';
import { ArrowRight, Layers, List, Map as MapIcon, MapPin, Search, WifiOff } from 'lucide-react';
import { BUTWAL_WARDS, REFERENCE_LANDMARKS } from '../data/wards';
import type {
  CivicIssue,
  Language,
  MapFilterCategory,
  MapLayerKey,
  PageRoute,
} from '../types/civic';
import type { Translations } from '../i18n/translations';
import type { Phase2Translations } from '../i18n/phase2Translations';
import { civicRepository } from '../services/civicRepository';
import { matchesMapFilter } from '../utils/civicLogic';
import type { ExploreSelection } from '../components/ExploreLeafletMap';
import { PageHeaderBanner } from '../components/PageHeaderBanner';
import { StatusBadge } from '../components/ui/StatusBadge';

const LazyExploreMap = lazy(() => import('../components/ExploreLeafletMap'));

class MapBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  constructor(props: { fallback: ReactNode; children: ReactNode }) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

interface ExplorePageProps {
  lang: Language;
  t: Translations;
  t2: Phase2Translations;
  issues: CivicIssue[];
  selectedWard: number | 'all';
  onWardChange: (ward: number | 'all') => void;
  onNavigate: (route: PageRoute) => void;
  onTrackIssue: (issueId: string) => void;
}

const ALL_LAYERS: MapLayerKey[] = [
  'issues',
  'projects',
  'municipal_offices',
  'ward_offices',
  'hospitals',
  'schools',
  'parks',
  'emergency',
  'waste_sites',
  'facilities',
];

const ISSUE_FILTER_CATS: MapFilterCategory[] = [
  'all',
  'roads',
  'waste',
  'water',
  'traffic',
  'streetlights',
  'infrastructure',
];

export function ExplorePage({
  lang,
  t,
  t2,
  issues,
  selectedWard,
  onWardChange,
  onNavigate,
  onTrackIssue,
}: ExplorePageProps) {
  const [activeLayers, setActiveLayers] = useState<Set<MapLayerKey>>(
    new Set(['issues', 'municipal_offices', 'ward_offices', 'hospitals', 'parks', 'projects'])
  );
  const [issueCategory, setIssueCategory] = useState<MapFilterCategory>('all');
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [tileFailed, setTileFailed] = useState(false);
  const [selected, setSelected] = useState<ExploreSelection | null>(
    issues[0] ? { kind: 'issue', id: issues[0].id } : null
  );

  const allLocations = civicRepository.getMapLocations();
  const allProjects = civicRepository.getProjects();

  const toggleLayer = (key: MapLayerKey) => {
    setActiveLayers((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const q = query.trim().toLowerCase();

  const filteredIssues = useMemo(() => {
    if (!activeLayers.has('issues')) return [];
    return issues.filter((issue) => {
      if (selectedWard !== 'all' && issue.ward !== selectedWard) return false;
      if (!matchesMapFilter(issue.category, issueCategory)) return false;
      if (!q) return true;
      return (
        issue.id.toLowerCase().includes(q) ||
        issue.title[lang].toLowerCase().includes(q) ||
        issue.landmark[lang].toLowerCase().includes(q)
      );
    });
  }, [issues, activeLayers, selectedWard, issueCategory, q, lang]);

  const filteredLocations = useMemo(() => {
    return allLocations.filter((loc) => {
      if (!activeLayers.has(loc.layer)) return false;
      if (selectedWard !== 'all' && loc.ward !== null && loc.ward !== selectedWard) return false;
      if (!q) return true;
      return (
        loc.title[lang].toLowerCase().includes(q) ||
        loc.areaLabel[lang].toLowerCase().includes(q)
      );
    });
  }, [allLocations, activeLayers, selectedWard, q, lang]);

  const filteredProjects = useMemo(() => {
    if (!activeLayers.has('projects')) return [];
    return allProjects.filter((p) => {
      if (selectedWard !== 'all' && p.ward !== null && p.ward !== selectedWard) return false;
      if (!q) return true;
      return p.name[lang].toLowerCase().includes(q) || p.location[lang].toLowerCase().includes(q);
    });
  }, [allProjects, activeLayers, selectedWard, q, lang]);

  const totalPins = filteredIssues.length + filteredLocations.length + filteredProjects.length;

  const selectedIssue =
    selected?.kind === 'issue' ? issues.find((i) => i.id === selected.id) ?? null : null;
  const selectedLocation =
    selected?.kind === 'location' ? allLocations.find((l) => l.id === selected.id) ?? null : null;
  const selectedProject =
    selected?.kind === 'project' ? allProjects.find((p) => p.id === selected.id) ?? null : null;

  const offlineFallback = (
    <div className="w-full h-[460px] lg:h-[580px] bg-[#EEF2F6] p-4 flex flex-col">
      <div className="flex items-start gap-2.5 bg-white border border-[#DCE2EA] rounded-lg px-3.5 py-2.5">
        <WifiOff className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs text-[#334155]">
          <strong>{t.map.tileFallbackTitle}:</strong> {t.map.tileFallbackDesc}
        </p>
      </div>
      <div className="flex-1 mt-3 rounded-lg border border-[#CBD5E1] bg-white overflow-y-auto divide-y divide-[#EEF2F6]">
        {filteredIssues.map((issue) => (
          <button
            key={issue.id}
            type="button"
            onClick={() => setSelected({ kind: 'issue', id: issue.id })}
            className="w-full text-left px-4 py-3 hover:bg-[#F8FAFC] flex items-center justify-between gap-2 cursor-pointer"
          >
            <span className="text-sm font-semibold text-[#0F1E33] truncate">{issue.title[lang]}</span>
            <StatusBadge status={issue.status} label={t.statusLabels[issue.status]} compact />
          </button>
        ))}
        {filteredLocations.map((loc) => (
          <button
            key={loc.id}
            type="button"
            onClick={() => setSelected({ kind: 'location', id: loc.id })}
            className="w-full text-left px-4 py-3 hover:bg-[#F8FAFC] flex items-center justify-between gap-2 cursor-pointer"
          >
            <span className="text-sm font-semibold text-[#0F1E33] truncate">{loc.title[lang]}</span>
            <span className="text-xs text-[#526071]">{t2.explore.layers[loc.layer]}</span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div>
      <PageHeaderBanner
        homeLabel={t2.utility.homeBreadcrumb}
        currentLabel={t2.nav.explore}
        title={t2.explore.title}
        subtitle={t2.explore.subtitle}
        onNavigateHome={() => onNavigate('home')}
        actions={
          <div role="group" aria-label="Map or list" className="inline-flex p-1 bg-[#F1F5F9] border border-[#DCE2EA] rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('map')}
              aria-pressed={viewMode === 'map'}
              className={`min-h-[38px] px-3 inline-flex items-center gap-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                viewMode === 'map' ? 'bg-white text-[#0F1E33] shadow-sm' : 'text-[#526071]'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t2.explore.viewMapAlt}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-pressed={viewMode === 'list'}
              className={`min-h-[38px] px-3 inline-flex items-center gap-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                viewMode === 'list' ? 'bg-white text-[#0F1E33] shadow-sm' : 'text-[#526071]'
              }`}
            >
              <List className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t2.explore.viewListAlt}</span>
            </button>
          </div>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#526071] bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg px-4 py-2.5">
          <span>{t2.explore.approxBanner}</span>
          <span className="shrink-0 font-medium">{t2.explore.boundaryDisclaimer}</span>
        </div>

        {/* Controls Bar */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#526071] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t2.explore.searchPlaceholder}
              className="w-full min-h-[44px] pl-10 pr-4 text-sm bg-white border border-[#CBD5E1] focus:border-[#0F1E33] rounded-lg outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label={t2.explore.wardFilterLabel}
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
          </div>

          <div className="md:col-span-4">
            <select
              aria-label={t2.explore.categoryFilterLabel}
              value={issueCategory}
              onChange={(e) => setIssueCategory(e.target.value as MapFilterCategory)}
              className="w-full min-h-[44px] px-3 text-sm bg-white border border-[#CBD5E1] rounded-lg outline-none"
            >
              {ISSUE_FILTER_CATS.map((c) => (
                <option key={c} value={c}>
                  {c === 'all' ? t.map.filters.all : t.categories[c]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Toggleable Layer Strip */}
        <div className="bg-white border border-[#DCE2EA] rounded-xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <p className="text-xs font-bold text-[#0F1E33] inline-flex items-center gap-1.5">
              <Layers className="w-4 h-4" aria-hidden="true" />
              <span>{t2.explore.layersTitle}</span>
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setIssueCategory('all');
                onWardChange('all');
                setActiveLayers(new Set(ALL_LAYERS));
              }}
              className="text-xs font-semibold text-[#0F1E33] hover:underline cursor-pointer"
            >
              {t2.explore.resetFilters}
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ALL_LAYERS.map((layer) => {
              const on = activeLayers.has(layer);
              return (
                <button
                  key={layer}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleLayer(layer)}
                  className={`min-h-[36px] px-3 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                    on
                      ? 'bg-[#0F1E33] text-white border-[#0F1E33]'
                      : 'bg-[#F8FAFC] text-[#526071] border-[#DCE2EA] hover:bg-[#F1F5F9]'
                  }`}
                >
                  {t2.explore.layers[layer]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Map + Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 rounded-xl overflow-hidden border border-[#DCE2EA] bg-white flex flex-col">
            {viewMode === 'map' ? (
              tileFailed ? (
                offlineFallback
              ) : (
                <MapBoundary fallback={offlineFallback}>
                  <Suspense
                    fallback={
                      <div className="w-full h-[460px] lg:h-[580px] flex items-center justify-center bg-[#F1F5F9] text-sm text-[#526071]">
                        {t.map.loadingMap}
                      </div>
                    }
                  >
                    <LazyExploreMap
                      issues={filteredIssues}
                      locations={filteredLocations}
                      projects={filteredProjects}
                      selected={selected}
                      lang={lang}
                      onSelect={setSelected}
                      onTileFailure={() => setTileFailed(true)}
                    />
                  </Suspense>
                </MapBoundary>
              )
            ) : (
              <div className="h-[460px] lg:h-[580px] overflow-y-auto divide-y divide-[#EEF2F6]">
                {totalPins === 0 ? (
                  <div className="p-10 text-center text-sm text-[#526071]">{t2.explore.noLocationMatch}</div>
                ) : (
                  <>
                    {filteredIssues.map((issue) => (
                      <button
                        key={issue.id}
                        type="button"
                        onClick={() => setSelected({ kind: 'issue', id: issue.id })}
                        className="w-full text-left px-4 py-3.5 hover:bg-[#F8FAFC] flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#0F1E33] truncate">{issue.title[lang]}</p>
                          <p className="text-xs text-[#526071]">
                            {issue.id} · {t.map.wardLabel} {issue.ward} · {issue.landmark[lang]}
                          </p>
                        </div>
                        <StatusBadge status={issue.status} label={t.statusLabels[issue.status]} compact />
                      </button>
                    ))}
                    {filteredProjects.map((proj) => (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => setSelected({ kind: 'project', id: proj.id })}
                        className="w-full text-left px-4 py-3.5 hover:bg-[#F8FAFC] flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#0F1E33] truncate">{proj.name[lang]}</p>
                          <p className="text-xs text-[#526071]">{proj.location[lang]}</p>
                        </div>
                        <span className="text-xs font-semibold text-[#4338CA]">{t2.development.statuses[proj.status]}</span>
                      </button>
                    ))}
                    {filteredLocations.map((loc) => (
                      <button
                        key={loc.id}
                        type="button"
                        onClick={() => setSelected({ kind: 'location', id: loc.id })}
                        className="w-full text-left px-4 py-3.5 hover:bg-[#F8FAFC] flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#0F1E33] truncate">{loc.title[lang]}</p>
                          <p className="text-xs text-[#526071]">{loc.areaLabel[lang]}</p>
                        </div>
                        <span className="text-xs font-semibold text-[#334155]">{t2.explore.layers[loc.layer]}</span>
                      </button>
                    ))}
                  </>
                )}
              </div>
            )}

            <div className="px-4 py-2.5 bg-[#F8FAFC] border-t border-[#DCE2EA] flex flex-wrap items-center justify-between gap-2 text-xs text-[#526071]">
              <span className="font-semibold tabular-nums">
                {t2.explore.resultsCount} {totalPins}
              </span>
              <span>{REFERENCE_LANDMARKS.map((l) => l.name[lang]).join(' · ')}</span>
            </div>
          </div>

          {/* Inspector Drawer */}
          <aside className="lg:col-span-4 rounded-xl border border-[#DCE2EA] bg-white p-5 flex flex-col justify-between">
            {selectedIssue ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#334155]">{selectedIssue.id}</span>
                  <StatusBadge status={selectedIssue.status} label={t.statusLabels[selectedIssue.status]} compact />
                </div>
                <h2 className="text-lg font-bold text-[#0F1E33] leading-snug">{selectedIssue.title[lang]}</h2>
                <p className="text-xs text-[#526071]">
                  {t.categories[selectedIssue.category]} · {t.map.wardLabel} {selectedIssue.ward} · {selectedIssue.landmark[lang]}
                </p>
                <p className="text-sm text-[#334155] leading-relaxed">{selectedIssue.description[lang]}</p>
                <p className="text-xs text-[#64748B] border-t border-[#EEF2F6] pt-3">{t2.explore.noPiiNote}</p>
                <div className="pt-2 space-y-2">
                  <button
                    type="button"
                    onClick={() => onTrackIssue(selectedIssue.id)}
                    className="w-full min-h-[44px] px-4 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{t2.explore.openTracking}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('civic-connect')}
                    className="w-full min-h-[42px] px-4 text-xs font-semibold text-[#0F1E33] bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg cursor-pointer"
                  >
                    {t2.explore.openRelatedUpdate}
                  </button>
                </div>
              </div>
            ) : selectedProject ? (
              <div className="space-y-3">
                <span className="font-mono text-xs font-bold text-[#4338CA]">{selectedProject.id}</span>
                <h2 className="text-lg font-bold text-[#0F1E33]">{selectedProject.name[lang]}</h2>
                <p className="text-xs text-[#526071]">
                  {t2.development.categories[selectedProject.category]} · {t2.development.statuses[selectedProject.status]} · {selectedProject.location[lang]}
                </p>
                <p className="text-sm text-[#334155] leading-relaxed">{selectedProject.description[lang]}</p>
                <button
                  type="button"
                  onClick={() => onNavigate('development')}
                  className="w-full min-h-[44px] px-4 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{t2.explore.openRelatedProject}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ) : selectedLocation ? (
              <div className="space-y-3">
                <span className="text-xs font-bold text-[#526071]">{t2.explore.layers[selectedLocation.layer]}</span>
                <h2 className="text-lg font-bold text-[#0F1E33]">{selectedLocation.title[lang]}</h2>
                <p className="text-xs text-[#526071]">
                  {selectedLocation.ward ? `${t.map.wardLabel} ${selectedLocation.ward} · ` : ''}
                  {selectedLocation.areaLabel[lang]}
                </p>
                <p className="text-sm text-[#334155] leading-relaxed">{selectedLocation.description[lang]}</p>
                {selectedLocation.relatedRoute && (
                  <button
                    type="button"
                    onClick={() => onNavigate(selectedLocation.relatedRoute!)}
                    className="w-full min-h-[44px] px-4 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{selectedLocation.relatedRouteLabel?.[lang]}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-10">
                <MapPin className="w-8 h-8 text-[#64748B] mb-2" aria-hidden="true" />
                <p className="text-sm text-[#526071]">{t2.explore.selectedEmpty}</p>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
