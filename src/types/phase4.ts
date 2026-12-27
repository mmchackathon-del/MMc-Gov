import type { IssueCategory } from './civic';
import type { ComplaintRecord, ComplaintStatus, DatabaseRole } from './phase3';

export type AccountStatus = 'active' | 'pending_approval' | 'inactive';
export type ResolutionStatus = 'none' | 'pending_verification' | 'approved' | 'returned';
export type ResolutionDecision = 'approve' | 'return';

export type AdminTab =
  | 'overview'
  | 'complaints'
  | 'officers'
  | 'departments'
  | 'wards'
  | 'activity'
  | 'settings';

export type OfficerTab =
  | 'overview'
  | 'assigned'
  | 'in_progress'
  | 'completed'
  | 'profile';

export interface DepartmentRecord {
  id: string;
  slug?: string;
  name_en: string;
  name_ne: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface OfficerAssignmentRecord {
  id: string;
  officer_id: string;
  ward_number: number | null;
  department: string | null;
  department_id: string | null;
  assigned_by?: string | null;
  created_at: string;
}

export interface OfficerProfileSummary {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: DatabaseRole;
  account_status: AccountStatus;
  assigned_ward: number | null;
  department: string | null;
  created_at: string;
  updated_at: string;
  assignments: OfficerAssignmentRecord[];
  activeCount: number;
  resolvedCount: number;
}

export interface ComplaintAssignmentHistoryRecord {
  id: string;
  complaint_id: string;
  previous_officer_id: string | null;
  new_officer_id: string;
  department_id: string | null;
  department_name: string | null;
  ward_number: number;
  note: string | null;
  assigned_by: string | null;
  created_at: string;
}

export interface AuditLogRecord {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface AdminComplaintFilters {
  search: string;
  status: ComplaintStatus | 'all' | 'pending_verification';
  ward: number | 'all';
  category: IssueCategory | 'all';
  officerId: string | 'all' | 'unassigned';
  dateFrom: string;
  dateTo: string;
}

export interface OfficerComplaintFilters {
  search: string;
  status: ComplaintStatus | 'all' | 'pending_verification';
  ward: number | 'all';
  category: IssueCategory | 'all';
}

export interface AdminDashboardMetrics {
  total: number;
  submitted: number;
  under_review: number;
  assigned: number;
  in_progress: number;
  resolved: number;
  rejected: number;
  awaiting_assignment: number;
  pending_verification: number;
  by_category: Record<string, number>;
  by_ward: Record<string, number>;
}

export interface OfficerDashboardMetrics {
  total: number;
  assigned: number;
  under_review: number;
  in_progress: number;
  pending_verification: number;
  resolved: number;
}

export interface WardSummaryRow {
  wardNumber: number;
  complaintCount: number;
  officerCount: number;
  officers: Array<{ id: string; full_name: string; account_status: AccountStatus }>;
}

export type ManagementErrorCode =
  | 'unconfigured'
  | 'unauthorized'
  | 'validation'
  | 'not_found'
  | 'inactive_officer'
  | 'out_of_scope'
  | 'reason_required'
  | 'conflict'
  | 'network'
  | 'upload_failed'
  | 'generic';

export interface ManagementResult<T> {
  ok: boolean;
  data?: T;
  errorCode?: ManagementErrorCode;
  message?: string;
}

export interface AdminComplaintDetailPayload {
  complaint: ComplaintRecord;
  updates: import('./phase3').ComplaintUpdateRecord[];
  attachments: import('./phase3').ComplaintAttachment[];
  assignmentHistory: ComplaintAssignmentHistoryRecord[];
}
