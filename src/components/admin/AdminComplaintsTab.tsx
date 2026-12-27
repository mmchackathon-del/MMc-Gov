import { Search, RotateCcw, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import type { IssueCategory, Language } from '../../types/civic';
import type { ComplaintRecord, ComplaintStatus } from '../../types/phase3';
import type { AdminComplaintFilters, OfficerProfileSummary } from '../../types/phase4';
import type { Translations } from '../../i18n/translations';
import type { Phase3Translations } from '../../i18n/phase3Translations';
import type { Phase4Translations } from '../../i18n/phase4Translations';
import { formatShortDay } from '../../utils/managementLogic';
import { ComplaintStatusBadge } from '../auth/ComplaintStatusBadge';
import { ResolutionBadge } from '../management/ResolutionBadge';

interface AdminComplaintsTabProps {
  lang: Language;
  t: Translations;
  t3: Phase3Translations;
  t4: Phase4Translations;
  items: ComplaintRecord[];
  totalCount: number;
  page: number;
  pageSize: number;
  loading: boolean;
  filters: AdminComplaintFilters;
  officers: OfficerProfileSummary[];
  onFiltersChange: (next: AdminComplaintFilters) => void;
  onResetFilters: () => void;
  onPageChange: (page: number) => void;
  onOpenComplaint: (complaintId: string) => void;
}

const CATEGORIES: IssueCategory[] = [
  'roads',
  'waste',
  'water',
  'traffic',
  'streetlights',
  'drainage',
  'infrastructure',
];

const STATUSES: ComplaintStatus[] = [
  'submitted',
  'under_review',
  'assigned',
  'in_progress',
  'resolved',
  'rejected',
];

export function AdminComplaintsTab({
  lang,
  t,
  t3,
  t4,
  items,
  totalCount,
  page,
  pageSize,
  loading,
  filters,
  officers,
  onFiltersChange,
  onResetFilters,
  onPageChange,
  onOpenComplaint,
}: AdminComplaintsTabProps) {
  const officerById = new Map(officers.map((o) => [o.id, o]));
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const startIdx = totalCount === 0 ? 0 : page * pageSize + 1;
  const endIdx = Math.min(totalCount, (page + 1) * pageSize);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#DCE2EA] rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#0F1E33]">{t4.admin.complaints.heading}</h2>
            <p className="text-xs text-[#526071]">{t4.admin.complaints.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onResetFilters}
            className="min-h-[38px] px-3 text-xs font-semibold text-[#334155] border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t4.admin.complaints.clearFilters}</span>
          </button>
        </div>

        {/* Search + Filter Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="sm:col-span-2 relative">
            <Search
              className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={filters.search}
              onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
              placeholder={t4.admin.complaints.searchPlaceholder}
              aria-label={t4.admin.complaints.searchPlaceholder}
              className="w-full min-h-[42px] pl-9 pr-3 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A] outline-none focus:border-[#0F1E33]"
            />
          </div>

          <select
            aria-label={t4.admin.complaints.statusFilter}
            value={filters.status}
            onChange={(e) =>
              onFiltersChange({
                ...filters,
                status: e.target.value as AdminComplaintFilters['status'],
              })
            }
            className="w-full min-h-[42px] px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
          >
            <option value="all">{t4.admin.complaints.statusFilter}: {t4.admin.complaints.allOption}</option>
            <option value="pending_verification">{t4.admin.complaints.pendingVerificationOption}</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {t3.statuses[s]}
              </option>
            ))}
          </select>

          <select
            aria-label={t4.admin.complaints.wardFilter}
            value={filters.ward === 'all' ? 'all' : String(filters.ward)}
            onChange={(e) =>
              onFiltersChange({
                ...filters,
                ward: e.target.value === 'all' ? 'all' : Number(e.target.value),
              })
            }
            className="w-full min-h-[42px] px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
          >
            <option value="all">{t4.admin.complaints.wardFilter}: {t4.admin.complaints.allOption}</option>
            {Array.from({ length: 19 }, (_, idx) => idx + 1).map((w) => (
              <option key={w} value={String(w)}>
                {t4.common.wardPrefix} {w}
              </option>
            ))}
          </select>

          <select
            aria-label={t4.admin.complaints.categoryFilter}
            value={filters.category}
            onChange={(e) =>
              onFiltersChange({
                ...filters,
                category: e.target.value as AdminComplaintFilters['category'],
              })
            }
            className="w-full min-h-[42px] px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
          >
            <option value="all">{t4.admin.complaints.categoryFilter}: {t4.admin.complaints.allOption}</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {t.categories[c]}
              </option>
            ))}
          </select>

          <select
            aria-label={t4.admin.complaints.officerFilter}
            value={filters.officerId}
            onChange={(e) => onFiltersChange({ ...filters, officerId: e.target.value })}
            className="w-full min-h-[42px] px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
          >
            <option value="all">{t4.admin.complaints.officerFilter}: {t4.admin.complaints.allOption}</option>
            <option value="unassigned">{t4.admin.complaints.unassignedOption}</option>
            {officers.map((o) => (
              <option key={o.id} value={o.id}>
                {o.full_name}
              </option>
            ))}
          </select>

          <input
            type="date"
            aria-label={t4.admin.complaints.dateFrom}
            value={filters.dateFrom}
            onChange={(e) => onFiltersChange({ ...filters, dateFrom: e.target.value })}
            className="w-full min-h-[42px] px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
          />

          <input
            type="date"
            aria-label={t4.admin.complaints.dateTo}
            value={filters.dateTo}
            onChange={(e) => onFiltersChange({ ...filters, dateTo: e.target.value })}
            className="w-full min-h-[42px] px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
          />
        </div>
      </div>

      {/* Results Table / Cards */}
      <div className="bg-white border border-[#DCE2EA] rounded-xl overflow-hidden">
        {loading ? (
          <div className="py-12 text-center" role="status">
            <Loader2 className="w-6 h-6 animate-spin text-[#0F1E33] mx-auto" aria-hidden="true" />
            <p className="mt-2 text-sm text-[#526071]">{t4.common.loading}</p>
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 px-4 text-center space-y-1">
            <p className="text-base font-bold text-[#0F1E33]">{t4.admin.complaints.emptyTitle}</p>
            <p className="text-sm text-[#526071]">{t4.admin.complaints.emptyBody}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#DCE2EA] text-[11px] font-bold uppercase tracking-wider text-[#526071]">
                  <th className="px-4 py-3">{t4.admin.complaints.columns.trackingId}</th>
                  <th className="px-4 py-3">{t4.admin.complaints.columns.title}</th>
                  <th className="px-4 py-3">{t4.admin.complaints.columns.category}</th>
                  <th className="px-4 py-3">{t4.admin.complaints.columns.ward}</th>
                  <th className="px-4 py-3">{t4.admin.complaints.columns.status}</th>
                  <th className="px-4 py-3">{t4.admin.complaints.columns.officer}</th>
                  <th className="px-4 py-3">{t4.admin.complaints.columns.updated}</th>
                  <th className="px-4 py-3 text-right">{t4.admin.complaints.columns.action}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6] text-xs">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3 font-mono font-bold text-[#334155] whitespace-nowrap">
                      {item.tracking_id}
                    </td>
                    <td className="px-4 py-3 max-w-[240px]">
                      <p className="font-semibold text-[#0F1E33] truncate">{item.title}</p>
                      <p className="text-[11px] text-[#64748B] truncate">{item.location_description}</p>
                    </td>
                    <td className="px-4 py-3 text-[#334155] whitespace-nowrap">
                      {t.categories[item.category]}
                    </td>
                    <td className="px-4 py-3 text-[#334155] whitespace-nowrap tabular-nums">
                      {t4.common.wardPrefix} {item.ward_number}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex flex-col items-start gap-1">
                        <ComplaintStatusBadge
                          status={item.status}
                          label={t3.statuses[item.status]}
                          compact
                        />
                        {item.resolution_status &&
                          item.resolution_status !== 'none' &&
                          item.resolution_status !== 'approved' && (
                            <ResolutionBadge
                              status={item.resolution_status}
                              label={t4.resolutionStatuses[item.resolution_status]}
                            />
                          )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#334155] whitespace-nowrap">
                      {item.assigned_officer_id
                        ? officerById.get(item.assigned_officer_id)?.full_name ?? '—'
                        : t4.admin.drawer.unassignedLabel}
                    </td>
                    <td className="px-4 py-3 text-[#526071] whitespace-nowrap tabular-nums">
                      {formatShortDay(item.updated_at, lang)}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onOpenComplaint(item.id)}
                        className="min-h-[36px] px-3 text-xs font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg cursor-pointer"
                      >
                        {t4.admin.complaints.manageBtn}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="border-t border-[#DCE2EA] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#526071]">
          <span className="tabular-nums">
            {t4.admin.complaints.showingRange} {startIdx}–{endIdx} / {totalCount}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 0 || loading}
              onClick={() => onPageChange(page - 1)}
              className="min-h-[36px] px-3 rounded-lg border border-[#CBD5E1] text-[#334155] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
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
              className="min-h-[36px] px-3 rounded-lg border border-[#CBD5E1] text-[#334155] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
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
