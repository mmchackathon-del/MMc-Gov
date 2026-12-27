import { getSupabaseClient } from '../lib/supabase';
import type {
  ComplaintAttachment,
  ComplaintRecord,
  ComplaintStatus,
  ComplaintUpdateRecord,
} from '../types/phase3';
import type {
  AccountStatus,
  AdminComplaintDetailPayload,
  AdminComplaintFilters,
  AdminDashboardMetrics,
  AuditLogRecord,
  ComplaintAssignmentHistoryRecord,
  DepartmentRecord,
  ManagementResult,
  OfficerAssignmentRecord,
  OfficerComplaintFilters,
  OfficerDashboardMetrics,
  OfficerProfileSummary,
  ResolutionDecision,
} from '../types/phase4';
import { buildAttachmentStoragePath, validateAttachmentFile } from '../utils/complaintLogic';
import { mapManagementErrorCode, slugifyDepartment } from '../utils/managementLogic';
import { ATTACHMENT_BUCKET } from './complaintService';

const SIGNED_URL_EXPIRES_SECONDS = 300; // 5 minutes short-lived URL

function escapeLike(input: string): string {
  return input.replace(/[%_,()]/g, '').trim();
}

async function signAttachments(
  attachments: ComplaintAttachment[]
): Promise<ComplaintAttachment[]> {
  const supabase = getSupabaseClient();
  if (!supabase || attachments.length === 0) return attachments;

  return Promise.all(
    attachments.map(async (att) => {
      const { data } = await supabase.storage
        .from(ATTACHMENT_BUCKET)
        .createSignedUrl(att.storage_path, SIGNED_URL_EXPIRES_SECONDS);
      return { ...att, signedUrl: data?.signedUrl ?? null };
    })
  );
}

// ============================================================
// Metrics RPCs
// ============================================================

export async function fetchAdminDashboardMetrics(): Promise<ManagementResult<AdminDashboardMetrics>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const { data, error } = await supabase.rpc('get_admin_dashboard_metrics');
  if (error || !data) {
    return { ok: false, errorCode: mapManagementErrorCode(error) };
  }

  return { ok: true, data: data as AdminDashboardMetrics };
}

export async function fetchOfficerDashboardMetrics(): Promise<
  ManagementResult<OfficerDashboardMetrics>
> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const { data, error } = await supabase.rpc('get_officer_dashboard_metrics');
  if (error || !data) {
    return { ok: false, errorCode: mapManagementErrorCode(error) };
  }

  return { ok: true, data: data as OfficerDashboardMetrics };
}

// ============================================================
// Admin: Complaint Queries & Mutations
// ============================================================

export async function listAdminComplaints(params: {
  filters: AdminComplaintFilters;
  limit?: number;
  offset?: number;
}): Promise<ManagementResult<{ items: ComplaintRecord[]; totalCount: number }>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const limit = Math.min(Math.max(params.limit ?? 20, 1), 100);
  const offset = Math.max(params.offset ?? 0, 0);
  const f = params.filters;

  let query = supabase
    .from('complaints')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (f.status === 'pending_verification') {
    query = query.eq('resolution_status', 'pending_verification');
  } else if (f.status !== 'all') {
    query = query.eq('status', f.status);
  }
  if (f.ward !== 'all') {
    query = query.eq('ward_number', f.ward);
  }
  if (f.category !== 'all') {
    query = query.eq('category', f.category);
  }
  if (f.officerId === 'unassigned') {
    query = query.is('assigned_officer_id', null);
  } else if (f.officerId !== 'all') {
    query = query.eq('assigned_officer_id', f.officerId);
  }
  if (f.dateFrom) {
    query = query.gte('created_at', `${f.dateFrom}T00:00:00Z`);
  }
  if (f.dateTo) {
    query = query.lte('created_at', `${f.dateTo}T23:59:59Z`);
  }

  const term = escapeLike(f.search);
  if (term) {
    query = query.or(`tracking_id.ilike.%${term}%,title.ilike.%${term}%,location_description.ilike.%${term}%`);
  }

  const { data, error, count } = await query;
  if (error) {
    return { ok: false, errorCode: mapManagementErrorCode(error) };
  }

  return {
    ok: true,
    data: {
      items: (data ?? []) as ComplaintRecord[],
      totalCount: count ?? (data?.length ?? 0),
    },
  };
}

