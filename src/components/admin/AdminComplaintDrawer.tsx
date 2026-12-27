import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Lock,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  adminAssignComplaint,
  adminUpdateComplaintStatus,
  adminVerifyResolution,
  fetchComplaintDetailForManagement,
} from '../../services/managementService';
import type { Language } from '../../types/civic';
import type { ComplaintStatus } from '../../types/phase3';
import type {
  AdminComplaintDetailPayload,
  DepartmentRecord,
  OfficerProfileSummary,
} from '../../types/phase4';
import type { Translations } from '../../i18n/translations';
import type { Phase3Translations } from '../../i18n/phase3Translations';
import type { Phase4Translations } from '../../i18n/phase4Translations';
import {
  formatShortDate,
  getAllowedAdminStatuses,
  validateAssignmentInput,
  validateRejectionReason,
  validateReturnReason,
} from '../../utils/managementLogic';
import { ComplaintStatusBadge } from '../auth/ComplaintStatusBadge';
import { ResolutionBadge } from '../management/ResolutionBadge';
import { AttachmentGallery } from '../management/AttachmentGallery';

interface AdminComplaintDrawerProps {
  complaintId: string | null;
  lang: Language;
  t: Translations;
  t3: Phase3Translations;
  t4: Phase4Translations;
  officers: OfficerProfileSummary[];
  departments: DepartmentRecord[];
  onClose: () => void;
  onChanged: () => void;
}

