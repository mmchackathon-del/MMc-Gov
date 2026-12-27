import { useMemo, useRef, useState } from 'react';
import { ArrowRight, MapPin, Plus, Search, X } from 'lucide-react';
import { DEMO_QUICK_ACTIONS } from '../data/demoData';
import { BUTWAL_WARDS } from '../data/wards';
import type { CivicIssue, Language, QuickActionId } from '../types/civic';
import type { Translations } from '../i18n/translations';
import { searchDirectory } from '../utils/civicLogic';

const HERO_IMAGE_PATH = '/src/assets/images/butwal_civic_hero_1798346028438.jpg';

interface HeroSectionProps {
  lang: Language;
  t: Translations;
  issues: CivicIssue[];
  onOpenReport: (prefillTitle?: string) => void;
  onOpenTrack: (initialId?: string) => void;
  onOpenService: (id: QuickActionId) => void;
  onSelectIssueOnMap: (issue: CivicIssue) => void;
}

export function HeroSection({
  lang,
  t,
  issues,
  onOpenReport,
  onOpenTrack,
  onOpenService,
  onSelectIssueOnMap,
}: HeroSectionProps) {
  const [query, setQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(
    () => searchDirectory(issues, DEMO_QUICK_ACTIONS, BUTWAL_WARDS, query, lang),
    [issues, query, lang]
  );

  const hasAnyResults =
    results.issues.length > 0 || results.actions.length > 0 || results.wards.length > 0;
  const showDropdown = isSearchFocused && query.trim().length > 0;

  return (
    <section id="top" className="bg-white border-b border-[#DCE2EA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left column: Resident task entry */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-semibold text-[#526071] tracking-wide mb-3">
              {t.hero.eyebrow}
            </p>

            <h1 className="font-display font-extrabold text-[#0F1E33] tracking-tight leading-[1.08] text-[clamp(2.1rem,4.4vw,3.5rem)] [text-wrap:balance]">
              {t.hero.headline}
            </h1>

            <p className="mt-4 text-base sm:text-lg text-[#334155] leading-relaxed max-w-2xl">
              {t.hero.subtext}
            </p>

            {/* Search input with live suggestions */}
            <div className="relative mt-6 max-w-2xl">
              <label htmlFor="hero-civic-search" className="sr-only">
                {t.hero.searchLabel}
              </label>
              <div className="relative flex items-center">
                <Search
                  className="w-5 h-5 text-[#526071] absolute left-4 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  ref={inputRef}
                  id="hero-civic-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => window.setTimeout(() => setIsSearchFocused(false), 180)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setIsSearchFocused(false);
                    }
                    if (e.key === 'Enter' && query.trim()) {
                      if (/^btw-\d+$/i.test(query.trim())) {
                        onOpenTrack(query.trim().toUpperCase());
                      } else if (results.issues.length > 0) {
                        onSelectIssueOnMap(results.issues[0]);
                      } else {
                        onOpenReport(query.trim());
                      }
                      setIsSearchFocused(false);
                    }
                  }}
                  placeholder={t.hero.searchPlaceholder}
                  autoComplete="off"
                  className="w-full min-h-[52px] pl-12 pr-11 text-sm sm:text-base bg-[#F8FAFC] hover:bg-white focus:bg-white border border-[#CBD5E1] focus:border-[#0F1E33] rounded-lg text-[#0F172A] placeholder:text-[#64748B] transition-colors outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      inputRef.current?.focus();
                    }}
                    aria-label={t.hero.clearSearch}
                    className="absolute right-2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-md text-[#526071] hover:text-[#0F1E33] hover:bg-[#E2E8F0] cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              {showDropdown && (
                <div
                  role="region"
                  aria-label={t.hero.searchLabel}
                  className="absolute left-0 right-0 mt-1.5 bg-white border border-[#CBD5E1] rounded-lg shadow-xl z-30 max-h-[360px] overflow-y-auto divide-y divide-[#EEF2F6]"
                >
                  {!hasAnyResults ? (
                    <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <p className="text-sm text-[#526071]">{t.hero.searchNoResults}</p>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          onOpenReport(query.trim());
                          setIsSearchFocused(false);
                        }}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F1E33] hover:underline cursor-pointer shrink-0"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                        <span>{t.hero.searchReportPrompt}</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      {results.issues.length > 0 && (
                        <div className="p-2">
                          <p className="px-2.5 py-1 text-xs font-semibold text-[#526071]">
                            {t.hero.searchIssuesHeading}
                          </p>
                          {results.issues.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                onSelectIssueOnMap(item);
                                setIsSearchFocused(false);
                              }}
                              className="w-full px-2.5 py-2.5 text-left rounded-md hover:bg-[#F1F5F9] flex items-center justify-between gap-3 cursor-pointer"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-[#0F1E33] truncate">
                                  {item.title[lang]}
                                </p>
                                <p className="text-xs text-[#526071] truncate">
                                  {item.id} · {t.map.wardLabel} {item.ward} · {item.landmark[lang]}
                                </p>
                              </div>
                              <ArrowRight className="w-4 h-4 text-[#526071] shrink-0" aria-hidden="true" />
                            </button>
                          ))}
                        </div>
                      )}

                      {results.actions.length > 0 && (
                        <div className="p-2">
                          <p className="px-2.5 py-1 text-xs font-semibold text-[#526071]">
                            {t.hero.searchServicesHeading}
                          </p>
                          {results.actions.map((action) => (
                            <button
                              key={action.id}
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                onOpenService(action.id);
                                setIsSearchFocused(false);
                              }}
                              className="w-full px-2.5 py-2.5 text-left rounded-md hover:bg-[#F1F5F9] flex items-center justify-between gap-3 cursor-pointer"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-[#0F1E33] truncate">
                                  {action.title[lang]}
                                </p>
                                <p className="text-xs text-[#526071] truncate">
                                  {action.summary[lang]}
                                </p>
                              </div>
                              <ArrowRight className="w-4 h-4 text-[#526071] shrink-0" aria-hidden="true" />
                            </button>
                          ))}
                        </div>
                      )}

                      {results.wards.length > 0 && (
                        <div className="p-2">
                          <p className="px-2.5 py-1 text-xs font-semibold text-[#526071]">
                            {t.hero.searchWardsHeading}
                          </p>
                          {results.wards.map((ward) => (
                            <button
                              key={ward.number}
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                onOpenService('ward_services');
                                setIsSearchFocused(false);
                              }}
                              className="w-full px-2.5 py-2 text-left rounded-md hover:bg-[#F1F5F9] flex items-center gap-2.5 cursor-pointer"
                            >
                              <MapPin className="w-4 h-4 text-[#526071] shrink-0" aria-hidden="true" />
                              <span className="text-sm font-medium text-[#0F1E33]">
                                {ward.label[lang]}
                              </span>
                              <span className="text-xs text-[#526071] truncate">
                                {ward.areaHint[lang]}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Primary & Secondary CTAs */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenReport()}
                className="min-h-[48px] px-5 inline-flex items-center justify-center gap-2 text-sm sm:text-base font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.hero.reportCta}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenTrack()}
                className="min-h-[48px] px-5 inline-flex items-center justify-center gap-2 text-sm sm:text-base font-semibold text-[#0F1E33] bg-white hover:bg-[#F1F5F9] border border-[#0F1E33]/25 hover:border-[#0F1E33]/50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>{t.hero.trackCta}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right column: Editorial photograph of Butwal foothill corridor */}
          <div className="lg:col-span-5 flex">
            <div className="relative w-full min-h-[220px] sm:min-h-[280px] lg:min-h-[340px] rounded-xl overflow-hidden border border-[#DCE2EA] bg-gradient-to-br from-[#0F1E33] via-[#1E3A5F] to-[#2B5278]">
              {!imageFailed ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt={t.hero.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="w-full h-full object-cover object-center lg:h-full"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white">
                  <MapPin className="w-10 h-10 mb-3 text-slate-200" aria-hidden="true" />
                  <p className="font-display font-bold text-lg">{t.brand}</p>
                  <p className="text-sm text-slate-200 mt-1">{t.hero.eyebrow}</p>
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 pt-10 pb-3.5 px-4 bg-gradient-to-t from-[#0F1E33]/92 via-[#0F1E33]/55 to-transparent">
                <p className="text-xs font-medium text-white">{t.hero.imageCaption}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
