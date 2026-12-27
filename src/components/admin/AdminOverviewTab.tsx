import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  Inbox,
  ShieldCheck,
  UserPlus,
  XCircle,
} from 'lucide-react';
import type { Language } from '../../types/civic';
import type { ComplaintRecord } from '../../types/phase3';
import type { AdminDashboardMetrics, AuditLogRecord } from '../../types/phase4';
import type { Translations } from '../../i18n/translations';
import type { Phase3Translations } from '../../i18n/phase3Translations';
import type { Phase4Translations } from '../../i18n/phase4Translations';
import { ComplaintStatusBadge } from '../auth/ComplaintStatusBadge';
import { formatShortDate } from '../../utils/managementLogic';

interface AdminOverviewTabProps {
  lang: Language;
  t: Translations;
  t3: Phase3Translations;
  t4: Phase4Translations;
  metrics: AdminDashboardMetrics | null;
  unassignedQueue: ComplaintRecord[];
  verificationQueue: ComplaintRecord[];
  recentLogs: AuditLogRecord[];
  onOpenComplaint: (complaintId: string) => void;
  onGoToComplaints: (preset?: 'all' | 'unassigned' | 'pending_verification') => void;
}

export function AdminOverviewTab({
  lang,
  t,
  t3,
  t4,
  metrics,
  unassignedQueue,
  verificationQueue,
  recentLogs,
  onOpenComplaint,
  onGoToComplaints,
}: AdminOverviewTabProps) {
  const m = metrics ?? {
    total: 0,
    submitted: 0,
    under_review: 0,
    assigned: 0,
    in_progress: 0,
    resolved: 0,
    rejected: 0,
    awaiting_assignment: 0,
    pending_verification: 0,
    by_category: {},
    by_ward: {},
  };

  const kpis = [
    { label: t4.admin.metrics.total, value: m.total, Icon: ClipboardList, tone: 'text-[#0F1E33] bg-[#F1F5F9] border-[#DCE2EA]' },
    { label: t4.admin.metrics.submitted, value: m.submitted, Icon: Inbox, tone: 'text-[#334155] bg-[#F8FAFC] border-[#CBD5E1]' },
    { label: t4.admin.metrics.underReview, value: m.under_review, Icon: Eye, tone: 'text-[#1D4ED8] bg-[#EFF6FF] border-[#BFDBFE]' },
    { label: t4.admin.metrics.awaitingAssignment, value: m.awaiting_assignment, Icon: UserPlus, tone: 'text-[#4338CA] bg-[#EEF2FF] border-[#C7D2FE]' },
    { label: t4.admin.metrics.inProgress, value: m.in_progress, Icon: Clock, tone: 'text-[#B45309] bg-[#FFFBEB] border-[#FDE68A]' },
    { label: t4.admin.metrics.pendingVerification, value: m.pending_verification, Icon: ShieldCheck, tone: 'text-[#B45309] bg-[#FFFBEB] border-[#FDE68A]' },
    { label: t4.admin.metrics.resolved, value: m.resolved, Icon: CheckCircle2, tone: 'text-[#047857] bg-[#ECFDF5] border-[#A7F3D0]' },
    { label: t4.admin.metrics.rejected, value: m.rejected, Icon: XCircle, tone: 'text-[#B91C1C] bg-[#FEF2F2] border-[#FECACA]' },
  ];

  const categoryEntries = Object.entries(m.by_category).sort((a, b) => b[1] - a[1]);
  const wardEntries = Object.entries(m.by_ward)
    .map(([w, count]) => ({ ward: Number(w), count: Number(count) }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {kpis.map(({ label, value, Icon, tone }) => (
          <div
            key={label}
            className="bg-white border border-[#DCE2EA] rounded-xl p-4 flex flex-col justify-between gap-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#526071] leading-snug">{label}</span>
              <span className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${tone}`}>
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </div>
            <p className="font-display text-2xl font-extrabold text-[#0F1E33] tabular-nums">{value}</p>
          </div>
        ))}
      </div>

      {/* Action Queues */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <section className="bg-white border border-[#DCE2EA] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#0F1E33]">
              {t4.admin.overview.awaitingAssignmentHeading}
            </h2>
            <button
              type="button"
              onClick={() => onGoToComplaints('unassigned')}
              className="text-xs font-semibold text-[#0F1E33] hover:underline cursor-pointer"
            >
              {t4.admin.overview.viewAllComplaints}
            </button>
          </div>
          {unassignedQueue.length === 0 ? (
            <p className="text-sm text-[#526071] py-3">{t4.admin.overview.emptyQueue}</p>
          ) : (
            <ul className="divide-y divide-[#EEF2F6]">
              {unassignedQueue.map((item) => (
                <li key={item.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-xs font-bold text-[#334155]">{item.tracking_id}</p>
                    <p className="text-sm font-semibold text-[#0F1E33] truncate">{item.title}</p>
                    <p className="text-xs text-[#526071]">
                      {t4.common.wardPrefix} {item.ward_number} · {t.categories[item.category]}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <ComplaintStatusBadge status={item.status} label={t3.statuses[item.status]} compact />
                    <button
                      type="button"
                      onClick={() => onOpenComplaint(item.id)}
                      className="min-h-[36px] px-3 text-xs font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg cursor-pointer"
                    >
                      {t4.admin.overview.reviewBtn}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="bg-white border border-[#DCE2EA] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#0F1E33]">
              {t4.admin.overview.pendingVerificationHeading}
            </h2>
            <button
              type="button"
              onClick={() => onGoToComplaints('pending_verification')}
              className="text-xs font-semibold text-[#0F1E33] hover:underline cursor-pointer"
            >
              {t4.admin.overview.viewAllComplaints}
            </button>
          </div>
          {verificationQueue.length === 0 ? (
            <p className="text-sm text-[#526071] py-3">{t4.admin.overview.emptyQueue}</p>
          ) : (
            <ul className="divide-y divide-[#EEF2F6]">
              {verificationQueue.map((item) => (
                <li key={item.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-xs font-bold text-[#334155]">{item.tracking_id}</p>
                    <p className="text-sm font-semibold text-[#0F1E33] truncate">{item.title}</p>
                    <p className="text-xs text-[#526071]">
                      {t4.common.wardPrefix} {item.ward_number} · {t4.resolutionStatuses.pending_verification}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenComplaint(item.id)}
                    className="min-h-[36px] px-3 text-xs font-semibold text-[#92400E] bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#FDE68A] rounded-lg cursor-pointer shrink-0"
                  >
                    {t4.admin.overview.reviewBtn}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Breakdowns */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <section className="bg-white border border-[#DCE2EA] rounded-xl p-5 space-y-3">
          <h2 className="text-base font-bold text-[#0F1E33]">
            {t4.admin.overview.categoryBreakdownHeading}
          </h2>
          {categoryEntries.length === 0 ? (
            <p className="text-sm text-[#526071]">{t4.admin.overview.noDataYet}</p>
          ) : (
            <div className="space-y-2.5">
              {categoryEntries.map(([cat, count]) => {
                const pct = m.total > 0 ? Math.round((Number(count) / m.total) * 100) : 0;
                const catLabel =
                  cat in t.categories ? t.categories[cat as keyof typeof t.categories] : cat;
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#334155]">{catLabel}</span>
                      <span className="font-bold text-[#0F1E33] tabular-nums">{count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#EEF2F6] overflow-hidden">
                      <div className="h-full bg-[#0F1E33] rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="bg-white border border-[#DCE2EA] rounded-xl p-5 space-y-3">
          <h2 className="text-base font-bold text-[#0F1E33]">
            {t4.admin.overview.wardBreakdownHeading}
          </h2>
          {wardEntries.length === 0 ? (
            <p className="text-sm text-[#526071]">{t4.admin.overview.noDataYet}</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {wardEntries.map(({ ward, count }) => (
                <div key={ward} className="rounded-lg border border-[#DCE2EA] bg-[#F8FAFC] p-3 text-center">
                  <p className="text-[11px] font-semibold text-[#526071]">
                    {t4.common.wardPrefix} {ward}
                  </p>
                  <p className="mt-1 font-display text-xl font-extrabold text-[#0F1E33] tabular-nums">
                    {count}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Recent Audit Activity */}
      <section className="bg-white border border-[#DCE2EA] rounded-xl p-5 space-y-3">
        <h2 className="text-base font-bold text-[#0F1E33]">
          {t4.admin.overview.recentActivityHeading}
        </h2>
        {recentLogs.length === 0 ? (
          <p className="text-sm text-[#526071] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[#64748B]" aria-hidden="true" />
            <span>{t4.admin.overview.emptyActivity}</span>
          </p>
        ) : (
          <ul className="divide-y divide-[#EEF2F6]">
            {recentLogs.map((log) => (
              <li key={log.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <span className="font-mono font-semibold text-[#0F1E33]">{log.action}</span>
                  <span className="text-[#64748B] mx-1.5">·</span>
                  <span className="text-[#526071]">{log.entity_type}</span>
                </div>
                <span className="text-[#64748B] tabular-nums">{formatShortDate(log.created_at, lang)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