export async function fetchComplaintDetailForManagement(
  complaintId: string
): Promise<ManagementResult<AdminComplaintDetailPayload>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const [cRes, uRes, aRes, hRes] = await Promise.all([
    supabase.from('complaints').select('*').eq('id', complaintId).maybeSingle(),
    supabase
      .from('complaint_updates')
      .select('*')
      .eq('complaint_id', complaintId)
      .order('created_at', { ascending: true }),
    supabase
      .from('complaint_attachments')
      .select('*')
      .eq('complaint_id', complaintId)
      .order('created_at', { ascending: true }),
    supabase
      .from('complaint_assignment_history')
      .select('*')
      .eq('complaint_id', complaintId)
      .order('created_at', { ascending: false }),
  ]);

  if (cRes.error) return { ok: false, errorCode: mapManagementErrorCode(cRes.error) };
  if (!cRes.data) return { ok: false, errorCode: 'not_found' };
  if (uRes.error) return { ok: false, errorCode: mapManagementErrorCode(uRes.error) };
  if (aRes.error) return { ok: false, errorCode: mapManagementErrorCode(aRes.error) };

  const signed = await signAttachments((aRes.data ?? []) as ComplaintAttachment[]);

  return {
    ok: true,
    data: {
      complaint: cRes.data as ComplaintRecord,
      updates: (uRes.data ?? []) as ComplaintUpdateRecord[],
      attachments: signed,
      assignmentHistory: (hRes.data ?? []) as ComplaintAssignmentHistoryRecord[],
    },
  };
}

export async function adminAssignComplaint(params: {
  complaintId: string;
  officerId: string;
  departmentId?: string | null;
  note?: string;
}): Promise<ManagementResult<ComplaintRecord>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const { data, error } = await supabase.rpc('admin_assign_complaint', {
    p_complaint_id: params.complaintId,
    p_officer_id: params.officerId,
    p_department_id: params.departmentId || null,
    p_note: params.note?.trim() || null,
  });

  if (error || !data) {
    return { ok: false, errorCode: mapManagementErrorCode(error) };
  }
  return { ok: true, data: data as ComplaintRecord };
}

export async function adminUpdateComplaintStatus(params: {
  complaintId: string;
  newStatus: ComplaintStatus;
  reason?: string;
  isInternal?: boolean;
}): Promise<ManagementResult<ComplaintRecord>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const { data, error } = await supabase.rpc('admin_update_complaint_status', {
    p_complaint_id: params.complaintId,
    p_new_status: params.newStatus,
    p_reason: params.reason?.trim() || null,
    p_is_internal: Boolean(params.isInternal),
  });

  if (error || !data) {
    return { ok: false, errorCode: mapManagementErrorCode(error) };
  }
  return { ok: true, data: data as ComplaintRecord };
}

export async function adminVerifyResolution(params: {
  complaintId: string;
  decision: ResolutionDecision;
  note?: string;
  exposeEvidence?: boolean;
}): Promise<ManagementResult<ComplaintRecord>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const { data, error } = await supabase.rpc('admin_verify_resolution', {
    p_complaint_id: params.complaintId,
    p_decision: params.decision,
    p_note: params.note?.trim() || null,
    p_expose_evidence: Boolean(params.exposeEvidence),
  });

  if (error || !data) {
    return { ok: false, errorCode: mapManagementErrorCode(error) };
  }
  return { ok: true, data: data as ComplaintRecord };
}

// ============================================================
// Admin: Officers & Scope Assignments
// ============================================================

