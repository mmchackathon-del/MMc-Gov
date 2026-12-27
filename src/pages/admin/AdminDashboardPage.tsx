import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Building2,
  ClipboardList,
  LayoutDashboard,
  MapPin,
  RefreshCw,
  Settings,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  fetchAdminDashboardMetrics,
  listAdminComplaints,
  listAuditLogs,
  listDepartments,
  listOfficersWithWorkload,
} from '../../services/managementService';
import type { Language } from '../../types/civic';
import type { ComplaintRecord } from '../../types/phase3';
import type {
  AdminComplaintFilters,
  AdminDashboardMetrics,
  AdminTab,
  AuditLogRecord,
  DepartmentRecord,
  OfficerProfileSummary,
} from '../../types/phase4';
import type { Translations } from '../../i18n/translations';
import type { Phase3Translations } from '../../i18n/phase3Translations';
import type { Phase4Translations } from '../../i18n/phase4Translations';
import { WorkspaceShell, type WorkspaceNavItem } from '../../components/management/WorkspaceShell';
import { AdminOverviewTab } from '../../components/admin/AdminOverviewTab';
import { AdminComplaintsTab } from '../../components/admin/AdminComplaintsTab';
import { AdminOfficersTab } from '../../components/admin/AdminOfficersTab';
import { AdminDepartmentsTab } from '../../components/admin/AdminDepartmentsTab';
import { AdminWardsTab } from '../../components/admin/AdminWardsTab';
import { AdminActivityLogTab } from '../../components/admin/AdminActivityLogTab';
import { AdminSettingsTab } from '../../components/admin/AdminSettingsTab';
import { AdminComplaintDrawer } from '../../components/admin/AdminComplaintDrawer';

interface AdminDashboardPageProps {
  lang: Language;
  t: Translations;
  t3: Phase3Translations;
  t4: Phase4Translations;
}

const DEFAULT_FILTERS: AdminComplaintFilters = {
  search: '',
  status: 'all',
  ward: 'all',
  category: 'all',
  officerId: 'all',
  dateFrom: '',
  dateTo: '',
};

const COMPLAINTS_PAGE_SIZE = 20;
const AUDIT_PAGE_SIZE = 25;

