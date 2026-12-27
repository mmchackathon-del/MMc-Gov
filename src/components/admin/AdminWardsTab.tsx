import type { AdminDashboardMetrics, OfficerProfileSummary } from '../../types/phase4';
import type { Phase4Translations } from '../../i18n/phase4Translations';
import { buildWardSummaryRows } from '../../utils/managementLogic';

interface AdminWardsTabProps {
  t4: Phase4Translations;
  metrics: AdminDashboardMetrics | null;
  officers: OfficerProfileSummary[];
  onFilterWard: (wardNumber: number) => void;
}

export function AdminWardsTab({ t4, metrics, officers, onFilterWard }: AdminWardsTabProps) {
  const rows = buildWardSummaryRows(metrics?.by_ward ?? {}, officers);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-[#0F1E33]">{t4.admin.wards.heading}</h2>
        <p className="text-sm text-[#526071]">{t4.admin.wards.subtitle}</p>
        <p className="mt-2 text-xs text-[#526071] bg-[#F8FAFC] border border-[#DCE2EA] rounded-lg px-3 py-2">
          {t4.admin.wards.disclaimer}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {rows.map((row) => (
          <article
            key={row.wardNumber}
            className="bg-white border border-[#DCE2EA] rounded-xl p-4 flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display text-lg font-extrabold text-[#0F1E33] tabular-nums">
                {t4.admin.wards.wardLabel} {row.wardNumber}
              </h3>
              <span className="px-2 py-0.5 text-xs font-bold rounded bg-[#F1F5F9] border border-[#DCE2EA] text-[#0F1E33] tabular-nums">
                {row.complaintCount} {t4.admin.wards.complaintsCol}
              </span>
            </div>

            <div className="text-xs text-[#526071]">
              <p className="font-semibold text-[#334155] mb-1">
                {t4.admin.wards.officersCol} ({row.officerCount})
              </p>
              {row.officers.length === 0 ? (
                <p className="text-[#64748B]">{t4.admin.wards.noOfficersAssigned}</p>
              ) : (
                <ul className="space-y-0.5">
                  {row.officers.map((o) => (
                    <li key={o.id} className="truncate">
                      {o.full_name}
                      {o.account_status !== 'active' ? ` (${o.account_status})` : ''}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button
              type="button"
              onClick={() => onFilterWard(row.wardNumber)}
              className="min-h-[38px] px-3 text-xs font-semibold text-[#0F1E33] border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-lg cursor-pointer self-start"
            >
              {t4.admin.wards.viewComplaintsBtn}
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
