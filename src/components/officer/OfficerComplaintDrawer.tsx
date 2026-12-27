import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import {
  fetchComplaintDetailForManagement,
  officerSubmitResolution,
  officerUpdateProgress,
  uploadResolutionEvidence,
} from '../../services/managementService';
import type { Language } from '../../types/civic';
import type { AdminComplaintDetailPayload } from '../../types/phase4';
import type { Translations } from '../../i18n/translations';
import type { Phase3Translations } from '../../i18n/phase3Translations';
import type { Phase4Translations } from '../../i18n/phase4Translations';
import {
  canOfficerSubmitResolution,
  formatShortDate,
  getAllowedOfficerStatuses,
  validateOfficerProgressNote,
  validateResolutionSummary,
} from '../../utils/managementLogic';
import { validateAttachmentFile } from '../../utils/complaintLogic';
import { ComplaintStatusBadge } from '../auth/ComplaintStatusBadge';
import { ResolutionBadge } from '../management/ResolutionBadge';
import { AttachmentGallery } from '../management/AttachmentGallery';

interface OfficerComplaintDrawerProps {
  complaintId: string | null;
  officerId: string;
  lang: Language;
  t: Translations;
  t3: Phase3Translations;
  t4: Phase4Translations;
  onClose: () => void;
  onChanged: () => void;
}