export function AdminComplaintDrawer({
  complaintId,
  lang,
  t,
  t3,
  t4,
  officers,
  departments,
  onClose,
  onChanged,
}: AdminComplaintDrawerProps) {
  const [detail, setDetail] = useState<AdminComplaintDetailPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Assignment form
  const [selectedOfficerId, setSelectedOfficerId] = useState('');
  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [assignNote, setAssignNote] = useState('');
  const [assigning, setAssigning] = useState(false);

  // Status update form
  const [newStatus, setNewStatus] = useState<ComplaintStatus>('under_review');
  const [statusReason, setStatusReason] = useState('');
  const [statusInternal, setStatusInternal] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Verification form
  const [verifyNote, setVerifyNote] = useState('');
  const [exposeEvidence, setExposeEvidence] = useState(true);
  const [verifying, setVerifying] = useState(false);

  // Feedback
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
      setSelectedOfficerId(res.data.complaint.assigned_officer_id ?? '');
      setSelectedDeptId(res.data.complaint.assigned_department_id ?? '');
      const allowed = getAllowedAdminStatuses(
        res.data.complaint.status,
        Boolean(res.data.complaint.assigned_officer_id)
      );
      if (allowed.length > 0) setNewStatus(allowed[0]);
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
    setAssignNote('');
    setStatusReason('');
    setVerifyNote('');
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

  const activeDepartments = departments.filter((d) => d.is_active);
  const officerById = new Map(officers.map((o) => [o.id, o]));

  const handleAssign = async (e: FormEvent) => {
    e.preventDefault();
    if (!detail || assigning) return;
    setFeedback(null);

    const chosenOfficer = officers.find((o) => o.id === selectedOfficerId) ?? null;
    const chosenDept = departments.find((d) => d.id === selectedDeptId) ?? null;

    const check = validateAssignmentInput({
      officer: chosenOfficer,
      complaintWard: detail.complaint.ward_number,
      departmentId: chosenDept?.id ?? null,
      departmentName: chosenDept?.name_en ?? null,
    });

    if (check === 'officerRequired') {
      setFeedback({ type: 'err', text: t4.admin.drawer.selectOfficerPlaceholder });
      return;
    }
    if (check === 'inactiveOfficer') {
      setFeedback({ type: 'err', text: t4.admin.drawer.inactiveWarning });
      return;
    }
    if (check === 'outOfScope') {
      setFeedback({ type: 'err', text: t4.admin.drawer.outOfScopeWarning });
      return;
    }

    setAssigning(true);
    try {
      const res = await adminAssignComplaint({
        complaintId: detail.complaint.id,
        officerId: selectedOfficerId,
        departmentId: selectedDeptId || null,
        note: assignNote,
      });
      if (!res.ok) {
        setFeedback({ type: 'err', text: t4.errors[res.errorCode ?? 'generic'] });
        return;
      }
      setAssignNote('');
      setFeedback({ type: 'ok', text: t4.admin.drawer.assignSuccess });
      await loadDetail(detail.complaint.id);
      onChanged();
    } finally {
      setAssigning(false);
    }
  };

  const handleStatusUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!detail || updatingStatus) return;
    setFeedback(null);

    if (newStatus === 'rejected') {
      const check = validateRejectionReason(statusReason);
      if (check !== 'ok') {
        setFeedback({ type: 'err', text: t4.admin.drawer.rejectReasonHint });
        return;
      }
    }

    setUpdatingStatus(true);
    try {
      const res = await adminUpdateComplaintStatus({
        complaintId: detail.complaint.id,
        newStatus,
        reason: statusReason,
        isInternal: newStatus === 'rejected' ? false : statusInternal,
      });
      if (!res.ok) {
        setFeedback({ type: 'err', text: t4.errors[res.errorCode ?? 'generic'] });
        return;
      }
      setStatusReason('');
      setFeedback({ type: 'ok', text: t4.admin.drawer.statusUpdateSuccess });
      await loadDetail(detail.complaint.id);
      onChanged();
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleVerify = async (decision: 'approve' | 'return') => {
    if (!detail || verifying) return;
    setFeedback(null);

    if (decision === 'return' && validateReturnReason(verifyNote) !== 'ok') {
      setFeedback({ type: 'err', text: t4.errors.reason_required });
      return;
    }

    setVerifying(true);
    try {
      const res = await adminVerifyResolution({
        complaintId: detail.complaint.id,
        decision,
        note: verifyNote,
        exposeEvidence,
      });
      if (!res.ok) {
        setFeedback({ type: 'err', text: t4.errors[res.errorCode ?? 'generic'] });
        return;
      }
      setVerifyNote('');
      setFeedback({
        type: 'ok',
        text:
          decision === 'approve'
            ? t4.admin.drawer.verifySuccessApproved
            : t4.admin.drawer.verifySuccessReturned,
      });
      await loadDetail(detail.complaint.id);
      onChanged();
    } finally {
      setVerifying(false);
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
              {/* Metadata summary */}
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

                <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-[#F8FAFC] border border-[#DCE2EA] rounded-xl p-4">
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
                  <div>
                    <dt className="text-[#526071]">{t4.admin.complaints.columns.officer}</dt>
                    <dd className="font-semibold text-[#0F1E33] mt-0.5">
                      {detail.complaint.assigned_officer_id
                        ? officerById.get(detail.complaint.assigned_officer_id)?.full_name ??
                          detail.complaint.assigned_officer_id.slice(0, 8)
                        : t4.admin.drawer.unassignedLabel}
                    </dd>
                  </div>
                  <div className="col-span-2 sm:col-span-3">
                    <dt className="text-[#526071]">{t3.complaintDetail.locationLabel}</dt>
                    <dd className="font-semibold text-[#0F1E33] mt-0.5">
                      {detail.complaint.location_description}
                    </dd>
                  </div>
                  {detail.complaint.assigned_department_name && (
                    <div className="col-span-2">
                      <dt className="text-[#526071]">{t4.admin.drawer.assignedDeptLabel}</dt>
                      <dd className="font-semibold text-[#0F1E33] mt-0.5">
                        {detail.complaint.assigned_department_name}
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt className="text-[#526071]">{t3.complaintDetail.submittedLabel}</dt>
                    <dd className="text-[#334155] mt-0.5">
                      {formatShortDate(detail.complaint.created_at, lang)}
                    </dd>
                  </div>
                </dl>

                <p className="text-sm text-[#334155] leading-relaxed whitespace-pre-line">
                  {detail.complaint.description}
                </p>
              </div>

              {/* Resolution Verification Box */}
              {detail.complaint.resolution_status === 'pending_verification' && (
                <section className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 space-y-3">
                  <div className="flex items-center gap-2 text-[#92400E]">
                    <ShieldCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <h3 className="text-sm font-bold">{t4.admin.drawer.verificationHeading}</h3>
                  </div>
                  <p className="text-xs text-[#78350F]">{t4.admin.drawer.resolutionPendingBanner}</p>
                  {detail.complaint.resolution_summary && (
                    <div className="bg-white border border-[#FDE68A] rounded-lg p-3 text-sm text-[#0F172A]">
                      <p className="text-[11px] font-bold text-[#92400E] uppercase mb-1">
                        {t4.admin.drawer.resolutionSummaryLabel}
                      </p>
                      <p className="whitespace-pre-line">{detail.complaint.resolution_summary}</p>
                    </div>
                  )}
                  <div>
                    <label htmlFor="admin-verify-note" className="block text-xs font-semibold text-[#78350F] mb-1">
                      {t4.admin.drawer.verificationNoteLabel}
                    </label>
                    <textarea
                      id="admin-verify-note"
                      rows={3}
                      value={verifyNote}
                      onChange={(e) => setVerifyNote(e.target.value)}
                      placeholder={t4.admin.drawer.verificationNotePlaceholder}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#FCD34D] bg-white text-[#0F172A] outline-none focus:border-[#92400E]"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs text-[#78350F] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={exposeEvidence}
                      onChange={(e) => setExposeEvidence(e.target.checked)}
                      className="w-4 h-4 accent-[#0F1E33]"
                    />
                    <span>{t4.admin.drawer.exposeEvidenceLabel}</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={verifying}
                      onClick={() => void handleVerify('approve')}
                      className="min-h-[42px] px-4 text-xs font-semibold text-white bg-[#047857] hover:bg-[#065F46] disabled:opacity-60 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {verifying ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{t4.admin.drawer.approveResolutionBtn}</span>
                    </button>
                    <button
                      type="button"
                      disabled={verifying}
                      onClick={() => void handleVerify('return')}
                      className="min-h-[42px] px-4 text-xs font-semibold text-[#991B1B] bg-white hover:bg-[#FEF2F2] border border-[#FECACA] disabled:opacity-60 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t4.admin.drawer.returnResolutionBtn}</span>
                    </button>
                  </div>
                </section>
              )}

              {/* Assignment Form */}
              <form
                onSubmit={handleAssign}
                className="border border-[#DCE2EA] rounded-xl p-4 space-y-3"
              >
                <h3 className="text-sm font-bold text-[#0F1E33]">
                  {t4.admin.drawer.assignmentHeading}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="assign-officer" className="block text-xs font-semibold text-[#334155] mb-1">
                      {t4.admin.drawer.officerSelectLabel}
                    </label>
                    <select
                      id="assign-officer"
                      value={selectedOfficerId}
                      onChange={(e) => setSelectedOfficerId(e.target.value)}
                      className="w-full min-h-[42px] px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
                    >
                      <option value="">{t4.admin.drawer.selectOfficerPlaceholder}</option>
                      {officers.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.full_name} ({o.account_status} · {o.assigned_ward ? `W${o.assigned_ward}` : o.department ?? '—'})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="assign-dept" className="block text-xs font-semibold text-[#334155] mb-1">
                      {t4.admin.drawer.departmentSelectLabel}
                    </label>
                    <select
                      id="assign-dept"
                      value={selectedDeptId}
                      onChange={(e) => setSelectedDeptId(e.target.value)}
                      className="w-full min-h-[42px] px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
                    >
                      <option value="">{t4.admin.drawer.noDepartmentOption}</option>
                      {activeDepartments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {lang === 'ne' ? d.name_ne : d.name_en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="assign-note" className="block text-xs font-semibold text-[#334155] mb-1">
                    {t4.admin.drawer.assignmentNoteLabel}
                  </label>
                  <textarea
                    id="assign-note"
                    rows={2}
                    value={assignNote}
                    onChange={(e) => setAssignNote(e.target.value)}
                    placeholder={t4.admin.drawer.assignmentNotePlaceholder}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A] outline-none focus:border-[#0F1E33]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={assigning}
                  className="min-h-[42px] px-4 text-xs font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] disabled:opacity-60 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {assigning && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                  <span>
                    {detail.complaint.assigned_officer_id
                      ? t4.admin.drawer.reassignBtn
                      : t4.admin.drawer.assignBtn}
                  </span>
                </button>
              </form>

              {/* Controlled Status Update */}
              <form
                onSubmit={handleStatusUpdate}
                className="border border-[#DCE2EA] rounded-xl p-4 space-y-3"
              >
                <h3 className="text-sm font-bold text-[#0F1E33]">{t4.admin.drawer.statusHeading}</h3>
                <div>
                  <label htmlFor="admin-status-select" className="block text-xs font-semibold text-[#334155] mb-1">
                    {t4.admin.drawer.newStatusLabel}
                  </label>
                  <select
                    id="admin-status-select"
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as ComplaintStatus)}
                    className="w-full min-h-[42px] px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
                  >
                    {getAllowedAdminStatuses(
                      detail.complaint.status,
                      Boolean(detail.complaint.assigned_officer_id)
                    ).map((st) => (
                      <option key={st} value={st}>
                        {t3.statuses[st]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="admin-status-reason" className="block text-xs font-semibold text-[#334155] mb-1">
                    {t4.admin.drawer.reasonLabel}
                  </label>
                  <textarea
                    id="admin-status-reason"
                    rows={2}
                    value={statusReason}
                    onChange={(e) => setStatusReason(e.target.value)}
                    placeholder={t4.admin.drawer.reasonPlaceholder}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A] outline-none focus:border-[#0F1E33]"
                  />
                  {newStatus === 'rejected' && (
                    <p className="mt-1 text-[11px] text-[#B91C1C]">
                      {t4.admin.drawer.rejectReasonHint}
                    </p>
                  )}
                </div>
                {newStatus !== 'rejected' && (
                  <label className="flex items-center gap-2 text-xs text-[#334155] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={statusInternal}
                      onChange={(e) => setStatusInternal(e.target.checked)}
                      className="w-4 h-4 accent-[#0F1E33]"
                    />
                    <span>{t4.admin.drawer.internalNoteToggle}</span>
                  </label>
                )}
                <button
                  type="submit"
                  disabled={updatingStatus}
                  className={`min-h-[42px] px-4 text-xs font-semibold text-white disabled:opacity-60 rounded-lg inline-flex items-center gap-1.5 cursor-pointer ${
                    newStatus === 'rejected'
                      ? 'bg-[#B91C1C] hover:bg-[#991B1B]'
                      : 'bg-[#0F1E33] hover:bg-[#192E4D]'
                  }`}
                >
                  {updatingStatus && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                  <span>{t4.admin.drawer.updateStatusBtn}</span>
                </button>
              </form>

              {/* Attachments */}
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

              {/* Timeline (includes Internal Notes) */}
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

              {/* Assignment History */}
              <section className="space-y-2.5">
                <h3 className="text-sm font-bold text-[#0F1E33]">
                  {t4.admin.drawer.assignmentHistoryHeading}
                </h3>
                {detail.assignmentHistory.length === 0 ? (
                  <p className="text-sm text-[#526071]">{t4.admin.drawer.noHistory}</p>
                ) : (
                  <ul className="space-y-2">
                    {detail.assignmentHistory.map((h) => (
                      <li
                        key={h.id}
                        className="rounded-lg border border-[#DCE2EA] bg-[#F8FAFC] p-3 text-xs space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-[#0F1E33]">
                            → {officerById.get(h.new_officer_id)?.full_name ?? h.new_officer_id.slice(0, 8)}
                          </span>
                          <span className="text-[#64748B]">{formatShortDate(h.created_at, lang)}</span>
                        </div>
                        {h.department_name && (
                          <p className="text-[#526071]">{h.department_name}</p>
                        )}
                        {h.note && <p className="text-[#334155] italic">“{h.note}”</p>}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
