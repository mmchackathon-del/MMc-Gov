import { ExternalLink, Phone } from 'lucide-react';
import { EMERGENCY_CONTACTS, OFFICIAL_BUTWAL_PORTAL_URL } from '../data/demoData';
import type { Language, PageRoute, PublicPageRoute } from '../types/civic';
import type { Translations } from '../i18n/translations';
import type { Phase2Translations } from '../i18n/phase2Translations';
import { sanitizeExternalUrl } from '../utils/civicLogic';

interface FooterProps {
  lang: Language;
  t: Translations;
  t2: Phase2Translations;
  onNavigate: (route: PageRoute) => void;
  onOpenReport: () => void;
  onOpenTrack: () => void;
}

const FOOTER_ROUTES: PublicPageRoute[] = [
  'home',
  'city',
  'services',
  'explore',
  'civic-connect',
  'news',
  'development',
  'about',
];

export function Footer({
  lang,
  t,
  t2,
  onNavigate,
  onOpenReport,
  onOpenTrack,
}: FooterProps) {
  const safePortalUrl = sanitizeExternalUrl(OFFICIAL_BUTWAL_PORTAL_URL) ?? 'https://butwalmun.gov.np';

  return (
    <footer className="bg-[#0F1E33] text-slate-200 border-t border-[#1E3454]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10">
          {/* Brand summary */}
          <div className="md:col-span-3">
            <p className="font-display text-xl font-extrabold text-white tracking-tight">
              {t.brand}
            </p>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed max-w-sm">
              {t.footer.brandDesc}
            </p>
          </div>

          {/* Pages */}
          <div className="md:col-span-3">
            <h2 className="text-sm font-bold text-white mb-3">{t.footer.directoryHeading}</h2>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
              {FOOTER_ROUTES.map((route) => (
                <li key={route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(route)}
                    className="text-slate-200 hover:text-white hover:underline underline-offset-4 min-h-[34px] inline-flex items-center cursor-pointer"
                  >
                    {t2.nav[route]}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Emergency Contacts */}
          <div className="md:col-span-3">
            <h2 className="text-sm font-bold text-white mb-3">{t.footer.emergencyHeading}</h2>
            <ul className="space-y-1.5">
              {EMERGENCY_CONTACTS.map((contact) => (
                <li key={contact.id}>
                  <a
                    href={`tel:${contact.number}`}
                    className="inline-flex items-center gap-1.5 text-sm text-slate-200 hover:text-white hover:underline underline-offset-4 min-h-[34px] tabular-nums whitespace-nowrap"
                  >
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    <span>{contact.label[lang]}:</span>
                    <span className="font-mono font-semibold text-white">{contact.number}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Actions & Official Portal */}
          <div className="md:col-span-3">
            <h2 className="text-sm font-bold text-white mb-3">
              {lang === 'en' ? 'Quick Actions' : 'मुख्य कार्यहरू'}
            </h2>
            <ul className="space-y-1.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={onOpenReport}
                  className="text-slate-200 hover:text-white hover:underline underline-offset-4 min-h-[34px] inline-flex items-center cursor-pointer"
                >
                  {t.footer.reportIssueLink}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenTrack}
                  className="text-slate-200 hover:text-white hover:underline underline-offset-4 min-h-[34px] inline-flex items-center cursor-pointer"
                >
                  {t.footer.trackComplaintLink}
                </button>
              </li>
              <li>
                <a
                  href={safePortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-200 hover:text-white hover:underline underline-offset-4 min-h-[34px] inline-flex items-center gap-1.5"
                >
                  <span>{t.footer.officialPortalLink}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/15 flex flex-col gap-2">
          <p className="text-xs font-semibold text-amber-200">{t.footer.disclaimerTitle}</p>
          <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">
            {t.footer.disclaimerText}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            © 2026 Hamro Butwal · {lang === 'en' ? 'Independent Civic Platform' : 'स्वतन्त्र नागरिक प्लेटफर्म'}
          </p>
        </div>
      </div>
    </footer>
  );
}
