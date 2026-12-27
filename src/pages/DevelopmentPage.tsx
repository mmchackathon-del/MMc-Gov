import { useMemo, useState } from 'react';
import { ExternalLink, MapPin } from 'lucide-react';
import { BUTWAL_WARDS } from '../data/wards';
import type {
  DevelopmentProject,
  Language,
  PageRoute,
  ProjectCategory,
  ProjectStatus,
} from '../types/civic';
import type { Phase2Translations } from '../i18n/phase2Translations';
import { civicRepository, filterProjects } from '../services/civicRepository';
import { sanitizeExternalUrl } from '../utils/civicLogic';
import { PageHeaderBanner } from '../components/PageHeaderBanner';
import { ModalShell } from '../components/ui/ModalShell';

interface DevelopmentPageProps {
  lang: Language;
  t2: Phase2Translations;
  selectedWard: number | 'all';
  onWardChange: (ward: number | 'all') => void;
  onNavigate: (route: PageRoute) => void;
}

const PROJECT_CATS: Array<ProjectCategory | 'all'> = [
  'all',
  'roads',
  'water',
  'drainage',
  'waste',
  'public_buildings',
  'health',
  'education',
  'environment',
  'urban',
];

const PROJECT_STATUSES: Array<ProjectStatus | 'all'> = [
  'all',
  'planned',
  'approved',
  'ongoing',
  'delayed',
  'completed',
  'suspended',
];

