import { ChevronLeft, ChevronRight, Loader2, Shield } from 'lucide-react';
import type { Language } from '../../types/civic';
import type { AuditLogRecord } from '../../types/phase4';
import type { Phase4Translations } from '../../i18n/phase4Translations';
import { formatShortDate } from '../../utils/managementLogic';

interface AdminActivityLogTabProps {
  lang: Language;
  t4: Phase4Translations;
  logs: AuditLogRecord[];
  totalCount: number;
  page: number;
  pageSize: number;
  loading: boolean;
  entityFilter: string;
  onEntityFilterChange: (entity: string) => void;
  onPageChange: (page: number) => void;
}

const ENTITY_OPTIONS = ['all', 'complaint', 'profile', 'department', 'officer_assignment'];

export function AdminActivityLogTab({
  lang,
  t4,
  logs,
  totalCount,
  page,
  pageSize,
  loading,
  entityFilter,
  onEntityFilterChange,
  onPageChange,
}: AdminActivityLogTabProps) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#0F1E33]">{t4.admin.activity.heading}</h2>
          <p className="text-sm text-[#526071]">{t4.admin.activity.subtitle}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#334155] bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg px-3 py-2">
          <Shield className="w-3.5 h-3.5 text-[#0F1E33]" aria-hidden="true" />
          <span>{t4.admin.activity.immutableNote}</span>
        </span>
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="audit-entity-filter" className="text-xs font-semibold text-[#334155]">
          {t4.admin.activity.entityFilter}
        </label>
        <select
          id="audit-entity-filter"
          value={entityFilter}
          onChange={(e) => onEntityFilterChange(e.target.value)}
          className="min-h-[40px] px-3 text-xs rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
        >
          {ENTITY_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt === 'all' ? t4.admin.activity.allOption : opt}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-[#DCE2EA] rounded-xl overflow-hidden">
        {loading ? (
          <div className="py-12 text-center" role="status">
            <Loader2 className="w-6 h-6 animate-spin text-[#0F1E33] mx-auto" aria-hidden="true" />
            <p className="mt-2 text-sm text-[#526071]">{t4.common.loading}</p>
          </div>
        ) : logs.length === 0 ? (
          <p className="py-10 px-4 text-center text-sm text-[#526071]">
            {t4.admin.activity.emptyList}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#DCE2EA] text-[11px] font-bold uppercase tracking-wider text-[#526071]">
                  <th className="px-4 py-3">{t4.admin.activity.timestampCol}</th>
                  <th className="px-4 py-3">{t4.admin.activity.actionCol}</th>
                  <th className="px-4 py-3">{t4.admin.activity.entityCol}</th>
                  <th className="px-4 py-3">{t4.admin.activity.detailsCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6] text-xs">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3 whitespace-nowrap text-[#526071] tabular-nums">
                      {formatShortDate(log.created_at, lang)}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-[#0F1E33] whitespace-nowrap">
                      {log.action}
                    </td>
                    <td className="px-4 py-3 text-[#334155] whitespace-nowrap">
                      {log.entity_type}
                    </td>
                    <td className="px-4 py-3 text-[#526071] font-mono text-[11px] break-all max-w-[320px]">
                      {Object.keys(log.metadata ?? {}).length > 0
                        ? JSON.stringify(log.metadata)
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-[#DCE2EA] px-4 py-3 flex items-center justify-between text-xs text-[#526071]">
          <span className="tabular-nums">{totalCount}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 0 || loading}
              onClick={() => onPageChange(page - 1)}
              className="min-h-[36px] px-3 rounded-lg border border-[#CBD5E1] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t4.admin.complaints.prevPage}</span>
            </button>
            <span className="tabular-nums font-semibold text-[#0F1E33]">
              {page + 1} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page + 1 >= totalPages || loading}
              onClick={() => onPageChange(page + 1)}
              className="min-h-[36px] px-3 rounded-lg border border-[#CBD5E1] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
            >
              <span>{t4.admin.complaints.nextPage}</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