export async function listOfficersWithWorkload(): Promise<ManagementResult<OfficerProfileSummary[]>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const [pRes, aRes, cRes] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, full_name, email, phone, role, account_status, assigned_ward, department, created_at, updated_at')
      .eq('role', 'officer')
      .order('full_name', { ascending: true }),
    supabase.from('officer_assignments').select('*').order('created_at', { ascending: true }),
    supabase
      .from('complaints')
      .select('assigned_officer_id, status')
      .not('assigned_officer_id', 'is', null),
  ]);

  if (pRes.error) return { ok: false, errorCode: mapManagementErrorCode(pRes.error) };
  if (aRes.error) return { ok: false, errorCode: mapManagementErrorCode(aRes.error) };
  if (cRes.error) return { ok: false, errorCode: mapManagementErrorCode(cRes.error) };

  const assignmentsByOfficer = new Map<string, OfficerAssignmentRecord[]>();
  for (const row of (aRes.data ?? []) as OfficerAssignmentRecord[]) {
    const arr = assignmentsByOfficer.get(row.officer_id) ?? [];
    arr.push(row);
    assignmentsByOfficer.set(row.officer_id, arr);
  }

  const workload = new Map<string, { active: number; resolved: number }>();
  for (const row of (cRes.data ?? []) as Array<{ assigned_officer_id: string | null; status: ComplaintStatus }>) {
    if (!row.assigned_officer_id) continue;
    const entry = workload.get(row.assigned_officer_id) ?? { active: 0, resolved: 0 };
    if (row.status === 'resolved') entry.resolved += 1;
    else if (row.status !== 'rejected') entry.active += 1;
    workload.set(row.assigned_officer_id, entry);
  }

  const items: OfficerProfileSummary[] = ((pRes.data ?? []) as Array<Record<string, unknown>>).map(
    (p) => {
      const id = String(p.id);
      const wl = workload.get(id) ?? { active: 0, resolved: 0 };
      return {
        id,
        full_name: typeof p.full_name === 'string' ? p.full_name : 'Officer',
        email: typeof p.email === 'string' ? p.email : '',
        phone: typeof p.phone === 'string' ? p.phone : null,
        role: 'officer',
        account_status: (p.account_status as AccountStatus) ?? 'active',
        assigned_ward: typeof p.assigned_ward === 'number' ? p.assigned_ward : null,
        department: typeof p.department === 'string' ? p.department : null,
        created_at: typeof p.created_at === 'string' ? p.created_at : '',
        updated_at: typeof p.updated_at === 'string' ? p.updated_at : '',
        assignments: assignmentsByOfficer.get(id) ?? [],
        activeCount: wl.active,
        resolvedCount: wl.resolved,
      };
    }
  );

  return { ok: true, data: items };
}

export async function adminUpdateOfficerAccount(params: {
  officerId: string;
  accountStatus: AccountStatus;
  assignedWard: number | null;
  department: string | null;
}): Promise<ManagementResult<void>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const { error } = await supabase.rpc('admin_update_officer_account', {
    p_officer_id: params.officerId,
    p_account_status: params.accountStatus,
    p_assigned_ward: params.assignedWard,
    p_department: params.department?.trim() || null,
  });

  if (error) return { ok: false, errorCode: mapManagementErrorCode(error) };
  return { ok: true };
}

export async function adminPromoteUserToOfficer(params: {
  email: string;
  assignedWard: number | null;
  department: string | null;
}): Promise<ManagementResult<void>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const { error } = await supabase.rpc('admin_promote_user_to_officer', {
    p_email: params.email.trim().toLowerCase(),
    p_assigned_ward: params.assignedWard,
    p_department: params.department?.trim() || null,
  });

  if (error) return { ok: false, errorCode: mapManagementErrorCode(error) };
  return { ok: true };
}

export async function addOfficerAssignment(params: {
  officerId: string;
  wardNumber: number | null;
  departmentId: string | null;
  departmentName: string | null;
  assignedBy: string;
}): Promise<ManagementResult<OfficerAssignmentRecord>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const { data, error } = await supabase
    .from('officer_assignments')
    .insert({
      officer_id: params.officerId,
      ward_number: params.wardNumber,
      department_id: params.departmentId,
      department: params.departmentName?.trim() || null,
      assigned_by: params.assignedBy,
    })
    .select('*')
    .single();

  if (error || !data) return { ok: false, errorCode: mapManagementErrorCode(error) };
  return { ok: true, data: data as OfficerAssignmentRecord };
}

