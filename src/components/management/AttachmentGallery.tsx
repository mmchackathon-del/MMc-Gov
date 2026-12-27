import { ExternalLink, Eye, Lock } from 'lucide-react';
import type { ComplaintAttachment } from '../../types/phase3';
import { sanitizeExternalUrl } from '../../utils/civicLogic';

interface AttachmentGalleryProps {
  attachments: ComplaintAttachment[];
  labels: {
    noAttachments: string;
    citizenEvidence: string;
    resolutionEvidence: string;
    visibleToCitizen: string;
    privateReviewOnly: string;
    openPhoto: string;
  };
}

export function AttachmentGallery({ attachments, labels }: AttachmentGalleryProps) {
  if (attachments.length === 0) {
    return <p className="text-sm text-[#526071]">{labels.noAttachments}</p>;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {attachments.map((att) => {
        const safeUrl = att.signedUrl ? sanitizeExternalUrl(att.signedUrl) : null;
        const isResolution = att.attachment_kind === 'resolution_evidence';
        const isVisible = att.visible_to_citizen !== false;

        return (
          <div
            key={att.id}
            className="border border-[#DCE2EA] rounded-lg overflow-hidden bg-[#F8FAFC] flex flex-col"
          >
            {safeUrl ? (
              <img
                src={safeUrl}
                alt={isResolution ? labels.resolutionEvidence : labels.citizenEvidence}
                className="w-full h-40 object-cover bg-[#E2E8F0]"
              />
            ) : (
              <div className="h-28 flex items-center justify-center text-xs text-[#64748B] px-3 text-center">
                {att.file_type}
              </div>
            )}
            <div className="p-2.5 space-y-2 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`px-2 py-0.5 rounded font-semibold border ${
                    isResolution
                      ? 'bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE]'
                      : 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]'
                  }`}
                >
                  {isResolution ? labels.resolutionEvidence : labels.citizenEvidence}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-medium border ${
                    isVisible
                      ? 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]'
                      : 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]'
                  }`}
                >
                  {isVisible ? (
                    <Eye className="w-3 h-3" aria-hidden="true" />
                  ) : (
                    <Lock className="w-3 h-3" aria-hidden="true" />
                  )}
                  <span>{isVisible ? labels.visibleToCitizen : labels.privateReviewOnly}</span>
                </span>
              </div>
              {safeUrl && (
                <a
                  href={safeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#0F1E33] hover:underline"
                >
                  <span>{labels.openPhoto}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
