import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Plus, Trash2, UserCheck } from 'lucide-react';
import {
  addOfficerAssignment,
  adminPromoteUserToOfficer,
  adminUpdateOfficerAccount,
  removeOfficerAssignment,
} from '../../services/managementService';
import type { Language } from '../../types/civic';
import type { AccountStatus, DepartmentRecord, OfficerProfileSummary } from '../../types/phase4';
import type { Phase4Translations } from '../../i18n/phase4Translations';

interface AdminOfficersTabProps {
  adminUserId: string;
  lang: Language;
  t4: Phase4Translations;
  officers: OfficerProfileSummary[];
  departments: DepartmentRecord[];
  onChanged: () => void;
}

export function AdminOfficersTab({
  adminUserId,
  lang,
  t4,
  officers,
  departments,
  onChanged,
}: AdminOfficersTabProps) {
  const [email, setEmail] = useState('');
  const [ward, setWard] = useState('');
  const [department, setDepartment] = useState('');
  const [promoting, setPromoting] = useState(false);

  const [scopeWard, setScopeWard] = useState<Record<string, string>>({});
  const [scopeDeptId, setScopeDeptId] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const activeDepts = departments.filter((d) => d.is_active);

  const handlePromote = async (e: FormEvent) => {
    e.preventDefault();
    if (promoting) return;
    setFeedback(null);
    if (!email.trim() || !email.includes('@')) {
      setFeedback({ type: 'err', text: t4.errors.validation });
      return;
    }

    setPromoting(true);
    try {
      const res = await adminPromoteUserToOfficer({
        email,
        assignedWard: ward ? Number(ward) : null,
        department: department || null,
      });
      if (!res.ok) {
        setFeedback({ type: 'err', text: t4.errors[res.errorCode ?? 'generic'] });
        return;
      }
      setEmail('');
      setWard('');
      setDepartment('');
      setFeedback({ type: 'ok', text: t4.admin.officers.promoteSuccess });
      onChanged();
    } finally {
      setPromoting(false);
    }
  };

  const handleStatusChange = async (officer: OfficerProfileSummary, nextStatus: AccountStatus) => {
    setBusyId(officer.id);
    setFeedback(null);
    try {
      const res = await adminUpdateOfficerAccount({
        officerId: officer.id,
        accountStatus: nextStatus,
        assignedWard: officer.assigned_ward,
        department: officer.department,
      });
      if (!res.ok) {
        setFeedback({ type: 'err', text: t4.errors[res.errorCode ?? 'generic'] });
        return;
      }
      setFeedback({ type: 'ok', text: t4.admin.officers.scopeUpdated });
      onChanged();
    } finally {
      setBusyId(null);
    }
  };

  const handleAddScope = async (officer: OfficerProfileSummary) => {
    const wVal = scopeWard[officer.id] ?? '';
    const dId = scopeDeptId[officer.id] ?? '';
    if (!wVal && !dId) {
      setFeedback({ type: 'err', text: t4.errors.validation });
      return;
    }
    const deptObj = departments.find((d) => d.id === dId);
    setBusyId(officer.id);
    setFeedback(null);
    try {
      const res = await addOfficerAssignment({
        officerId: officer.id,
        wardNumber: wVal ? Number(wVal) : null,
        departmentId: deptObj?.id ?? null,
        departmentName: deptObj?.name_en ?? null,
        assignedBy: adminUserId,
      });
      if (!res.ok) {
        setFeedback({ type: 'err', text: t4.errors[res.errorCode ?? 'generic'] });
        return;
      }
      setScopeWard((p) => ({ ...p, [officer.id]: '' }));
      setScopeDeptId((p) => ({ ...p, [officer.id]: '' }));
      setFeedback({ type: 'ok', text: t4.admin.officers.scopeUpdated });
      onChanged();
    } finally {
      setBusyId(null);
    }
  };

  const handleRemoveScope = async (assignmentId: string, officerId: string) => {
    setBusyId(officerId);
    setFeedback(null);
    try {
      const res = await removeOfficerAssignment(assignmentId);
      if (!res.ok) {
        setFeedback({ type: 'err', text: t4.errors[res.errorCode ?? 'generic'] });
        return;
      }
      onChanged();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-[#0F1E33]">{t4.admin.officers.heading}</h2>
        <p className="text-sm text-[#526071]">{t4.admin.officers.subtitle}</p>
      </div>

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

      {/* Promote existing registered user */}
      <form
        onSubmit={handlePromote}
        className="bg-white border border-[#DCE2EA] rounded-xl p-5 space-y-4"
      >
        <div className="flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-[#0F1E33]" aria-hidden="true" />
          <h3 className="text-base font-bold text-[#0F1E33]">{t4.admin.officers.promoteHeading}</h3>
        </div>
        <p className="text-xs text-[#526071] leading-relaxed">{t4.admin.officers.promoteNote}</p>
        <p className="text-xs text-[#78350F] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-3 py-2">
          {t4.admin.officers.inviteGuideNote}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="promote-email" className="block text-xs font-semibold text-[#334155] mb-1">
              {t4.admin.officers.emailLabel}
            </label>
            <input
              id="promote-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t4.admin.officers.emailPlaceholder}
              className="w-full min-h-[42px] px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
            />
          </div>
          <div>
            <label htmlFor="promote-ward" className="block text-xs font-semibold text-[#334155] mb-1">
              {t4.admin.officers.wardLabel}
            </label>
            <select
              id="promote-ward"
              value={ward}
              onChange={(e) => setWard(e.target.value)}
              className="w-full min-h-[42px] px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
            >
              <option value="">{t4.admin.officers.noWard}</option>
              {Array.from({ length: 19 }, (_, idx) => idx + 1).map((w) => (
                <option key={w} value={String(w)}>
                  {t4.admin.officers.scopeWardPrefix} {w}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="promote-dept" className="block text-xs font-semibold text-[#334155] mb-1">
              {t4.admin.officers.departmentLabel}
            </label>
            <select
              id="promote-dept"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full min-h-[42px] px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
            >
              <option value="">{t4.admin.officers.noDept}</option>
              {activeDepts.map((d) => (
                <option key={d.id} value={d.name_en}>
                  {lang === 'ne' ? d.name_ne : d.name_en}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button
          type="submit"
          disabled={promoting}
          className="min-h-[42px] px-4 text-xs font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] disabled:opacity-60 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
        >
          {promoting && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
          <span>{t4.admin.officers.promoteBtn}</span>
        </button>
      </form>

      {/* Officers list */}
      {officers.length === 0 ? (
        <div className="bg-white border border-[#DCE2EA] rounded-xl p-8 text-center text-sm text-[#526071]">
          {t4.admin.officers.emptyList}
        </div>
      ) : (
        <div className="space-y-4">
          {officers.map((officer) => {
            const statusLabel =
              officer.account_status === 'active'
                ? t4.admin.officers.statusActive
                : officer.account_status === 'pending_approval'
                  ? t4.admin.officers.statusPending
                  : t4.admin.officers.statusInactive;
            const statusCls =
              officer.account_status === 'active'
                ? 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]'
                : officer.account_status === 'pending_approval'
                  ? 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]'
                  : 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]';

            return (
              <article
                key={officer.id}
                className="bg-white border border-[#DCE2EA] rounded-xl p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-[#0F1E33]">{officer.full_name}</h3>
                      <span className={`px-2 py-0.5 text-[11px] font-semibold rounded border ${statusCls}`}>
                        {statusLabel}
                      </span>
                    </div>
                    <p className="text-xs text-[#526071] mt-0.5 break-all">{officer.email}</p>
                    <p className="text-xs text-[#334155] mt-1">
                      {officer.assigned_ward ? `${t4.admin.officers.scopeWardPrefix} ${officer.assigned_ward}` : t4.admin.officers.noWard}
                      {' · '}
                      {officer.department ?? t4.admin.officers.noDept}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <div className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#DCE2EA] tabular-nums">
                      <span className="text-[#526071]">{t4.admin.officers.activeWorkload}: </span>
                      <span className="font-bold text-[#0F1E33]">{officer.activeCount}</span>
                    </div>
                    <div className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#DCE2EA] tabular-nums">
                      <span className="text-[#526071]">{t4.admin.officers.resolvedWorkload}: </span>
                      <span className="font-bold text-[#047857]">{officer.resolvedCount}</span>
                    </div>
                    {officer.account_status === 'pending_approval' && (
                      <button
                        type="button"
                        disabled={busyId === officer.id}
                        onClick={() => void handleStatusChange(officer, 'active')}
                        className="min-h-[38px] px-3 font-semibold text-white bg-[#047857] hover:bg-[#065F46] rounded-lg cursor-pointer"
                      >
                        {t4.admin.officers.approveBtn}
                      </button>
                    )}
                    {officer.account_status === 'active' && (
                      <button
                        type="button"
                        disabled={busyId === officer.id}
                        onClick={() => void handleStatusChange(officer, 'inactive')}
                        className="min-h-[38px] px-3 font-semibold text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] rounded-lg cursor-pointer"
                      >
                        {t4.admin.officers.deactivateBtn}
                      </button>
                    )}
                    {officer.account_status === 'inactive' && (
                      <button
                        type="button"
                        disabled={busyId === officer.id}
                        onClick={() => void handleStatusChange(officer, 'active')}
                        className="min-h-[38px] px-3 font-semibold text-[#0F1E33] bg-[#F1F5F9] hover:bg-[#E2E8F0] border border-[#CBD5E1] rounded-lg cursor-pointer"
                      >
                        {t4.admin.officers.activateBtn}
                      </button>
                    )}
                  </div>
                </div>

                {/* Multi-scope assignments */}
                <div className="pt-3 border-t border-[#EEF2F6] space-y-2.5">
                  <h4 className="text-xs font-bold text-[#334155]">
                    {t4.admin.officers.manageScopesHeading}
                  </h4>
                  {officer.assignments.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {officer.assignments.map((a) => (
                        <span
                          key={a.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg border border-[#DCE2EA] bg-[#F8FAFC] text-[#0F1E33]"
                        >
                          <span>
                            {a.ward_number ? `${t4.admin.officers.scopeWardPrefix} ${a.ward_number}` : ''}
                            {a.ward_number && a.department ? ' · ' : ''}
                            {a.department ?? ''}
                          </span>
                          <button
                            type="button"
                            onClick={() => void handleRemoveScope(a.id, officer.id)}
                            aria-label={t4.admin.officers.removeScopeBtn}
                            className="text-[#B91C1C] hover:text-[#7F1D1D] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={t4.admin.officers.wardLabel}
                      value={scopeWard[officer.id] ?? ''}
                      onChange={(e) =>
                        setScopeWard((p) => ({ ...p, [officer.id]: e.target.value }))
                      }
                      className="min-h-[38px] px-2.5 text-xs rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
                    >
                      <option value="">{t4.admin.officers.allWardsOption}</option>
                      {Array.from({ length: 19 }, (_, idx) => idx + 1).map((w) => (
                        <option key={w} value={String(w)}>
                          {t4.admin.officers.scopeWardPrefix} {w}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label={t4.admin.officers.departmentLabel}
                      value={scopeDeptId[officer.id] ?? ''}
                      onChange={(e) =>
                        setScopeDeptId((p) => ({ ...p, [officer.id]: e.target.value }))
                      }
                      className="min-h-[38px] px-2.5 text-xs rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
                    >
                      <option value="">{t4.admin.officers.noDept}</option>
                      {activeDepts.map((d) => (
                        <option key={d.id} value={d.id}>
                          {lang === 'ne' ? d.name_ne : d.name_en}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={busyId === officer.id}
                      onClick={() => void handleAddScope(officer)}
                      className="min-h-[38px] px-3 text-xs font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t4.admin.officers.addScopeBtn}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