export async function removeOfficerAssignment(assignmentId: string): Promise<ManagementResult<void>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const { error } = await supabase.from('officer_assignments').delete().eq('id', assignmentId);
  if (error) return { ok: false, errorCode: mapManagementErrorCode(error) };
  return { ok: true };
}

// ============================================================
// Admin: Operational Departments (Configurable Categories)
// ============================================================

export async function listDepartments(): Promise<ManagementResult<DepartmentRecord[]>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const { data, error } = await supabase
    .from('departments')
    .select('*')
    .order('name_en', { ascending: true });

  if (error) return { ok: false, errorCode: mapManagementErrorCode(error) };
  return { ok: true, data: (data ?? []) as DepartmentRecord[] };
}

export async function createDepartment(input: {
  nameEn: string;
  nameNe: string;
  description?: string;
}): Promise<ManagementResult<DepartmentRecord>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const slug = slugifyDepartment(input.nameEn);
  const { data, error } = await supabase
    .from('departments')
    .insert({
      slug,
      name_en: input.nameEn.trim(),
      name_ne: input.nameNe.trim(),
      description: input.description?.trim() || null,
      is_active: true,
    })
    .select('*')
    .single();

  if (error || !data) return { ok: false, errorCode: mapManagementErrorCode(error) };
  return { ok: true, data: data as DepartmentRecord };
}

export async function updateDepartment(
  id: string,
  input: {
    nameEn?: string;
    nameNe?: string;
    description?: string | null;
    isActive?: boolean;
  }
): Promise<ManagementResult<DepartmentRecord>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const payload: Record<string, unknown> = {};
  if (input.nameEn !== undefined) payload.name_en = input.nameEn.trim();
  if (input.nameNe !== undefined) payload.name_ne = input.nameNe.trim();
  if (input.description !== undefined) payload.description = input.description?.trim() || null;
  if (input.isActive !== undefined) payload.is_active = input.isActive;

  const { data, error } = await supabase
    .from('departments')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();

  if (error || !data) return { ok: false, errorCode: mapManagementErrorCode(error) };
  return { ok: true, data: data as DepartmentRecord };
}

// ============================================================
// Admin: Immutable Audit Logs
// ============================================================

export async function listAuditLogs(params: {
  entityType?: string;
  action?: string;
  limit?: number;
  offset?: number;
}): Promise<ManagementResult<{ items: AuditLogRecord[]; totalCount: number }>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const limit = Math.min(Math.max(params.limit ?? 30, 1), 100);
  const offset = Math.max(params.offset ?? 0, 0);

  let query = supabase
    .from('audit_logs')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (params.entityType && params.entityType !== 'all') {
    query = query.eq('entity_type', params.entityType);
  }
  if (params.action && params.action !== 'all') {
    query = query.eq('action', params.action);
  }

  const { data, error, count } = await query;
  if (error) return { ok: false, errorCode: mapManagementErrorCode(error) };

  return {
    ok: true,
    data: {
      items: (data ?? []) as AuditLogRecord[],
      totalCount: count ?? (data?.length ?? 0),
    },
  };
}

// ============================================================
// Officer: Assigned Complaints, Progress, Resolution & Evidence
// ============================================================

