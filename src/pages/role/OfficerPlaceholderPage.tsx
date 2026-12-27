import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { PageRoute } from '../../types/civic';
import type { Phase3Translations } from '../../i18n/phase3Translations';

interface OfficerPlaceholderPageProps {
  t3: Phase3Translations;
  onNavigate: (route: PageRoute) => void;
}

export function OfficerPlaceholderPage({ t3, onNavigate }: OfficerPlaceholderPageProps) {
  const { profile } = useAuth();

  return (
    <section className="max-w-3xl mx-auto px-4 py-10 sm:py-14 space-y-6">
      <div className="bg-white border border-[#DCE2EA] rounded-xl p-6 sm:p-8 shadow-sm">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-1 rounded">
          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t3.officerPlaceholder.badge}</span>
        </span>
        <h1 className="mt-4 font-display text-2xl font-extrabold text-[#0F1E33]">
          {t3.officerPlaceholder.title}
        </h1>
        <p className="mt-2 text-sm text-[#526071] leading-relaxed">
          {t3.officerPlaceholder.subtitle}
        </p>

        <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-lg bg-[#F8FAFC] border border-[#DCE2EA] p-4 text-xs">
          <div>
            <dt className="text-[#526071]">{t3.officerPlaceholder.assignedWardLabel}</dt>
            <dd className="mt-0.5 font-semibold text-[#0F1E33]">
              {profile?.assigned_ward
                ? `${t3.dashboard.wardPrefix} ${profile.assigned_ward}`
                : t3.officerPlaceholder.unassignedNote}
            </dd>
          </div>
          <div>
            <dt className="text-[#526071]">{t3.officerPlaceholder.departmentLabel}</dt>
            <dd className="mt-0.5 font-semibold text-[#0F1E33]">
              {profile?.department ?? '—'}
            </dd>
          </div>
        </dl>

        <div className="mt-6 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-4">
          <h2 className="text-sm font-bold text-[#78350F]">{t3.officerPlaceholder.phaseNoticeTitle}</h2>
          <p className="mt-1 text-xs sm:text-sm text-[#78350F] leading-relaxed">
            {t3.officerPlaceholder.phaseNoticeBody}
          </p>
        </div>

        <ul className="mt-5 space-y-2 text-sm text-[#334155] list-disc pl-5">
          {t3.officerPlaceholder.plannedItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="min-h-[44px] px-5 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg cursor-pointer"
          >
            {t3.officerPlaceholder.editProfileBtn}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="min-h-[44px] px-5 text-sm font-semibold text-[#0F1E33] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg cursor-pointer"
          >
            {t3.officerPlaceholder.backHomeBtn}
          </button>
        </div>
      </div>
    </section>
  );
}