export function DevelopmentPage({
  lang,
  t2,
  selectedWard,
  onWardChange,
  onNavigate,
}: DevelopmentPageProps) {
  const [category, setCategory] = useState<ProjectCategory | 'all'>('all');
  const [status, setStatus] = useState<ProjectStatus | 'all'>('all');
  const [activeProject, setActiveProject] = useState<DevelopmentProject | null>(null);

  const projects = civicRepository.getProjects();
  const budgets = civicRepository.getBudgetRecords();
  const filtered = useMemo(
    () => filterProjects(projects, { category, status, ward: selectedWard, lang }),
    [projects, category, status, selectedWard, lang]
  );

  const statusTone = (s: ProjectStatus) => {
    if (s === 'completed') return 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]';
    if (s === 'ongoing' || s === 'delayed') return 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]';
    if (s === 'suspended') return 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]';
    return 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]';
  };

  return (
    <div>
      <PageHeaderBanner
        homeLabel={t2.utility.homeBreadcrumb}
        currentLabel={t2.nav.development}
        title={t2.development.title}
        subtitle={t2.development.subtitle}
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
        <p className="text-xs sm:text-sm text-[#78350F] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-4 py-3">
          {t2.development.demoBanner}
        </p>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            aria-label={t2.development.filterWard}
            value={selectedWard === 'all' ? 'all' : String(selectedWard)}
            onChange={(e) => onWardChange(e.target.value === 'all' ? 'all' : Number.parseInt(e.target.value, 10))}
            className="min-h-[44px] px-3 text-sm bg-white border border-[#CBD5E1] rounded-lg outline-none"
          >
            <option value="all">{t2.utility.allWards}</option>
            {BUTWAL_WARDS.map((w) => (
              <option key={w.number} value={String(w.number)}>
                {w.label[lang]}
              </option>
            ))}
          </select>
          <select
            aria-label={t2.development.filterCategory}
            value={category}
            onChange={(e) => setCategory(e.target.value as ProjectCategory | 'all')}
            className="min-h-[44px] px-3 text-sm bg-white border border-[#CBD5E1] rounded-lg outline-none"
          >
            {PROJECT_CATS.map((c) => (
              <option key={c} value={c}>
                {c === 'all' ? t2.development.allOption : t2.development.categories[c]}
              </option>
            ))}
          </select>
          <select
            aria-label={t2.development.filterStatus}
            value={status}
            onChange={(e) => setStatus(e.target.value as ProjectStatus | 'all')}
            className="min-h-[44px] px-3 text-sm bg-white border border-[#CBD5E1] rounded-lg outline-none"
          >
            {PROJECT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s === 'all' ? t2.development.allOption : t2.development.statuses[s]}
              </option>
            ))}
          </select>
        </div>

        {/* Project Listings */}
        {filtered.length === 0 ? (
          <p className="p-10 text-center bg-white border border-dashed border-[#CBD5E1] rounded-xl text-sm text-[#526071]">
            {t2.development.empty}
          </p>
        ) : (
          <div className="divide-y divide-[#E2E8F0] border border-[#DCE2EA] rounded-xl bg-white overflow-hidden">
            {filtered.map((proj) => (
              <article
                key={proj.id}
                className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#F8FAFC]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-[#334155]">{proj.id}</span>
                    <span className={`px-2 py-0.5 border rounded font-semibold ${statusTone(proj.status)}`}>
                      {t2.development.statuses[proj.status]}
                    </span>
                    <span className="text-[#526071]">
                      {t2.development.categories[proj.category]} · {proj.location[lang]}
                    </span>
                  </div>
                  <h2 className="mt-1.5 text-lg font-bold text-[#0F1E33]">{proj.name[lang]}</h2>
                  <p className="mt-1 text-sm text-[#526071] max-w-3xl">{proj.description[lang]}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveProject(proj)}
                  className="min-h-[42px] px-4 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg whitespace-nowrap self-start lg:self-center cursor-pointer"
                >
                  {t2.development.viewDetails}
                </button>
              </article>
            ))}
          </div>
        )}

        {/* Budget & Audit Transparency Disclosures */}
        <section aria-labelledby="budget-heading" className="pt-4 border-t border-[#DCE2EA]">
          <h2 id="budget-heading" className="text-2xl font-bold text-[#0F1E33]">
            {t2.development.transparencyTitle}
          </h2>
          <p className="mt-1.5 text-sm text-[#526071] max-w-3xl">
            {t2.development.transparencySubtitle}
          </p>

          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            {budgets.map((rec) => {
              const safeUrl = sanitizeExternalUrl(rec.officialPortalUrl) ?? 'https://butwalmun.gov.np';
              return (
                <article key={rec.id} className="bg-white border border-[#DCE2EA] rounded-xl p-5 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-medium text-[#526071]">{rec.fiscalPeriod[lang]}</p>
                    <h3 className="mt-1 text-base font-bold text-[#0F1E33]">{rec.title[lang]}</h3>
                    <p className="mt-2 text-sm text-[#334155] leading-relaxed">{rec.summary[lang]}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#EEF2F6] flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-[#78350F]">{rec.amountLabel[lang]}</span>
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F1E33] hover:underline"
                    >
                      <span>{safeUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>

      <ModalShell
        isOpen={Boolean(activeProject)}
        onClose={() => setActiveProject(null)}
        title={activeProject?.name[lang] ?? ''}
        closeLabel={lang === 'en' ? 'Close' : 'बन्द गर्नुहोस्'}
        maxWidthClass="max-w-2xl"
      >
        {activeProject && (
          <div className="space-y-4">
            <p className="text-xs text-[#78350F] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-3.5 py-2.5">
              {t2.development.demoBanner}
            </p>
            <p className="text-sm text-[#334155] leading-relaxed">{activeProject.description[lang]}</p>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#F8FAFC] border border-[#DCE2EA] rounded-xl p-4">
              <div>
                <dt className="text-[#526071]">{t2.development.fields.department}</dt>
                <dd className="font-semibold text-[#0F1E33] mt-0.5">{activeProject.department[lang]}</dd>
              </div>
              <div>
                <dt className="text-[#526071]">{t2.development.fields.location}</dt>
                <dd className="font-semibold text-[#0F1E33] mt-0.5">
                  {activeProject.ward ? `${t2.utility.wardSelectorLabel} ${activeProject.ward} · ` : ''}
                  {activeProject.location[lang]}
                </dd>
              </div>
              {activeProject.contractorNote && (
                <div>
                  <dt className="text-[#526071]">{t2.development.fields.contractor}</dt>
                  <dd className="font-semibold text-[#0F1E33] mt-0.5">{activeProject.contractorNote[lang]}</dd>
                </div>
              )}
              <div>
                <dt className="text-[#526071]">{t2.development.fields.budget}</dt>
                <dd className="font-semibold text-[#0F1E33] mt-0.5">{activeProject.approvedBudgetNote[lang]}</dd>
              </div>
              <div>
                <dt className="text-[#526071]">{t2.development.fields.expenditure}</dt>
                <dd className="font-semibold text-[#0F1E33] mt-0.5">{activeProject.actualExpenditureNote[lang]}</dd>
              </div>
              <div>
                <dt className="text-[#526071]">{t2.development.fields.progress}</dt>
                <dd className="font-semibold text-[#0F1E33] mt-0.5">{activeProject.progressNote[lang]}</dd>
              </div>
              <div>
                <dt className="text-[#526071]">{t2.development.fields.startDate}</dt>
                <dd className="text-[#334155] mt-0.5">{activeProject.startDateNote[lang]}</dd>
              </div>
              <div>
                <dt className="text-[#526071]">{t2.development.fields.expectedEnd}</dt>
                <dd className="text-[#334155] mt-0.5">{activeProject.expectedCompletionNote[lang]}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[#526071]">{t2.development.fields.sourceDoc}</dt>
                <dd className="text-[#334155] mt-0.5">{activeProject.sourceDocumentNote[lang]}</dd>
              </div>
            </dl>
          </div>
        )}
      </ModalShell>
    </div>
  );
}
