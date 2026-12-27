import { ExternalLink, MapPin, Phone, Plus } from 'lucide-react';
import { EMERGENCY_CONTACTS, OFFICIAL_BUTWAL_PORTAL_URL } from '../data/demoData';
import { BUTWAL_WARDS } from '../data/wards';
import type {
  IssueCategory,
  Language,
  MapFilterCategory,
  QuickActionId,
} from '../types/civic';
import type { Translations } from '../i18n/translations';
import { sanitizeExternalUrl } from '../utils/civicLogic';
import { ModalShell } from './ui/ModalShell';

export type ServiceDrawerType = QuickActionId | 'about' | null;

interface ServiceDrawerModalProps {
  drawerType: ServiceDrawerType;
  lang: Language;
  t: Translations;
  onClose: () => void;
  onReportWithCategory: (category: IssueCategory) => void;
  onFilterMap: (filter: MapFilterCategory) => void;
}

export function ServiceDrawerModal({
  drawerType,
  lang,
  t,
  onClose,
  onReportWithCategory,
  onFilterMap,
}: ServiceDrawerModalProps) {
  if (!drawerType) return null;

  const safePortalUrl = sanitizeExternalUrl(OFFICIAL_BUTWAL_PORTAL_URL) ?? 'https://butwalmun.gov.np';

  const getTitle = () => {
    switch (drawerType) {
      case 'siddhababa':
        return t.serviceDrawer.siddhababa.title;
      case 'waste_drainage':
        return t.serviceDrawer.waste_drainage.title;
      case 'streetlights_water':
        return t.serviceDrawer.streetlights_water.title;
      case 'ward_services':
        return t.serviceDrawer.ward_services.title;
      case 'health_emergency':
        return t.serviceDrawer.health_emergency.title;
      case 'transit':
        return t.serviceDrawer.transit.title;
      case 'about':
        return t.serviceDrawer.about.title;
    }
  };

  const renderGuidanceSection = (
    intro: string,
    statusTitle: string,
    statusText: string,
    guidanceTitle: string,
    points: string[],
    reportCategory: IssueCategory,
    mapFilter: MapFilterCategory
  ) => (
    <div className="space-y-5">
      <p className="text-sm text-[#334155] leading-relaxed">{intro}</p>

      <div className="rounded-xl border border-[#DCE2EA] bg-[#F8FAFC] p-4">
        <p className="text-xs font-bold text-[#0F1E33]">{statusTitle}</p>
        <p className="mt-1 text-sm text-[#334155] leading-relaxed">{statusText}</p>
      </div>

      <div>
        <h3 className="text-sm font-bold text-[#0F1E33] mb-2.5">{guidanceTitle}</h3>
        <ul className="space-y-2 text-sm text-[#334155]">
          {points.map((point) => (
            <li key={point} className="flex items-start gap-2.5 leading-relaxed">
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full bg-[#0F1E33] mt-2 shrink-0"
              />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-2.5 pt-2">
        <button
          type="button"
          onClick={() => onReportWithCategory(reportCategory)}
          className="w-full min-h-[48px] px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t.serviceDrawer.reportRelatedBtn}</span>
        </button>
        <button
          type="button"
          onClick={() => onFilterMap(mapFilter)}
          className="w-full min-h-[48px] px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-[#0F1E33] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg transition-colors cursor-pointer"
        >
          <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t.serviceDrawer.filterMapBtn}</span>
        </button>
      </div>
    </div>
  );

  return (
    <ModalShell
      isOpen={Boolean(drawerType)}
      onClose={onClose}
      title={getTitle()}
      closeLabel={t.serviceDrawer.closeBtn}
      variant="drawer"
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-5">
        <p className="text-xs font-medium text-[#78350F] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-3.5 py-2.5 leading-relaxed">
          {t.serviceDrawer.demoNotice}
        </p>

        {drawerType === 'siddhababa' &&
          renderGuidanceSection(
            t.serviceDrawer.siddhababa.intro,
            t.serviceDrawer.siddhababa.statusTitle,
            t.serviceDrawer.siddhababa.statusText,
            t.serviceDrawer.siddhababa.guidanceTitle,
            t.serviceDrawer.siddhababa.guidancePoints,
            'roads',
            'roads'
          )}

        {drawerType === 'waste_drainage' &&
          renderGuidanceSection(
            t.serviceDrawer.waste_drainage.intro,
            t.serviceDrawer.waste_drainage.statusTitle,
            t.serviceDrawer.waste_drainage.statusText,
            t.serviceDrawer.waste_drainage.guidanceTitle,
            t.serviceDrawer.waste_drainage.guidancePoints,
            'waste',
            'waste'
          )}

        {drawerType === 'streetlights_water' &&
          renderGuidanceSection(
            t.serviceDrawer.streetlights_water.intro,
            t.serviceDrawer.streetlights_water.statusTitle,
            t.serviceDrawer.streetlights_water.statusText,
            t.serviceDrawer.streetlights_water.guidanceTitle,
            t.serviceDrawer.streetlights_water.guidancePoints,
            'water',
            'water'
          )}

        {drawerType === 'transit' && (
          <div className="space-y-5">
            <p className="text-sm text-[#334155] leading-relaxed">
              {t.serviceDrawer.transit.intro}
            </p>
            <p className="text-xs text-[#526071] bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg px-3.5 py-2.5">
              {t.serviceDrawer.transit.note}
            </p>
            <ul className="space-y-2 text-sm text-[#334155]">
              {t.serviceDrawer.transit.guidancePoints.map((point) => (
                <li key={point} className="flex items-start gap-2.5 leading-relaxed">
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-[#0F1E33] mt-2 shrink-0"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-col gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onReportWithCategory('traffic')}
                className="w-full min-h-[48px] px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{t.serviceDrawer.reportRelatedBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => onFilterMap('traffic')}
                className="w-full min-h-[48px] px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-[#0F1E33] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg cursor-pointer"
              >
                <MapPin className="w-4 h-4" aria-hidden="true" />
                <span>{t.serviceDrawer.filterMapBtn}</span>
              </button>
            </div>
          </div>
        )}

        {drawerType === 'health_emergency' && (
          <div className="space-y-5">
            <p className="text-sm text-[#334155] leading-relaxed">
              {t.serviceDrawer.health_emergency.intro}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {EMERGENCY_CONTACTS.map((contact) => (
                <a
                  key={contact.id}
                  href={`tel:${contact.number}`}
                  className="p-4 rounded-xl border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#FEE2E2] transition-colors flex flex-col justify-between min-h-[96px]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#991B1B]">{contact.label[lang]}</span>
                    <Phone className="w-4 h-4 text-[#B91C1C]" aria-hidden="true" />
                  </div>
                  <div className="mt-2">
                    <p className="font-mono text-2xl font-bold text-[#0F1E33] tabular-nums">
                      {contact.number}
                    </p>
                    <p className="text-xs text-[#7F1D1D]">{t.serviceDrawer.directCallLabel}</p>
                  </div>
                </a>
              ))}
            </div>
            <p className="text-xs text-[#526071] leading-relaxed">
              {t.serviceDrawer.health_emergency.note}
            </p>
          </div>
        )}

        {drawerType === 'ward_services' && (
          <div className="space-y-5">
            <p className="text-sm text-[#334155] leading-relaxed">
              {t.serviceDrawer.ward_services.intro}
            </p>

            <a
              href={safePortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[48px] px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg transition-colors"
            >
              <span>{t.serviceDrawer.visitOfficialPortal}</span>
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>

            <div className="divide-y divide-[#EEF2F6] border border-[#DCE2EA] rounded-xl overflow-hidden">
              {BUTWAL_WARDS.map((ward) => (
                <div
                  key={ward.number}
                  className="px-4 py-3 bg-white flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0F1E33]">{ward.label[lang]}</p>
                    <p className="text-xs text-[#526071] truncate">{ward.areaHint[lang]}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onReportWithCategory('roads')}
                    className="text-xs font-semibold text-[#0F1E33] hover:underline whitespace-nowrap min-h-[36px] px-2 cursor-pointer"
                  >
                    {t.nav.reportIssue}
                  </button>
                </div>
              ))}
            </div>

            <p className="text-xs text-[#526071] leading-relaxed">
              {t.serviceDrawer.ward_services.note}
            </p>
          </div>
        )}

        {drawerType === 'about' && (
          <div className="space-y-5">
            <p className="text-sm text-[#334155] leading-relaxed">
              {t.serviceDrawer.about.intro}
            </p>
            <ul className="space-y-2.5 text-sm text-[#334155]">
              {t.serviceDrawer.about.points.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 leading-relaxed">
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-[#0F1E33] mt-2 shrink-0"
                  />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <div className="rounded-xl border border-[#DCE2EA] bg-[#F8FAFC] p-4">
              <h3 className="text-sm font-bold text-[#0F1E33]">
                {t.serviceDrawer.about.contactHeading}
              </h3>
              <p className="mt-1.5 text-sm text-[#334155] leading-relaxed">
                {t.serviceDrawer.about.contactBody}
              </p>
              <a
                href={safePortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F1E33] hover:underline"
              >
                <span>{t.serviceDrawer.visitOfficialPortal}</span>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        )}
      </div>
    </ModalShell>
  );
}
