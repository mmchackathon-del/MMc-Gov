import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, Search } from 'lucide-react';
import type { CivicIssue, Language } from '../types/civic';
import type { Translations } from '../i18n/translations';
import { findComplaintById } from '../utils/civicLogic';
import { ModalShell } from './ui/ModalShell';
import { StatusBadge } from './ui/StatusBadge';

interface TrackComplaintModalProps {
  isOpen: boolean;
  lang: Language;
  t: Translations;
  issues: CivicIssue[];
  initialComplaintId?: string;
  onClose: () => void;
}

export function TrackComplaintModal({
  isOpen,
  lang,
  t,
  issues,
  initialComplaintId = '',
  onClose,
}: TrackComplaintModalProps) {
  const [inputId, setInputId] = useState(initialComplaintId);
  const [matchedIssue, setMatchedIssue] = useState<CivicIssue | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const sessionIssues = issues.filter((item) => item.isUserSubmittedInSession);

  useEffect(() => {
    if (!isOpen) return;
    if (initialComplaintId.trim()) {
      setInputId(initialComplaintId.trim().toUpperCase());
      setMatchedIssue(findComplaintById(issues, initialComplaintId));
      setHasSearched(true);
    } else {
      setInputId('');
      setMatchedIssue(null);
      setHasSearched(false);
    }
  }, [isOpen, initialComplaintId, issues]);

  const runLookup = (raw: string) => {
    setInputId(raw);
    const found = findComplaintById(issues, raw);
    setMatchedIssue(found);
    setHasSearched(true);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    runLookup(inputId);
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={t.trackModal.title}
      subtitle={t.trackModal.subtitle}
      closeLabel={t.trackModal.closeBtn}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-5">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <div className="flex-1">
            <label htmlFor="track-complaint-input" className="sr-only">
              {t.trackModal.inputLabel}
            </label>
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 text-[#526071] absolute left-3.5 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="track-complaint-input"
                type="text"
                value={inputId}
                onChange={(e) => setInputId(e.target.value)}
                placeholder={t.trackModal.inputPlaceholder}
                className="w-full min-h-[48px] pl-10 pr-4 font-mono text-sm uppercase bg-[#F8FAFC] focus:bg-white border border-[#CBD5E1] focus:border-[#0F1E33] rounded-lg text-[#0F172A] placeholder:font-sans placeholder:normal-case placeholder:text-[#64748B] outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            className="min-h-[48px] px-5 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            {t.trackModal.lookupBtn}
          </button>
        </form>

        {/* Quick Sample IDs */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[#526071] font-medium">{t.trackModal.sampleLabel}</span>
          {['BTW-1042', 'BTW-1089'].map((sampleId) => (
            <button
              key={sampleId}
              type="button"
              onClick={() => runLookup(sampleId)}
              className="font-mono font-semibold text-[#0F1E33] bg-[#F1F5F9] hover:bg-[#E2E8F0] border border-[#DCE2EA] rounded px-2.5 py-1.5 min-h-[34px] cursor-pointer"
            >
              {sampleId}
            </button>
          ))}
          {sessionIssues.length > 0 && (
            <>
              <span className="text-[#526071] font-medium ml-1">{t.trackModal.sessionIdsLabel}</span>
              {sessionIssues.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => runLookup(item.id)}
                  className="font-mono font-semibold text-[#047857] bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] rounded px-2.5 py-1.5 min-h-[34px] cursor-pointer"
                >
                  {item.id}
                </button>
              ))}
            </>
          )}
        </div>

        {/* Result Area */}
        {!hasSearched ? (
          <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center text-sm text-[#526071]">
            {t.trackModal.emptyPrompt}
          </div>
        ) : !matchedIssue ? (
          <div
            role="alert"
            className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 flex items-start gap-3 text-sm text-[#991B1B]"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#B91C1C]" aria-hidden="true" />
            <p className="font-medium leading-relaxed">{t.trackModal.invalidError}</p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs font-medium text-[#78350F] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-3.5 py-2">
              {t.trackModal.demoRecordBadge}
            </p>

            <div className="rounded-xl border border-[#DCE2EA] bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-sm font-bold text-[#334155] tabular-nums">
                    {matchedIssue.id}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-[#0F1E33] leading-snug">
                    {matchedIssue.title[lang]}
                  </h3>
                </div>
                <StatusBadge
                  status={matchedIssue.status}
                  label={t.statusLabels[matchedIssue.status]}
                />
              </div>

              <dl className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3.5 border-t border-[#EEF2F6] text-xs">
                <div>
                  <dt className="text-[#526071]">{t.trackModal.categoryField}</dt>
                  <dd className="font-semibold text-[#0F1E33] mt-0.5">
                    {t.categories[matchedIssue.category]}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#526071]">{t.trackModal.wardField}</dt>
                  <dd className="font-semibold text-[#0F1E33] mt-0.5 tabular-nums">
                    {t.map.wardLabel} {matchedIssue.ward}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-[#526071]">{t.trackModal.submittedField}</dt>
                  <dd className="font-semibold text-[#0F1E33] mt-0.5">
                    {matchedIssue.reportedAt[lang]} · {matchedIssue.landmark[lang]}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 pt-3.5 border-t border-[#EEF2F6]">
                <h4 className="text-xs font-bold text-[#0F1E33] uppercase tracking-wider">
                  {t.trackModal.latestUpdateTitle}
                </h4>
                <p className="mt-1 text-sm text-[#334155] leading-relaxed">
                  {matchedIssue.latestUpdate[lang]}
                </p>
              </div>
            </div>

            {/* Progress Timeline */}
            <div className="rounded-xl border border-[#DCE2EA] bg-[#F8FAFC] p-5">
              <h4 className="text-sm font-bold text-[#0F1E33] mb-4">
                {t.trackModal.timelineTitle}
              </h4>
              <ol className="space-y-4">
                {matchedIssue.timeline.map((step, index) => {
                  const isLast = index === matchedIssue.timeline.length - 1;
                  const dotColor =
                    step.status === 'resolved'
                      ? 'bg-[#047857]'
                      : step.status === 'in_progress'
                        ? 'bg-[#B45309]'
                        : 'bg-[#B91C1C]';
                  return (
                    <li key={step.id} className="relative pl-6">
                      {!isLast && (
                        <span
                          aria-hidden="true"
                          className="absolute left-[7px] top-4 bottom-[-16px] w-px bg-[#CBD5E1]"
                        />
                      )}
                      <span
                        aria-hidden="true"
                        className={`absolute left-0 top-1.5 w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm ${dotColor}`}
                      />
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                        <span className="font-bold text-[#0F1E33]">
                          {t.statusLabels[step.status]}
                        </span>
                        <span className="text-[#64748B]">·</span>
                        <span className="font-medium text-[#334155]">{step.department[lang]}</span>
                        <span className="text-[#64748B]">·</span>
                        <span className="text-[#526071]">{step.date[lang]}</span>
                      </div>
                      <p className="mt-1 text-sm text-[#334155] leading-relaxed">
                        {step.note[lang]}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </div>

            <p className="text-xs text-[#526071]">{t.trackModal.privacyNote}</p>
          </div>
        )}
      </div>
    </ModalShell>
  );
}