export async function listOfficerComplaints(params: {
  officerId: string;
  scope: 'all' | 'assigned' | 'in_progress' | 'completed';
  filters: OfficerComplaintFilters;
  limit?: number;
  offset?: number;
}): Promise<ManagementResult<{ items: ComplaintRecord[]; totalCount: number }>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const limit = Math.min(Math.max(params.limit ?? 20, 1), 100);
  const offset = Math.max(params.offset ?? 0, 0);
  const f = params.filters;

  let query = supabase
    .from('complaints')
    .select('*', { count: 'exact' })
    .eq('assigned_officer_id', params.officerId)
    .order('updated_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (params.scope === 'assigned') {
    query = query.in('status', ['assigned', 'under_review']);
  } else if (params.scope === 'in_progress') {
    query = query.eq('status', 'in_progress');
  } else if (params.scope === 'completed') {
    query = query.eq('status', 'resolved');
  }

  if (f.status === 'pending_verification') {
    query = query.eq('resolution_status', 'pending_verification');
  } else if (f.status !== 'all') {
    query = query.eq('status', f.status);
  }
  if (f.ward !== 'all') {
    query = query.eq('ward_number', f.ward);
  }
  if (f.category !== 'all') {
    query = query.eq('category', f.category);
  }

  const term = escapeLike(f.search);
  if (term) {
    query = query.or(`tracking_id.ilike.%${term}%,title.ilike.%${term}%,location_description.ilike.%${term}%`);
  }

  const { data, error, count } = await query;
  if (error) return { ok: false, errorCode: mapManagementErrorCode(error) };

  return {
    ok: true,
    data: {
      items: (data ?? []) as ComplaintRecord[],
      totalCount: count ?? (data?.length ?? 0),
    },
  };
}

export async function officerUpdateProgress(params: {
  complaintId: string;
  newStatus: 'assigned' | 'under_review' | 'in_progress';
  message: string;
  isInternal: boolean;
}): Promise<ManagementResult<ComplaintRecord>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const { data, error } = await supabase.rpc('officer_update_progress', {
    p_complaint_id: params.complaintId,
    p_new_status: params.newStatus,
    p_message: params.message.trim(),
    p_is_internal: params.isInternal,
  });

  if (error || !data) {
    return { ok: false, errorCode: mapManagementErrorCode(error) };
  }
  return { ok: true, data: data as ComplaintRecord };
}

export async function officerSubmitResolution(params: {
  complaintId: string;
  summary: string;
}): Promise<ManagementResult<ComplaintRecord>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const { data, error } = await supabase.rpc('officer_submit_resolution', {
    p_complaint_id: params.complaintId,
    p_summary: params.summary.trim(),
  });

  if (error || !data) {
    return { ok: false, errorCode: mapManagementErrorCode(error) };
  }
  return { ok: true, data: data as ComplaintRecord };
}

/**
 * Uploads private resolution evidence under `<officerId>/<complaintId>/<uuid>.<ext>`.
 * Defaults `visible_to_citizen = false` until Admin verifies and approves exposure.
 */
export async function uploadResolutionEvidence(params: {
  officerId: string;
  complaintId: string;
  file: File;
}): Promise<ManagementResult<ComplaintAttachment>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  if (validateAttachmentFile(params.file) !== 'ok') {
    return { ok: false, errorCode: 'validation' };
  }

  const storagePath = buildAttachmentStoragePath(
    params.officerId,
    params.complaintId,
    params.file.type
  );

  const { error: uploadError } = await supabase.storage
    .from(ATTACHMENT_BUCKET)
    .upload(storagePath, params.file, {
      contentType: params.file.type,
      upsert: false,
    });

  if (uploadError) {
    return { ok: false, errorCode: mapManagementErrorCode(uploadError) };
  }

  const { data: meta, error: metaError } = await supabase
    .from('complaint_attachments')
    .insert({
      complaint_id: params.complaintId,
      uploaded_by: params.officerId,
      storage_path: storagePath,
      file_type: params.file.type as 'image/jpeg' | 'image/png' | 'image/webp',
      file_size_bytes: params.file.size,
      attachment_kind: 'resolution_evidence',
      visible_to_citizen: false,
    })
    .select('*')
    .single();

  if (metaError || !meta) {
    await supabase.storage.from(ATTACHMENT_BUCKET).remove([storagePath]);
    return { ok: false, errorCode: mapManagementErrorCode(metaError) };
  }

  const [signed] = await signAttachments([meta as ComplaintAttachment]);
  return { ok: true, data: signed };
}
