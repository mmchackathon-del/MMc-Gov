import { CheckCircle2, Clock, RotateCcw } from 'lucide-react';
import type { ResolutionStatus } from '../../types/phase4';

interface ResolutionBadgeProps {
  status: ResolutionStatus;
  label: string;
}

export function ResolutionBadge({ status, label }: ResolutionBadgeProps) {
  if (status === 'none') return null;

  const styles =
    status === 'approved'
      ? {
          cls: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
          Icon: CheckCircle2,
        }
      : status === 'returned'
        ? {
            cls: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
            Icon: RotateCcw,
          }
        : {
            cls: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
            Icon: Clock,
          };

  const Icon = styles.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded border whitespace-nowrap ${styles.cls}`}
    >
      <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
