import { ArrowRight, MapPin } from 'lucide-react';
import type { CivicUpdate, Language, PageRoute } from '../types/civic';
import type { Translations } from '../i18n/translations';
import type { Phase2Translations } from '../i18n/phase2Translations';
import { ModalShell } from './ui/ModalShell';
import { StatusBadge } from './ui/StatusBadge';

interface UpdateDetailModalProps {
  update: CivicUpdate | null;
  lang: Language;
  t: Translations;
  t2: Phase2Translations['recentUpdates']['modal'];
  closeLabel: string;
  onClose: () => void;
  onTrackIssue: (issueId: string) => void;
  onNavigate: (route: PageRoute) => void;
}

export function UpdateDetailModal({
  update,
  lang,
  t,
  t2,
  closeLabel,
  onClose,
  onTrackIssue,
  onNavigate,
}: UpdateDetailModalProps) {
  if (!update) return null;

  const statusLabel =
    update.status === 'notice'
      ? lang === 'en'
        ? 'Notice'
        : 'सूचना'
      : update.status === 'active'
        ? lang === 'en'
          ? 'Active'
          : 'सक्रिय'
        : update.status === 'completed'
          ? lang === 'en'
            ? 'Completed'
            : 'सम्पन्न'
          : t.statusLabels[update.status];

  return (
    <ModalShell
      isOpen={Boolean(update)}
      onClose={onClose}
      title={update.title[lang]}
      closeLabel={closeLabel}
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-[#334155]">{update.sourceLabel[lang]}</span>
          <StatusBadge status={update.status} label={statusLabel} />
        </div>

        {update.isDemonstration && (
          <p className="text-xs text-[#78350F] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-3.5 py-2.5 leading-relaxed">
            {t2.demoWarning}
          </p>
        )}

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg p-4">
          <div>
            <dt className="text-[#526071]">{t2.issuerLabel}</dt>
            <dd className="font-semibold text-[#0F1E33] mt-0.5">{update.departmentOrIssuer[lang]}</dd>
          </div>
          <div>
            <dt className="text-[#526071]">{t2.dateLabel}</dt>
            <dd className="font-semibold text-[#0F1E33] mt-0.5">{update.displayDate[lang]}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-[#526071]">{t2.locationLabel}</dt>
            <dd className="font-semibold text-[#0F1E33] mt-0.5 inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#526071]" aria-hidden="true" />
              <span>
                {update.ward ? `${t.map.wardLabel} ${update.ward}` : ''}
                {update.ward && update.location ? ' · ' : ''}
                {update.location?.[lang] ?? ''}
              </span>
            </dd>
          </div>
        </dl>

        <p className="text-sm text-[#334155] leading-relaxed">{update.fullDescription[lang]}</p>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-2 border-t border-[#EEF2F6]">
          {update.relatedIssueId && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onTrackIssue(update.relatedIssueId!);
              }}
              className="flex-1 min-h-[44px] px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg cursor-pointer"
            >
              <span>
                {t2.trackRelatedIssue} ({update.relatedIssueId})
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onClose();
              onNavigate('explore');
            }}
            className="flex-1 min-h-[44px] px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-[#0F1E33] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg cursor-pointer"
          >
            <span>{t2.viewOnExplore}</span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
