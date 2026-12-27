import { useMemo, useState } from 'react';
import { Building2, ExternalLink, MapPin, Phone, Search, Trees } from 'lucide-react';
import { OFFICIAL_BUTWAL_PORTAL_URL } from '../data/demoData';
import type { Language, PageRoute } from '../types/civic';
import type { Phase2Translations } from '../i18n/phase2Translations';
import { civicRepository } from '../services/civicRepository';
import { sanitizeExternalUrl } from '../utils/civicLogic';
import { PageHeaderBanner } from '../components/PageHeaderBanner';

interface CityPageProps {
  lang: Language;
  t2: Phase2Translations;
  selectedWard: number | 'all';
  onNavigate: (route: PageRoute) => void;
  onSelectWard: (ward: number | 'all') => void;
}

type CityTab = 'overview' | 'wards' | 'offices' | 'facilities' | 'infrastructure' | 'environment';

export function CityPage({ lang, t2, selectedWard, onNavigate, onSelectWard }: CityPageProps) {
  const [tab, setTab] = useState<CityTab>('overview');
  const [query, setQuery] = useState('');

  const facts = civicRepository.getCityFacts();
  const wards = civicRepository.getWards();
  const departments = civicRepository.getDepartments();
  const facilities = civicRepository.getFacilities();
  const safePortal = sanitizeExternalUrl(OFFICIAL_BUTWAL_PORTAL_URL) ?? 'https://butwalmun.gov.np';

  const filteredWards = useMemo(() => {
    const q = query.trim().toLowerCase();
    return wards.filter((w) => {
      if (selectedWard !== 'all' && w.number !== selectedWard) return false;
      if (!q) return true;
      return (
        String(w.number).includes(q) ||
        w.label[lang].toLowerCase().includes(q) ||
        w.areaHint[lang].toLowerCase().includes(q) ||
        w.areaHint.en.toLowerCase().includes(q)
      );
    });
  }, [wards, query, selectedWard, lang]);

  const filteredFacilities = useMemo(() => {
    const q = query.trim().toLowerCase();
    return facilities.filter((f) => {
      if (tab === 'environment' && f.type !== 'park' && f.type !== 'environment' && f.type !== 'waste_site') {
        return false;
      }
      if (tab === 'infrastructure' && f.type !== 'municipal_office' && f.type !== 'waste_site' && f.type !== 'environment') {
        return false;
      }
      if (!q) return true;
      return (
        f.name[lang].toLowerCase().includes(q) ||
        f.description[lang].toLowerCase().includes(q) ||
        f.areaLabel[lang].toLowerCase().includes(q)
      );
    });
  }, [facilities, query, tab, lang]);

  const tabs: Array<{ id: CityTab; label: string }> = [
    { id: 'overview', label: t2.city.tabs.overview },
    { id: 'wards', label: t2.city.tabs.wards },
    { id: 'offices', label: t2.city.tabs.offices },
    { id: 'facilities', label: t2.city.tabs.facilities },
    { id: 'infrastructure', label: t2.city.tabs.infrastructure },
    { id: 'environment', label: t2.city.tabs.environment },
  ];

  return (
    <div>
      <PageHeaderBanner
        homeLabel={t2.utility.homeBreadcrumb}
        currentLabel={t2.nav.city}
        title={t2.city.title}
        subtitle={t2.city.subtitle}
        onNavigateHome={() => onNavigate('home')}
        actions={
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="min-h-[44px] px-4 inline-flex items-center gap-2 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg cursor-pointer"
          >
            <MapPin className="w-4 h-4" aria-hidden="true" />
            <span>{t2.city.viewOnMap}</span>
          </button>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        {/* Sub-navigation tabs */}
        <div role="tablist" aria-label={t2.city.title} className="flex flex-wrap gap-1.5 border-b border-[#DCE2EA] pb-3">
          {tabs.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  setTab(item.id);
                  setQuery('');
                }}
                className={`min-h-[42px] px-4 text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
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

        <p className="text-xs sm:text-sm text-[#526071] bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg px-4 py-2.5">
          {t2.city.demoNote}
        </p>

        {/* Overview tab */}
        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="bg-white border border-[#DCE2EA] rounded-xl p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="text-xl sm:text-2xl font-bold text-[#0F1E33]">
                  {t2.city.verifiedFactsTitle}
                </h2>
                <span className="text-xs font-semibold text-[#047857] bg-[#ECFDF5] border border-[#A7F3D0] rounded px-2.5 py-1">
                  {t2.city.verifiedBadge}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                {[
                  { label: t2.city.labels.population, value: facts.population[lang] },
                  { label: t2.city.labels.area, value: facts.area[lang] },
                  { label: t2.city.labels.elevation, value: facts.elevation[lang] },
                  { label: t2.city.labels.wards, value: String(facts.wardsCount) },
                  { label: t2.city.labels.upgraded, value: facts.upgradedDate[lang] },
                  { label: t2.city.labels.historical, value: facts.historicalName[lang] },
                  { label: t2.city.labels.river, value: facts.majorRiver[lang] },
                  { label: t2.city.labels.east, value: facts.boundaries.east[lang] },
                ].map((stat) => (
                  <div key={stat.label} className="p-4 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                    <p className="text-xs font-medium text-[#526071]">{stat.label}</p>
                    <p className="mt-1 text-base font-bold text-[#0F1E33] tabular-nums">{stat.value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-5 border-t border-[#EEF2F6] flex flex-wrap items-center justify-between gap-4">
                <div className="text-sm text-[#334155]">
                  <span className="font-semibold text-[#0F1E33]">{t2.city.labels.boundaries}: </span>
                  {t2.city.labels.east}: {facts.boundaries.east[lang]} ·{' '}
                  {t2.city.labels.west}: {facts.boundaries.west[lang]} ·{' '}
                  {t2.city.labels.north}: {facts.boundaries.north[lang]} ·{' '}
                  {t2.city.labels.south}: {facts.boundaries.south[lang]}
                </div>
                <a
                  href={safePortal}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F1E33] hover:underline"
                >
                  <span>butwalmun.gov.np</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        )}

        {/* 19-Ward Directory */}
        {tab === 'wards' && (
          <div className="space-y-4">
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-[#526071] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t2.city.wardSearchPlaceholder}
                className="w-full min-h-[44px] pl-10 pr-4 text-sm bg-white border border-[#CBD5E1] focus:border-[#0F1E33] rounded-lg outline-none"
              />
            </div>

            {filteredWards.length === 0 ? (
              <p className="p-8 text-center text-sm text-[#526071] bg-white border border-[#DCE2EA] rounded-xl">
                {t2.city.noMatches}
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredWards.map((w) => (
                  <article
                    key={w.number}
                    className="bg-white border border-[#DCE2EA] rounded-xl p-5 flex flex-col justify-between"
                  >
                    <div>
                      <h3 className="text-lg font-bold text-[#0F1E33]">{w.label[lang]}</h3>
                      <p className="mt-1 text-sm text-[#526071]">{w.areaHint[lang]}</p>
                      {w.chairperson && (
                        <p className="mt-2.5 text-xs text-[#334155]">
                          <span className="font-semibold text-[#0F1E33]">
                            {lang === 'en' ? 'Chairperson:' : 'वडा अध्यक्ष:'}{' '}
                          </span>
                          {w.chairperson}
                          <span className="text-[#64748B]"> (butwalmun.gov.np)</span>
                        </p>
                      )}
                      <p className="mt-2 text-xs text-[#64748B]">{t2.city.wardOfficeNote}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#EEF2F6] flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectWard(w.number);
                          onNavigate('civic-connect');
                        }}
                        className="min-h-[38px] px-3 text-xs font-semibold text-[#0F1E33] bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-md cursor-pointer"
                      >
                        {t2.city.seeWardUpdates}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectWard(w.number);
                          onNavigate('explore');
                        }}
                        className="min-h-[38px] px-3 text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC] border border-[#DCE2EA] rounded-md cursor-pointer"
                      >
                        {t2.city.viewOnMap}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Municipal Offices & Departments */}
        {tab === 'offices' && (
          <div className="divide-y divide-[#E2E8F0] border border-[#DCE2EA] rounded-xl bg-white overflow-hidden">
            {departments.map((dept) => (
              <div key={dept.id} className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#0F1E33] shrink-0" aria-hidden="true" />
                    <h3 className="text-base font-bold text-[#0F1E33]">{dept.name[lang]}</h3>
                  </div>
                  <p className="text-sm text-[#526071] max-w-2xl">{dept.description[lang]}</p>
                  <p className="text-xs text-[#64748B]">{dept.locationNote[lang]}</p>
                  {dept.officeHours && (
                    <p className="text-xs text-[#475569] font-medium">{dept.officeHours[lang]}</p>
                  )}
                </div>

                <div className="text-xs space-y-1.5 shrink-0">
                  {dept.verifiedPhone ? (
                    <a
                      href={`tel:${dept.verifiedPhone}`}
                      className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#047857] hover:underline"
                    >
                      <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{dept.verifiedPhone}</span>
                    </a>
                  ) : (
                    <span className="text-[#64748B]">{t2.city.contactUnverified}</span>
                  )}
                  {dept.verifiedEmail && (
                    <p className="font-mono text-[#334155]">{dept.verifiedEmail}</p>
                  )}
                  {dept.officialUrl && sanitizeExternalUrl(dept.officialUrl) && (
                    <p>
                      <a
                        href={sanitizeExternalUrl(dept.officialUrl)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#0F1E33] hover:underline"
                      >
                        <span>{dept.officialUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Facilities / Infrastructure / Environment */}
        {(tab === 'facilities' || tab === 'infrastructure' || tab === 'environment') && (
          <div className="space-y-4">
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-[#526071] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t2.services.searchPlaceholder}
                className="w-full min-h-[44px] pl-10 pr-4 text-sm bg-white border border-[#CBD5E1] focus:border-[#0F1E33] rounded-lg outline-none"
              />
            </div>

            {filteredFacilities.length === 0 ? (
              <p className="p-8 text-center text-sm text-[#526071] bg-white border border-[#DCE2EA] rounded-xl">
                {t2.city.noMatches}
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredFacilities.map((fac) => (
                  <article
                    key={fac.id}
                    className="bg-white border border-[#DCE2EA] rounded-xl p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-base font-bold text-[#0F1E33] flex items-center gap-2">
                          {tab === 'environment' && (
                            <Trees className="w-4 h-4 text-[#047857] shrink-0" aria-hidden="true" />
                          )}
                          <span>{fac.name[lang]}</span>
                        </h3>
                      </div>
                      <p className="mt-1 text-xs text-[#526071]">
                        {fac.ward ? `${t2.utility.wardSelectorLabel} ${fac.ward} · ` : ''}
                        {fac.areaLabel[lang]}
                      </p>
                      <p className="mt-2.5 text-sm text-[#334155] leading-relaxed">
                        {fac.description[lang]}
                      </p>
                    </div>

                    {fac.approximateCoordinates && (
                      <button
                        type="button"
                        onClick={() => onNavigate('explore')}
                        className="mt-4 self-start min-h-[38px] px-3 text-xs font-semibold text-[#0F1E33] bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-md cursor-pointer"
                      >
                        {t2.city.viewOnMap}
                      </button>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
