import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import type { Language, PageRoute } from '../types/civic';
import type { Phase2Translations } from '../i18n/phase2Translations';
import { civicRepository } from '../services/civicRepository';
import { sanitizeExternalUrl } from '../utils/civicLogic';
import { PageHeaderBanner } from '../components/PageHeaderBanner';

interface AboutPageProps {
  lang: Language;
  t2: Phase2Translations;
  onNavigate: (route: PageRoute) => void;
}

export function AboutPage({ lang, t2, onNavigate }: AboutPageProps) {
  const facts = civicRepository.getCityFacts();
  const safePortal = sanitizeExternalUrl(facts.website) ?? 'https://butwalmun.gov.np';

  return (
    <div>
      <PageHeaderBanner
        homeLabel={t2.utility.homeBreadcrumb}
        currentLabel={t2.nav.about}
        title={t2.about.title}
        subtitle={t2.about.subtitle}
        onNavigateHome={() => onNavigate('home')}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        <p className="text-xs sm:text-sm font-semibold text-[#78350F] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-4 py-3">
          {t2.about.independentBadge}
        </p>

        <section className="bg-white border border-[#DCE2EA] rounded-xl p-6 sm:p-8 space-y-3">
          <h2 className="text-xl font-bold text-[#0F1E33]">{t2.about.aboutButwalTitle}</h2>
          <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
            {t2.about.aboutButwalBody}
          </p>
          <div className="pt-2">
            <h3 className="text-base font-bold text-[#0F1E33]">{t2.about.structureTitle}</h3>
            <p className="mt-1.5 text-sm text-[#334155] leading-relaxed">{t2.about.structureBody}</p>
            <button
              type="button"
              onClick={() => onNavigate('city')}
              className="mt-3 min-h-[42px] px-4 text-sm font-semibold text-[#0F1E33] bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg cursor-pointer"
            >
              {t2.about.openWardDirectory}
            </button>
          </div>
        </section>

        <section className="bg-white border border-[#DCE2EA] rounded-xl p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-bold text-[#0F1E33]">{t2.about.officialContactsTitle}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-[#334155]">
            <p className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#0F1E33] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{facts.officeAddress[lang]}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#0F1E33] shrink-0" aria-hidden="true" />
              <a href={`tel:${facts.phone}`} className="font-mono font-semibold text-[#0F1E33] hover:underline">
                {facts.phone}
              </a>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#0F1E33] shrink-0" aria-hidden="true" />
              <a href={`mailto:${facts.email}`} className="font-mono text-[#0F1E33] hover:underline">
                {facts.email}
              </a>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#0F1E33] shrink-0" aria-hidden="true" />
              <a href={`mailto:${facts.itoEmail}`} className="font-mono text-[#0F1E33] hover:underline">
                {facts.itoEmail}
              </a>
            </p>
            <p className="flex items-center gap-2.5">
              <ExternalLink className="w-4 h-4 text-[#0F1E33] shrink-0" aria-hidden="true" />
              <a href={safePortal} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#0F1E33] hover:underline">
                butwalmun.gov.np
              </a>
            </p>
            <p className="flex items-center gap-2.5">
              <ExternalLink className="w-4 h-4 text-[#0F1E33] shrink-0" aria-hidden="true" />
              <a href={facts.eserviceUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#0F1E33] hover:underline">
                eservice.butwalmun.gov.np
              </a>
            </p>
            <p className="flex items-center gap-2.5">
              <ExternalLink className="w-4 h-4 text-[#0F1E33] shrink-0" aria-hidden="true" />
              <a href={facts.daoUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#0F1E33] hover:underline">
                daorupandehi.moha.gov.np (+977-071-570159)
              </a>
            </p>
            <p className="flex items-center gap-2.5">
              <ExternalLink className="w-4 h-4 text-[#0F1E33] shrink-0" aria-hidden="true" />
              <a href={facts.lumbiniOcmcmUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#0F1E33] hover:underline">
                ocmcm.lumbini.gov.np
              </a>
            </p>
            <p className="flex items-center gap-2.5">
              <ExternalLink className="w-4 h-4 text-[#0F1E33] shrink-0" aria-hidden="true" />
              <a href={facts.lumbiniPpcUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#0F1E33] hover:underline">
                ppc.lumbini.gov.np
              </a>
            </p>
          </div>
          <p className="text-xs text-[#64748B]">
            {lang === 'en'
              ? `Official contact and portal references last verified: ${facts.lastVerified}.`
              : `आधिकारिक सम्पर्क र पोर्टल अन्तिम प्रमाणीकरण मिति: ${facts.lastVerified}।`}
          </p>
        </section>

        <section className="bg-white border border-[#DCE2EA] rounded-xl p-6 sm:p-8 space-y-3">
          <h2 className="text-xl font-bold text-[#0F1E33]">{t2.about.aboutPlatformTitle}</h2>
          <p className="text-sm sm:text-base text-[#334155] leading-relaxed">{t2.about.aboutPlatformBody}</p>
          <h3 className="text-base font-bold text-[#0F1E33] pt-3">{t2.about.dataSourcesTitle}</h3>
          <ul className="space-y-2 text-sm text-[#334155]">
            {t2.about.dataSourcesList.map((item) => (
              <li key={item} className="flex items-start gap-2.5 leading-relaxed">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F1E33] mt-2 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <section className="bg-white border border-[#DCE2EA] rounded-xl p-5">
            <h2 className="text-base font-bold text-[#0F1E33]">{t2.about.privacyTitle}</h2>
            <p className="mt-2 text-sm text-[#526071] leading-relaxed">{t2.about.privacyBody}</p>
          </section>
          <section className="bg-white border border-[#DCE2EA] rounded-xl p-5">
            <h2 className="text-base font-bold text-[#0F1E33]">{t2.about.termsTitle}</h2>
            <p className="mt-2 text-sm text-[#526071] leading-relaxed">{t2.about.termsBody}</p>
          </section>
          <section className="bg-white border border-[#DCE2EA] rounded-xl p-5">
            <h2 className="text-base font-bold text-[#0F1E33]">{t2.about.accessibilityTitle}</h2>
            <p className="mt-2 text-sm text-[#526071] leading-relaxed">{t2.about.accessibilityBody}</p>
          </section>
        </div>
      </div>
    </div>
  );
}
