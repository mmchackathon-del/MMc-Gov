import { CheckCircle2, Clock, Eye, Flag, UserCheck, XCircle } from 'lucide-react';
import type { ComplaintStatus } from '../../types/phase3';

interface ComplaintStatusBadgeProps {
  status: ComplaintStatus;
  label: string;
  compact?: boolean;
}

const STYLE_MAP: Record<
  ComplaintStatus,
  { bg: string; text: string; border: string; Icon: typeof Flag }
> = {
  submitted: {
    bg: 'bg-[#F1F5F9]',
    text: 'text-[#334155]',
    border: 'border-[#CBD5E1]',
    Icon: Flag,
  },
  under_review: {
    bg: 'bg-[#EFF6FF]',
    text: 'text-[#1D4ED8]',
    border: 'border-[#BFDBFE]',
    Icon: Eye,
  },
  assigned: {
    bg: 'bg-[#EEF2FF]',
    text: 'text-[#4338CA]',
    border: 'border-[#C7D2FE]',
    Icon: UserCheck,
  },
  in_progress: {
    bg: 'bg-[#FFFBEB]',
    text: 'text-[#B45309]',
    border: 'border-[#FDE68A]',
    Icon: Clock,
  },
  resolved: {
    bg: 'bg-[#ECFDF5]',
    text: 'text-[#047857]',
    border: 'border-[#A7F3D0]',
    Icon: CheckCircle2,
  },
  rejected: {
    bg: 'bg-[#FEF2F2]',
    text: 'text-[#B91C1C]',
    border: 'border-[#FECACA]',
    Icon: XCircle,
  },
};

export function ComplaintStatusBadge({ status, label, compact = false }: ComplaintStatusBadgeProps) {
  const { bg, text, border, Icon } = STYLE_MAP[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold whitespace-nowrap border rounded ${bg} ${text} ${border} ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <Icon className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