export function AdminDashboardPage({ lang, t, t3, t4 }: AdminDashboardPageProps) {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Core data
  const [metrics, setMetrics] = useState<AdminDashboardMetrics | null>(null);
  const [unassignedQueue, setUnassignedQueue] = useState<ComplaintRecord[]>([]);
  const [verificationQueue, setVerificationQueue] = useState<ComplaintRecord[]>([]);
  const [recentLogs, setRecentLogs] = useState<AuditLogRecord[]>([]);
  const [officers, setOfficers] = useState<OfficerProfileSummary[]>([]);
  const [departments, setDepartments] = useState<DepartmentRecord[]>([]);

  // Complaints list
  const [filters, setFilters] = useState<AdminComplaintFilters>(DEFAULT_FILTERS);
  const [complaintItems, setComplaintItems] = useState<ComplaintRecord[]>([]);
  const [complaintTotal, setComplaintTotal] = useState(0);
  const [complaintPage, setComplaintPage] = useState(0);
  const [complaintsLoading, setComplaintsLoading] = useState(false);

  // Activity log list
  const [auditEntity, setAuditEntity] = useState('all');
  const [auditItems, setAuditItems] = useState<AuditLogRecord[]>([]);
  const [auditTotal, setAuditTotal] = useState(0);
  const [auditPage, setAuditPage] = useState(0);
  const [auditLoading, setAuditLoading] = useState(false);

  // Drawer
  const [activeComplaintId, setActiveComplaintId] = useState<string | null>(null);

  const loadCoreData = useCallback(async () => {
    setRefreshing(true);
    setGlobalError(null);
    const [mRes, oRes, dRes, uRes, vRes, lRes] = await Promise.all([
      fetchAdminDashboardMetrics(),
      listOfficersWithWorkload(),
      listDepartments(),
      listAdminComplaints({
        filters: { ...DEFAULT_FILTERS, officerId: 'unassigned' },
        limit: 6,
        offset: 0,
      }),
      listAdminComplaints({
        filters: { ...DEFAULT_FILTERS, status: 'pending_verification' },
        limit: 6,
        offset: 0,
      }),
      listAuditLogs({ limit: 8, offset: 0 }),
    ]);

    if (!mRes.ok) {
      setGlobalError(t4.errors[mRes.errorCode ?? 'generic']);
    } else if (mRes.data) {
      setMetrics(mRes.data);
    }

    if (oRes.ok && oRes.data) setOfficers(oRes.data);
    if (dRes.ok && dRes.data) setDepartments(dRes.data);
    if (uRes.ok && uRes.data) setUnassignedQueue(uRes.data.items);
    if (vRes.ok && vRes.data) setVerificationQueue(vRes.data.items);
    if (lRes.ok && lRes.data) setRecentLogs(lRes.data.items);
    setRefreshing(false);
  }, [t4.errors]);

  const loadComplaints = useCallback(async () => {
    setComplaintsLoading(true);
    const res = await listAdminComplaints({
      filters,
      limit: COMPLAINTS_PAGE_SIZE,
      offset: complaintPage * COMPLAINTS_PAGE_SIZE,
    });
    if (res.ok && res.data) {
      setComplaintItems(res.data.items);
      setComplaintTotal(res.data.totalCount);
    } else {
      setGlobalError(t4.errors[res.errorCode ?? 'generic']);
    }
    setComplaintsLoading(false);
  }, [filters, complaintPage, t4.errors]);

  const loadAudit = useCallback(async () => {
    setAuditLoading(true);
    const res = await listAuditLogs({
      entityType: auditEntity,
      limit: AUDIT_PAGE_SIZE,
      offset: auditPage * AUDIT_PAGE_SIZE,
    });
    if (res.ok && res.data) {
      setAuditItems(res.data.items);
      setAuditTotal(res.data.totalCount);
    }
    setAuditLoading(false);
  }, [auditEntity, auditPage]);

  useEffect(() => {
    void loadCoreData();
  }, [loadCoreData]);

  useEffect(() => {
    if (activeTab === 'complaints') {
      void loadComplaints();
    }
  }, [activeTab, loadComplaints]);

  useEffect(() => {
    if (activeTab === 'activity') {
      void loadAudit();
    }
  }, [activeTab, loadAudit]);

  const handleRefreshAll = () => {
    void loadCoreData();
    if (activeTab === 'complaints') void loadComplaints();
    if (activeTab === 'activity') void loadAudit();
  };

  const navItems: WorkspaceNavItem<AdminTab>[] = [
    { id: 'overview', label: t4.admin.nav.overview, Icon: LayoutDashboard },
    {
      id: 'complaints',
      label: t4.admin.nav.complaints,
      Icon: ClipboardList,
      badge: metrics?.pending_verification ?? 0,
    },
    { id: 'officers', label: t4.admin.nav.officers, Icon: Users },
    { id: 'departments', label: t4.admin.nav.departments, Icon: Building2 },
    { id: 'wards', label: t4.admin.nav.wards, Icon: MapPin },
    { id: 'activity', label: t4.admin.nav.activity, Icon: Activity },
    { id: 'settings', label: t4.admin.nav.settings, Icon: Settings },
  ];

  return (
    <>
      <WorkspaceShell
        title={t4.admin.portalTitle}
        subtitle={t4.admin.portalSubtitle}
        items={navItems}
        activeId={activeTab}
        onSelect={setActiveTab}
        headerActions={
          <button
            type="button"
            onClick={handleRefreshAll}
            disabled={refreshing}
            className="min-h-[40px] px-3.5 text-xs font-semibold text-[#0F1E33] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{t4.common.refresh}</span>
          </button>
        }
      >
        {globalError && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3.5 text-xs font-medium text-[#991B1B] flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{globalError}</span>
          </div>
        )}

        {activeTab === 'overview' && (
          <AdminOverviewTab
            lang={lang}
            t={t}
            t3={t3}
            t4={t4}
            metrics={metrics}
            unassignedQueue={unassignedQueue}
            verificationQueue={verificationQueue}
            recentLogs={recentLogs}
            onOpenComplaint={setActiveComplaintId}
            onGoToComplaints={(preset) => {
              setComplaintPage(0);
              if (preset === 'unassigned') {
                setFilters({ ...DEFAULT_FILTERS, officerId: 'unassigned' });
              } else if (preset === 'pending_verification') {
                setFilters({ ...DEFAULT_FILTERS, status: 'pending_verification' });
              } else {
                setFilters(DEFAULT_FILTERS);
              }
              setActiveTab('complaints');
            }}
          />
        )}

        {activeTab === 'complaints' && (
          <AdminComplaintsTab
            lang={lang}
            t={t}
            t3={t3}
            t4={t4}
            items={complaintItems}
            totalCount={complaintTotal}
            page={complaintPage}
            pageSize={COMPLAINTS_PAGE_SIZE}
            loading={complaintsLoading}
            filters={filters}
            officers={officers}
            onFiltersChange={(next) => {
              setComplaintPage(0);
              setFilters(next);
            }}
            onResetFilters={() => {
              setComplaintPage(0);
              setFilters(DEFAULT_FILTERS);
            }}
            onPageChange={setComplaintPage}
            onOpenComplaint={setActiveComplaintId}
          />
        )}

        {activeTab === 'officers' && profile && (
          <AdminOfficersTab
            adminUserId={profile.id}
            lang={lang}
            t4={t4}
            officers={officers}
            departments={departments}
            onChanged={handleRefreshAll}
          />
        )}

        {activeTab === 'departments' && (
          <AdminDepartmentsTab
            lang={lang}
            t4={t4}
            departments={departments}
            onChanged={handleRefreshAll}
          />
        )}

        {activeTab === 'wards' && (
          <AdminWardsTab
            t4={t4}
            metrics={metrics}
            officers={officers}
            onFilterWard={(wardNumber) => {
              setComplaintPage(0);
              setFilters({ ...DEFAULT_FILTERS, ward: wardNumber });
              setActiveTab('complaints');
            }}
          />
        )}

        {activeTab === 'activity' && (
          <AdminActivityLogTab
            lang={lang}
            t4={t4}
            logs={auditItems}
            totalCount={auditTotal}
            page={auditPage}
            pageSize={AUDIT_PAGE_SIZE}
            loading={auditLoading}
            entityFilter={auditEntity}
            onEntityFilterChange={(entity) => {
              setAuditPage(0);
              setAuditEntity(entity);
            }}
            onPageChange={setAuditPage}
          />
        )}

        {activeTab === 'settings' && <AdminSettingsTab t4={t4} />}
      </WorkspaceShell>

      <AdminComplaintDrawer
        complaintId={activeComplaintId}
        lang={lang}
        t={t}
        t3={t3}
        t4={t4}
        officers={officers}
        departments={departments}
        onClose={() => setActiveComplaintId(null)}
        onChanged={handleRefreshAll}
      />
    </>
  );
}