export function OfficerComplaintDrawer({
  complaintId,
  officerId,
  lang,
  t,
  t3,
  t4,
  onClose,
  onChanged,
}: OfficerComplaintDrawerProps) {
  const [detail, setDetail] = useState<AdminComplaintDetailPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Progress update form
  const [targetStatus, setTargetStatus] = useState<'assigned' | 'under_review' | 'in_progress'>('in_progress');
  const [progressNote, setProgressNote] = useState('');
  const [progressInternal, setProgressInternal] = useState(false);
  const [savingProgress, setSavingProgress] = useState(false);

  // Resolution submission form
  const [resolutionSummary, setResolutionSummary] = useState('');
  const [submittingResolution, setSubmittingResolution] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadDetail = async (id: string) => {
    setLoading(true);
    setLoadError(null);
    const res = await fetchComplaintDetailForManagement(id);
    if (!res.ok || !res.data) {
      setDetail(null);
      setLoadError(t4.errors[res.errorCode ?? 'generic']);
    } else {
      setDetail(res.data);
      const allowed = getAllowedOfficerStatuses(
        res.data.complaint.status,
        res.data.complaint.assigned_officer_id === officerId
      );
      if (allowed.length > 0) {
        setTargetStatus(allowed[0] as 'assigned' | 'under_review' | 'in_progress');
      } else {
        setTargetStatus('in_progress');
      }
      setResolutionSummary(res.data.complaint.resolution_summary ?? '');
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!complaintId) {
      setDetail(null);
      setFeedback(null);
      return;
    }
    setFeedback(null);
    setProgressNote('');
    void loadDetail(complaintId);
  }, [complaintId]);

  useEffect(() => {
    if (!complaintId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [complaintId, onClose]);

  if (!complaintId) return null;

  const isClosed =
    detail?.complaint.status === 'resolved' || detail?.complaint.status === 'rejected';
  const isAssignedToMe = detail?.complaint.assigned_officer_id === officerId;
  const canSubmitResolution = detail
    ? canOfficerSubmitResolution({
        status: detail.complaint.status,
        resolutionStatus: detail.complaint.resolution_status,
        isAssignedToOfficer: isAssignedToMe,
      })
    : false;

  const handleProgressSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!detail || savingProgress || isClosed || !isAssignedToMe) return;
    setFeedback(null);

    if (validateOfficerProgressNote(progressNote) !== 'ok') {
      setFeedback({ type: 'err', text: t4.errors.validation });
      return;
    }

    setSavingProgress(true);
    try {
      const res = await officerUpdateProgress({
        complaintId: detail.complaint.id,
        newStatus: targetStatus,
        message: progressNote,
        isInternal: progressInternal,
      });
      if (!res.ok) {
        setFeedback({ type: 'err', text: t4.errors[res.errorCode ?? 'generic'] });
        return;
      }
      setProgressNote('');
      setFeedback({ type: 'ok', text: t4.officer.drawer.progressUpdated });
      await loadDetail(detail.complaint.id);
      onChanged();
    } finally {
      setSavingProgress(false);
    }
  };

  const handleEvidenceUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !detail || uploadingPhoto || isClosed) return;
    setFeedback(null);

    if (validateAttachmentFile(file) !== 'ok') {
      setFeedback({ type: 'err', text: t4.errors.validation });
      return;
    }

    setUploadingPhoto(true);
    try {
      const res = await uploadResolutionEvidence({
        officerId,
        complaintId: detail.complaint.id,
        file,
      });
      if (!res.ok) {
        setFeedback({ type: 'err', text: t4.errors[res.errorCode ?? 'upload_failed'] });
        return;
      }
      setFeedback({ type: 'ok', text: t4.officer.drawer.evidenceUploaded });
      await loadDetail(detail.complaint.id);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmitResolution = async (e: FormEvent) => {
    e.preventDefault();
    if (!detail || submittingResolution || !canSubmitResolution) return;
    setFeedback(null);

    if (validateResolutionSummary(resolutionSummary) !== 'ok') {
      setFeedback({ type: 'err', text: t4.errors.validation });
      return;
    }

    setSubmittingResolution(true);
    try {
      const res = await officerSubmitResolution({
        complaintId: detail.complaint.id,
        summary: resolutionSummary,
      });
      if (!res.ok) {
        setFeedback({ type: 'err', text: t4.errors[res.errorCode ?? 'generic'] });
        return;
      }
      setFeedback({ type: 'ok', text: t4.officer.drawer.resolutionSubmitted });
      await loadDetail(detail.complaint.id);
      onChanged();
    } finally {
      setSubmittingResolution(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0F1E33]/50"
      role="dialog"
      aria-modal="true"
      aria-label={t4.admin.drawer.detailsHeading}
    >
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative w-full max-w-2xl bg-white h-full overflow-y-auto shadow-2xl flex flex-col">
        <div className="sticky top-0 z-10 bg-white border-b border-[#DCE2EA] px-5 py-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-xs font-bold text-[#334155]">
              {detail?.complaint.tracking_id ?? '—'}
            </p>
            <h2 className="text-base font-bold text-[#0F1E33] truncate">
              {detail?.complaint.title ?? t4.admin.drawer.detailsHeading}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t4.admin.drawer.close}
            className="min-h-[40px] min-w-[40px] rounded-lg border border-[#DCE2EA] hover:bg-[#F1F5F9] flex items-center justify-center text-[#334155] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-6 flex-1">
          {loading && (
            <div className="py-12 text-center" role="status">
              <Loader2 className="w-6 h-6 animate-spin text-[#0F1E33] mx-auto" aria-hidden="true" />
              <p className="mt-2 text-sm text-[#526071]">{t4.common.loading}</p>
            </div>
          )}

          {loadError && !loading && (
            <div role="alert" className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#991B1B] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{loadError}</span>
            </div>
          )}

          {feedback && (
            <div
              role={feedback.type === 'err' ? 'alert' : 'status'}
              className={`rounded-lg border p-3 text-xs font-semibold flex items-center gap-2 ${
                feedback.type === 'ok'
                  ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]'
                  : 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
              }`}
            >
              {feedback.type === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {detail && !loading && (
            <>
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <ComplaintStatusBadge
                    status={detail.complaint.status}
                    label={t3.statuses[detail.complaint.status]}
                  />
                  {detail.complaint.resolution_status &&
                    detail.complaint.resolution_status !== 'none' && (
                      <ResolutionBadge
                        status={detail.complaint.resolution_status}
                        label={t4.resolutionStatuses[detail.complaint.resolution_status]}
                      />
                    )}
                </div>

                <dl className="grid grid-cols-2 gap-3 text-xs bg-[#F8FAFC] border border-[#DCE2EA] rounded-xl p-4">
                  <div>
                    <dt className="text-[#526071]">{t4.admin.complaints.columns.category}</dt>
                    <dd className="font-semibold text-[#0F1E33] mt-0.5">
                      {t.categories[detail.complaint.category]}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#526071]">{t4.admin.complaints.columns.ward}</dt>
                    <dd className="font-semibold text-[#0F1E33] mt-0.5 tabular-nums">
                      {t4.common.wardPrefix} {detail.complaint.ward_number}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-[#526071]">{t3.complaintDetail.locationLabel}</dt>
                    <dd className="font-semibold text-[#0F1E33] mt-0.5">
                      {detail.complaint.location_description}
                    </dd>
                  </div>
                </dl>

                <p className="text-sm text-[#334155] leading-relaxed whitespace-pre-line">
                  {detail.complaint.description}
                </p>

                {isClosed && (
                  <p className="text-xs font-medium text-[#334155] bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg px-3.5 py-2.5">
                    {t4.officer.drawer.closedBanner}
                  </p>
                )}

                {detail.complaint.resolution_status === 'pending_verification' && (
                  <div className="text-xs font-medium text-[#92400E] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-3.5 py-2.5 flex items-center gap-2">
                    <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t4.officer.drawer.awaitingAdminBanner}</span>
                  </div>
                )}

                {detail.complaint.resolution_status === 'returned' && (
                  <div className="text-xs font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3.5 py-2.5 flex items-center gap-2">
                    <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t4.officer.drawer.returnedBanner}</span>
                  </div>
                )}
              </div>

              {/* Officer Progress Update Form */}
              {!isClosed && isAssignedToMe && (
                <form
                  onSubmit={handleProgressSubmit}
                  className="border border-[#DCE2EA] rounded-xl p-4 space-y-3"
                >
                  <h3 className="text-sm font-bold text-[#0F1E33]">
                    {t4.officer.drawer.progressHeading}
                  </h3>
                  <div>
                    <label htmlFor="off-status-select" className="block text-xs font-semibold text-[#334155] mb-1">
                      {t4.admin.drawer.newStatusLabel}
                    </label>
                    <select
                      id="off-status-select"
                      value={targetStatus}
                      onChange={(e) =>
                        setTargetStatus(e.target.value as 'assigned' | 'under_review' | 'in_progress')
                      }
                      className="w-full min-h-[42px] px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
                    >
                      <option value="under_review">{t3.statuses.under_review}</option>
                      <option value="in_progress">{t3.statuses.in_progress}</option>
                      <option value="assigned">{t3.statuses.assigned}</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="off-progress-note" className="block text-xs font-semibold text-[#334155] mb-1">
                      {t4.officer.drawer.progressNoteLabel}
                    </label>
                    <textarea
                      id="off-progress-note"
                      rows={3}
                      value={progressNote}
                      onChange={(e) => setProgressNote(e.target.value)}
                      placeholder={t4.officer.drawer.progressNotePlaceholder}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A] outline-none focus:border-[#0F1E33]"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs text-[#334155] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={progressInternal}
                      onChange={(e) => setProgressInternal(e.target.checked)}
                      className="w-4 h-4 accent-[#0F1E33]"
                    />
                    <span>{t4.officer.drawer.internalToggle}</span>
                  </label>
                  <button
                    type="submit"
                    disabled={savingProgress}
                    className="min-h-[42px] px-4 text-xs font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] disabled:opacity-60 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {savingProgress && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                    <span>{t4.officer.drawer.updateProgressBtn}</span>
                  </button>
                </form>
              )}

              {/* Submit Resolution for Admin Verification (No Direct Self-Resolve) */}
              {!isClosed && isAssignedToMe && (
                <section className="border border-[#DCE2EA] rounded-xl p-4 space-y-4 bg-[#F8FAFC]">
                  <div>
                    <h3 className="text-sm font-bold text-[#0F1E33]">
                      {t4.officer.drawer.resolutionHeading}
                    </h3>
                    <p className="mt-1 text-xs text-[#526071] leading-relaxed">
                      {t4.officer.drawer.resolutionRuleHint}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="off-evidence-upload"
                      className="block text-xs font-semibold text-[#334155]"
                    >
                      {t4.officer.drawer.uploadEvidenceLabel}
                    </label>
                    <label className="inline-flex items-center gap-2 min-h-[40px] px-3.5 text-xs font-semibold text-[#0F1E33] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg cursor-pointer">
                      {uploadingPhoto ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{t4.officer.drawer.uploadEvidenceBtn}</span>
                      <input
                        id="off-evidence-upload"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleEvidenceUpload}
                        disabled={uploadingPhoto}
                        className="sr-only"
                      />
                    </label>
                    <p className="text-[11px] text-[#64748B]">{t4.officer.drawer.uploadHint}</p>
                  </div>

                  {canSubmitResolution && (
                    <form onSubmit={handleSubmitResolution} className="space-y-3 pt-2 border-t border-[#E2E8F0]">
                      <div>
                        <label
                          htmlFor="off-resolution-summary"
                          className="block text-xs font-semibold text-[#334155] mb-1"
                        >
                          {t4.officer.drawer.resolutionSummaryLabel}
                        </label>
                        <textarea
                          id="off-resolution-summary"
                          rows={3}
                          value={resolutionSummary}
                          onChange={(e) => setResolutionSummary(e.target.value)}
                          placeholder={t4.officer.drawer.resolutionSummaryPlaceholder}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A] outline-none focus:border-[#0F1E33]"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={submittingResolution}
                        className="min-h-[42px] px-4 text-xs font-semibold text-white bg-[#047857] hover:bg-[#065F46] disabled:opacity-60 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {submittingResolution && (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        )}
                        <span>{t4.officer.drawer.submitResolutionBtn}</span>
                      </button>
                    </form>
                  )}
                </section>
              )}

              {/* Evidence Gallery */}
              <section className="space-y-2.5">
                <h3 className="text-sm font-bold text-[#0F1E33]">
                  {t4.admin.drawer.attachmentsHeading}
                </h3>
                <AttachmentGallery
                  attachments={detail.attachments}
                  labels={{
                    noAttachments: t4.admin.drawer.noAttachments,
                    citizenEvidence: t4.admin.drawer.citizenEvidence,
                    resolutionEvidence: t4.admin.drawer.resolutionEvidence,
                    visibleToCitizen: t4.admin.drawer.visibleToCitizen,
                    privateReviewOnly: t4.admin.drawer.privateReviewOnly,
                    openPhoto: t4.admin.drawer.openPhoto,
                  }}
                />
              </section>

              {/* Timeline */}
              <section className="space-y-3">
                <h3 className="text-sm font-bold text-[#0F1E33]">
                  {t4.admin.drawer.timelineHeading}
                </h3>
                {detail.updates.length === 0 ? (
                  <p className="text-sm text-[#526071]">{t4.admin.drawer.noUpdates}</p>
                ) : (
                  <ol className="space-y-3">
                    {detail.updates.map((upd) => (
                      <li
                        key={upd.id}
                        className={`rounded-lg border p-3 text-xs space-y-1 ${
                          upd.is_internal
                            ? 'bg-[#FFFBEB] border-[#FDE68A]'
                            : 'bg-[#F8FAFC] border-[#DCE2EA]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-[#0F1E33]">
                            {t3.statuses[upd.new_status]}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-semibold ${
                              upd.is_internal
                                ? 'bg-[#FEF3C7] text-[#92400E]'
                                : 'bg-[#EFF6FF] text-[#1D4ED8]'
                            }`}
                          >
                            {upd.is_internal && <Lock className="w-3 h-3" aria-hidden="true" />}
                            <span>
                              {upd.is_internal
                                ? t4.admin.drawer.internalBadge
                                : t4.admin.drawer.publicBadge}
                            </span>
                          </span>
                          <span className="text-[#64748B] ml-auto">
                            {formatShortDate(upd.created_at, lang)}
                          </span>
                        </div>
                        <p className="text-sm text-[#334155] leading-relaxed whitespace-pre-line">
                          {upd.message}
                        </p>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
