import { useMemo, useState } from 'react';
import { ExternalLink, MapPin, Phone, Search } from 'lucide-react';
import type { Language, PageRoute, ServiceCategory, ServiceItem } from '../types/civic';
import type { Phase2Translations } from '../i18n/phase2Translations';
import { civicRepository, filterServices } from '../services/civicRepository';
import { sanitizeExternalUrl } from '../utils/civicLogic';
import { PageHeaderBanner } from '../components/PageHeaderBanner';
import { ModalShell } from '../components/ui/ModalShell';

interface ServicesPageProps {
  lang: Language;
  t2: Phase2Translations;
  onNavigate: (route: PageRoute) => void;
}

const SERVICE_CATS: Array<ServiceCategory | 'all'> = [
  'all',
  'government_ward',
  'health',
  'education',
  'environment_waste',
  'disaster',
  'agriculture',
  'employment_business',
  'utilities',
];

export function ServicesPage({ lang, t2, onNavigate }: ServicesPageProps) {
  const [category, setCategory] = useState<ServiceCategory | 'all'>('all');
  const [query, setQuery] = useState('');
  const [activeService, setActiveService] = useState<ServiceItem | null>(null);

  const services = civicRepository.getServices();
  const filtered = useMemo(
    () => filterServices(services, category, query, lang),
    [services, category, query, lang]
  );

  return (
    <div>
      <PageHeaderBanner
        homeLabel={t2.utility.homeBreadcrumb}
        currentLabel={t2.nav.services}
        title={t2.services.title}
        subtitle={t2.services.subtitle}
        onNavigateHome={() => onNavigate('home')}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <p className="text-xs sm:text-sm text-[#78350F] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-4 py-3">
          {t2.services.noOnlineAppNote}
        </p>

        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative flex-1 max-w-lg">
            <Search className="w-4 h-4 text-[#526071] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t2.services.searchPlaceholder}
              className="w-full min-h-[46px] pl-10 pr-4 text-sm bg-white border border-[#CBD5E1] focus:border-[#0F1E33] rounded-lg outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t2.services.title}>
          {SERVICE_CATS.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                aria-pressed={active}
                className={`min-h-[40px] px-3.5 text-xs sm:text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#0F1E33] text-white border-[#0F1E33]'
                    : 'bg-white text-[#334155] border-[#DCE2EA] hover:bg-[#F1F5F9]'
                }`}
              >
                {cat === 'all' ? t2.services.allCategories : t2.services.categories[cat]}
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <div className="p-10 text-center bg-white border border-dashed border-[#CBD5E1] rounded-xl text-sm text-[#526071]">
            {t2.services.empty}
          </div>
        ) : (
          <div className="divide-y divide-[#E2E8F0] border border-[#DCE2EA] rounded-xl bg-white overflow-hidden">
            {filtered.map((srv) => {
              const safeUrl = srv.officialUrl ? sanitizeExternalUrl(srv.officialUrl) : null;
              return (
                <article
                  key={srv.id}
                  className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[#526071]">
                      {t2.services.categories[srv.category]} · {srv.departmentName[lang]}
                      {srv.isDemonstration ? ' · Demo/Ref' : ''}
                    </p>
                    <h2 className="mt-1 text-lg font-bold text-[#0F1E33]">{srv.title[lang]}</h2>
                    <p className="mt-1.5 text-sm text-[#526071] max-w-3xl leading-relaxed">
                      {srv.description[lang]}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveService(srv)}
                      className="min-h-[42px] px-4 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg cursor-pointer"
                    >
                      {t2.services.viewDetails}
                    </button>
                    {srv.mapLocationId && (
                      <button
                        type="button"
                        onClick={() => onNavigate('explore')}
                        className="min-h-[42px] px-3.5 text-xs font-semibold text-[#0F1E33] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t2.services.viewOnMap}</span>
                      </button>
                    )}
                    {safeUrl && (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[42px] px-3.5 text-xs font-semibold text-[#0F1E33] bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg inline-flex items-center gap-1.5"
                      >
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t2.services.visitOfficial}</span>
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <ModalShell
        isOpen={Boolean(activeService)}
        onClose={() => setActiveService(null)}
        title={activeService?.title[lang] ?? ''}
        closeLabel={lang === 'en' ? 'Close' : 'बन्द गर्नुहोस्'}
        maxWidthClass="max-w-xl"
      >
        {activeService && (
          <div className="space-y-4">
            <p className="text-xs text-[#78350F] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-3.5 py-2.5">
              {t2.services.modal.demoNotice}
            </p>
            <p className="text-sm text-[#334155] leading-relaxed">{activeService.description[lang]}</p>

            <dl className="space-y-3 text-sm border-t border-[#EEF2F6] pt-4">
              <div>
                <dt className="text-xs font-bold text-[#526071]">{t2.services.modal.department}</dt>
                <dd className="font-semibold text-[#0F1E33] mt-0.5">{activeService.departmentName[lang]}</dd>
              </div>
              {activeService.eligibility && (
                <div>
                  <dt className="text-xs font-bold text-[#526071]">{t2.services.modal.eligibility}</dt>
                  <dd className="text-[#334155] mt-0.5">{activeService.eligibility[lang]}</dd>
                </div>
              )}
              {activeService.requiredDocuments && activeService.requiredDocuments.length > 0 && (
                <div>
                  <dt className="text-xs font-bold text-[#526071]">{t2.services.modal.documents}</dt>
                  <dd className="mt-1 space-y-1">
                    {activeService.requiredDocuments.map((doc, idx) => (
                      <p key={idx} className="text-[#334155]">• {doc[lang]}</p>
                    ))}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-xs font-bold text-[#526071]">{t2.services.modal.fees}</dt>
                <dd className="text-[#334155] mt-0.5">{activeService.feesNote[lang]}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-[#526071]">{t2.services.modal.procedure}</dt>
                <dd className="text-[#334155] mt-0.5">{activeService.procedure[lang]}</dd>
              </div>
              {activeService.verifiedContact && (
                <div>
                  <dt className="text-xs font-bold text-[#526071]">{t2.services.modal.contact}</dt>
                  <dd className="mt-0.5">
                    <a
                      href={`tel:${activeService.verifiedContact}`}
                      className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#047857] hover:underline"
                    >
                      <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{activeService.verifiedContact}</span>
                    </a>
                  </dd>
                </div>
              )}
            </dl>

            <div className="flex flex-wrap gap-2.5 pt-3 border-t border-[#EEF2F6]">
              <button
                type="button"
                onClick={() => {
                  setActiveService(null);
                  onNavigate('city');
                }}
                className="min-h-[42px] px-4 text-sm font-semibold text-[#0F1E33] bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg cursor-pointer"
              >
                {t2.services.findOffice}
              </button>
              {activeService.officialUrl && sanitizeExternalUrl(activeService.officialUrl) && (
                <a
                  href={sanitizeExternalUrl(activeService.officialUrl)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[42px] px-4 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg inline-flex items-center gap-1.5"
                >
                  <span>{t2.services.visitOfficial}</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        )}
      </ModalShell>
    </div>
  );
}
