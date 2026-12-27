import { AlertCircle, CheckCircle2, Clock, Eye, Flag, Info } from 'lucide-react';
import type { IssueStatus } from '../../types/civic';

type ExtendedStatus = IssueStatus | 'notice' | 'active' | 'completed';

interface StatusBadgeProps {
  status: ExtendedStatus;
  label: string;
  compact?: boolean;
}

const STATUS_STYLE: Record<
  ExtendedStatus,
  { text: string; bg: string; border: string; Icon: typeof AlertCircle }
> = {
  pending: {
    text: 'text-[#B91C1C]',
    bg: 'bg-[#FEF2F2]',
    border: 'border-[#FECACA]',
    Icon: AlertCircle,
  },
  reported: {
    text: 'text-[#B91C1C]',
    bg: 'bg-[#FEF2F2]',
    border: 'border-[#FECACA]',
    Icon: Flag,
  },
  under_review: {
    text: 'text-[#1D4ED8]',
    bg: 'bg-[#EFF6FF]',
    border: 'border-[#BFDBFE]',
    Icon: Eye,
  },
  in_progress: {
    text: 'text-[#B45309]',
    bg: 'bg-[#FFFBEB]',
    border: 'border-[#FDE68A]',
    Icon: Clock,
  },
  resolved: {
    text: 'text-[#047857]',
    bg: 'bg-[#ECFDF5]',
    border: 'border-[#A7F3D0]',
    Icon: CheckCircle2,
  },
  completed: {
    text: 'text-[#047857]',
    bg: 'bg-[#ECFDF5]',
    border: 'border-[#A7F3D0]',
    Icon: CheckCircle2,
  },
  active: {
    text: 'text-[#047857]',
    bg: 'bg-[#ECFDF5]',
    border: 'border-[#A7F3D0]',
    Icon: CheckCircle2,
  },
  notice: {
    text: 'text-[#334155]',
    bg: 'bg-[#F1F5F9]',
    border: 'border-[#CBD5E1]',
    Icon: Info,
  },
};

export function StatusBadge({ status, label, compact = false }: StatusBadgeProps) {
  const { text, bg, border, Icon } = STATUS_STYLE[status] ?? STATUS_STYLE.notice;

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
