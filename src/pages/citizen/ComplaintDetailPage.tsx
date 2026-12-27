import { useEffect, useState } from 'react';
import { ArrowLeft, ExternalLink, Loader2, Lock } from 'lucide-react';
import { getComplaintDetailsByTrackingId } from '../../services/complaintService';
import type { Language, PageRoute } from '../../types/civic';
import type { ComplaintWithDetails } from '../../types/phase3';
import type { Translations } from '../../i18n/translations';
import type { Phase3Translations } from '../../i18n/phase3Translations';
import { sanitizeExternalUrl } from '../../utils/civicLogic';
import { ComplaintStatusBadge } from '../../components/auth/ComplaintStatusBadge';

interface ComplaintDetailPageProps {
  trackingId: string;
  lang: Language;
  t: Translations;
  t3: Phase3Translations;
  onNavigate: (route: PageRoute) => void;
}

export function ComplaintDetailPage({
  trackingId,
  lang,
  t,
  t3,
  onNavigate,
}: ComplaintDetailPageProps) {
  const [data, setData] = useState<ComplaintWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setNotFound(false);
      const res = await getComplaintDetailsByTrackingId(trackingId);
      if (!active) return;
      if (!res.ok || !res.data) {
        setData(null);
        setNotFound(true);
      } else {
        setData(res.data);
      }
      setLoading(false);
    };
    void load();
    return () => {
      active = false;
    };
  }, [trackingId]);

  const formatDateTime = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(lang === 'ne' ? 'ne-NP' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center" role="status">
        <Loader2 className="w-7 h-7 animate-spin text-[#0F1E33] mx-auto" aria-hidden="true" />
        <p className="mt-3 text-sm text-[#526071]">{t3.complaintDetail.loading}</p>
      </div>
    );
  }

  if (notFound || !data) {
    return (
      <section className="max-w-xl mx-auto px-4 py-14">
        <div className="bg-white border border-[#DCE2EA] rounded-xl p-8 text-center">
          <h1 className="text-xl font-bold text-[#0F1E33]">{t3.complaintDetail.notFoundTitle}</h1>
          <p className="mt-2 text-sm text-[#526071] leading-relaxed">
            {t3.complaintDetail.notFoundBody}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="mt-6 min-h-[44px] px-5 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg cursor-pointer"
          >
            {t3.complaintDetail.backToDashboard}
          </button>
        </div>
      </section>
    );
  }

  const { complaint, updates, attachments } = data;
  const latestUpdate = updates[updates.length - 1];

  return (
    <section className="max-w-4xl mx-auto px-4 py-8 sm:py-10 space-y-6">
      <button
        type="button"
        onClick={() => onNavigate('dashboard')}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#334155] hover:text-[#0F1E33] cursor-pointer min-h-[36px]"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>{t3.complaintDetail.backToDashboard}</span>
      </button>

      {/* Main Summary */}
      <div className="bg-white border border-[#DCE2EA] rounded-xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-sm font-bold text-[#334155]">{complaint.tracking_id}</p>
            <h1 className="mt-1 font-display text-2xl font-extrabold text-[#0F1E33] leading-snug">
              {complaint.title}
            </h1>
          </div>
          <ComplaintStatusBadge
            status={complaint.status}
            label={t3.statuses[complaint.status]}
          />
        </div>

        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#EEF2F6] text-xs">
          <div>
            <dt className="text-[#526071]">{t3.complaintDetail.categoryLabel}</dt>
            <dd className="mt-0.5 font-semibold text-[#0F1E33]">
              {t.categories[complaint.category]}
            </dd>
          </div>
          <div>
            <dt className="text-[#526071]">{t3.complaintDetail.wardLabel}</dt>
            <dd className="mt-0.5 font-semibold text-[#0F1E33] tabular-nums">
              {t3.dashboard.wardPrefix} {complaint.ward_number}
            </dd>
          </div>
          <div className="col-span-2">
            <dt className="text-[#526071]">{t3.complaintDetail.locationLabel}</dt>
            <dd className="mt-0.5 font-semibold text-[#0F1E33]">
              {complaint.location_description}
            </dd>
          </div>
          <div>
            <dt className="text-[#526071]">{t3.complaintDetail.submittedLabel}</dt>
            <dd className="mt-0.5 font-medium text-[#334155]">
              {formatDateTime(complaint.created_at)}
            </dd>
          </div>
          <div>
            <dt className="text-[#526071]">{t3.complaintDetail.updatedLabel}</dt>
            <dd className="mt-0.5 font-medium text-[#334155]">
              {formatDateTime(complaint.updated_at)}
            </dd>
          </div>
          {complaint.latitude !== null && complaint.longitude !== null && (
            <div className="col-span-2">
              <dt className="text-[#526071]">{t3.complaintDetail.coordinatesLabel}</dt>
              <dd className="mt-0.5 font-mono font-medium text-[#334155]">
                {complaint.latitude}, {complaint.longitude}
              </dd>
            </div>
          )}
        </dl>

        <div className="pt-4 border-t border-[#EEF2F6]">
          <h2 className="text-xs font-bold text-[#0F1E33] uppercase tracking-wider">
            {t3.complaintDetail.descriptionHeading}
          </h2>
          <p className="mt-1.5 text-sm text-[#334155] leading-relaxed whitespace-pre-line">
            {complaint.description}
          </p>
        </div>

        {complaint.assigned_department_name && (
          <div className="rounded-lg bg-[#EEF2FF] border border-[#C7D2FE] px-4 py-3 text-xs text-[#312E81]">
            <span className="font-semibold">
              {lang === 'ne' ? 'तोकिएको श्रेणी: ' : 'Assigned category: '}
            </span>
            <span>{complaint.assigned_department_name}</span>
          </div>
        )}

        {complaint.resolution_status === 'approved' && complaint.resolution_summary && (
          <div className="rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] p-4">
            <h2 className="text-xs font-bold text-[#065F46] uppercase tracking-wider">
              {lang === 'ne' ? 'प्रमाणित समाधान सारांश' : 'Verified Resolution Summary'}
            </h2>
            <p className="mt-1 text-sm text-[#064E3B] leading-relaxed whitespace-pre-line">
              {complaint.resolution_summary}
            </p>
          </div>
        )}

        {complaint.status === 'rejected' && complaint.rejection_reason && (
          <div className="rounded-lg bg-[#FEF2F2] border border-[#FECACA] p-4">
            <h2 className="text-xs font-bold text-[#991B1B] uppercase tracking-wider">
              {lang === 'ne' ? 'अस्वीकृतिको कारण' : 'Reason for Rejection'}
            </h2>
            <p className="mt-1 text-sm text-[#7F1D1D] leading-relaxed whitespace-pre-line">
              {complaint.rejection_reason}
            </p>
          </div>
        )}

        {latestUpdate && (
          <div className="rounded-lg bg-[#F8FAFC] border border-[#DCE2EA] p-4">
            <h2 className="text-xs font-bold text-[#0F1E33] uppercase tracking-wider">
              {t3.complaintDetail.latestUpdateHeading}
            </h2>
            <p className="mt-1 text-sm text-[#334155] leading-relaxed">{latestUpdate.message}</p>
          </div>
        )}

        <p className="text-xs text-[#78350F] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-3.5 py-2.5">
          {t3.complaintDetail.municipalDisclaimer}
        </p>
      </div>

      {/* Status Timeline */}
      <div className="bg-white border border-[#DCE2EA] rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-lg font-bold text-[#0F1E33]">{t3.complaintDetail.timelineHeading}</h2>
          <span className="text-xs text-[#526071]">{t3.complaintDetail.citizenImmutableNote}</span>
        </div>

        {updates.length === 0 ? (
          <p className="text-sm text-[#526071]">{t3.complaintDetail.noUpdates}</p>
        ) : (
          <ol className="space-y-4">
            {updates.map((upd, idx) => {
              const isLast = idx === updates.length - 1;
              const dotClass =
                upd.new_status === 'resolved'
                  ? 'bg-[#047857]'
                  : upd.new_status === 'rejected'
                    ? 'bg-[#B91C1C]'
                    : upd.new_status === 'in_progress'
                      ? 'bg-[#B45309]'
                      : 'bg-[#0F1E33]';
              return (
                <li key={upd.id} className="relative pl-6">
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className="absolute left-[7px] top-4 bottom-[-16px] w-px bg-[#CBD5E1]"
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 top-1.5 w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm ${dotClass}`}
                  />
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                    <span className="font-bold text-[#0F1E33]">{t3.statuses[upd.new_status]}</span>
                    <span className="text-[#64748B]">·</span>
                    <span className="text-[#526071]">{formatDateTime(upd.created_at)}</span>
                  </div>
                  <p className="mt-1 text-sm text-[#334155] leading-relaxed">{upd.message}</p>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      {/* Private Attachments */}
      <div className="bg-white border border-[#DCE2EA] rounded-xl p-6 space-y-3">
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#334155]" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[#0F1E33]">
            {t3.complaintDetail.attachmentsHeading}
          </h2>
        </div>
        <p className="text-xs text-[#526071]">{t3.complaintDetail.privateEvidenceNote}</p>

        {attachments.length === 0 ? (
          <p className="text-sm text-[#526071] pt-1">{t3.complaintDetail.noAttachments}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {attachments.map((att) => {
              const safeUrl = att.signedUrl ? sanitizeExternalUrl(att.signedUrl) : null;
              return (
                <div
                  key={att.id}
                  className="border border-[#DCE2EA] rounded-lg overflow-hidden bg-[#F8FAFC]"
                >
                  {safeUrl ? (
                    <>
                      <img
                        src={safeUrl}
                        alt={t3.complaintDetail.attachmentsHeading}
                        className="w-full h-48 object-cover"
                      />
                      <div className="p-3 flex items-center justify-between text-xs">
                        <span className="text-[#526071]">{att.file_type}</span>
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#0F1E33] hover:underline"
                        >
                          <span>{t3.complaintDetail.openPhoto}</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </>
                  ) : (
                    <div className="p-5 text-xs text-[#526071]">{att.file_type}</div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
