import type { ComplaintStatus } from '../types/phase3';
import type {
  AccountStatus,
  ManagementErrorCode,
  OfficerProfileSummary,
  ResolutionStatus,
  WardSummaryRow,
} from '../types/phase4';

const ALL_STATUSES: ComplaintStatus[] = [
  'submitted',
  'under_review',
  'assigned',
  'in_progress',
  'resolved',
  'rejected',
];

const OFFICER_ALLOWED_STATUSES: ComplaintStatus[] = ['assigned', 'under_review', 'in_progress'];

/**
 * Controlled Admin status transitions.
 * Note: 'assigned' requires using the Officer assignment action if no Officer is assigned yet.
 */
export function getAllowedAdminStatuses(
  currentStatus: ComplaintStatus,
  hasAssignedOfficer: boolean
): ComplaintStatus[] {
  return ALL_STATUSES.filter((next) => {
    if (next === 'assigned' && !hasAssignedOfficer) return false;
    // Allow staying in current status to record a status note if desired, except when moving freely
    if (next === currentStatus) return false;
    return true;
  });
}

/**
 * Controlled Officer status transitions.
 * Officers can NEVER directly set 'resolved', 'rejected', or 'submitted'.
 */
export function getAllowedOfficerStatuses(
  currentStatus: ComplaintStatus,
  isAssignedToOfficer: boolean
): ComplaintStatus[] {
  if (!isAssignedToOfficer) return [];
  if (currentStatus === 'resolved' || currentStatus === 'rejected') return [];
  return OFFICER_ALLOWED_STATUSES.filter((s) => s !== currentStatus);
}

/**
 * Officers can submit a resolution for Admin verification only on assigned, non-closed complaints
 * that are not already awaiting verification.
 */
export function canOfficerSubmitResolution(params: {
  status: ComplaintStatus;
  resolutionStatus?: ResolutionStatus;
  isAssignedToOfficer: boolean;
}): boolean {
  if (!params.isAssignedToOfficer) return false;
  if (params.status === 'resolved' || params.status === 'rejected') return false;
  if (params.resolutionStatus === 'pending_verification') return false;
  return true;
}

/**
 * Checks whether an Officer account is active and authorized for a given complaint ward/department.
 */
export function isOfficerAuthorizedForComplaint(
  officer: Pick<OfficerProfileSummary, 'role' | 'account_status' | 'assigned_ward' | 'department' | 'assignments'>,
  complaintWard: number,
  departmentId?: string | null,
  departmentName?: string | null
): boolean {
  if (officer.role !== 'officer' || officer.account_status !== 'active') {
    return false;
  }

  const normalizedDept = departmentName ? departmentName.trim().toLowerCase() : null;

  if (officer.assigned_ward !== null && officer.assigned_ward === complaintWard) {
    return true;
  }
  if (
    officer.department &&
    normalizedDept &&
    officer.department.trim().toLowerCase() === normalizedDept
  ) {
    return true;
  }

  return officer.assignments.some((a) => {
    if (a.ward_number !== null && a.ward_number === complaintWard) return true;
    if (departmentId && a.department_id === departmentId) return true;
    if (
      a.department &&
      normalizedDept &&
      a.department.trim().toLowerCase() === normalizedDept
    ) {
      return true;
    }
    return false;
  });
}

export function validateAssignmentInput(params: {
  officer: Pick<OfficerProfileSummary, 'role' | 'account_status' | 'assigned_ward' | 'department' | 'assignments'> | null;
  complaintWard: number;
  departmentId?: string | null;
  departmentName?: string | null;
}): 'ok' | 'officerRequired' | 'inactiveOfficer' | 'outOfScope' {
  if (!params.officer) return 'officerRequired';
  if (params.officer.role !== 'officer' || params.officer.account_status !== 'active') {
    return 'inactiveOfficer';
  }
  if (
    !isOfficerAuthorizedForComplaint(
      params.officer,
      params.complaintWard,
      params.departmentId,
      params.departmentName
    )
  ) {
    return 'outOfScope';
  }
  return 'ok';
}

export function validateRejectionReason(reason: string): 'ok' | 'required' | 'tooShort' | 'tooLong' {
  const trimmed = reason.trim();
  if (!trimmed) return 'required';
  if (trimmed.length < 10) return 'tooShort';
  if (trimmed.length > 1500) return 'tooLong';
  return 'ok';
}

export function validateReturnReason(reason: string): 'ok' | 'required' | 'tooShort' | 'tooLong' {
  const trimmed = reason.trim();
  if (!trimmed) return 'required';
  if (trimmed.length < 8) return 'tooShort';
  if (trimmed.length > 1500) return 'tooLong';
  return 'ok';
}

export function validateResolutionSummary(summary: string): 'ok' | 'required' | 'tooShort' | 'tooLong' {
  const trimmed = summary.trim();
  if (!trimmed) return 'required';
  if (trimmed.length < 10) return 'tooShort';
  if (trimmed.length > 2000) return 'tooLong';
  return 'ok';
}

export function validateOfficerProgressNote(note: string): 'ok' | 'required' | 'tooShort' | 'tooLong' {
  const trimmed = note.trim();
  if (!trimmed) return 'required';
  if (trimmed.length < 5) return 'tooShort';
  if (trimmed.length > 1500) return 'tooLong';
  return 'ok';
}

export function slugifyDepartment(nameEn: string): string {
  return nameEn
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export function validateDepartmentForm(input: {
  nameEn: string;
  nameNe: string;
  description?: string;
}): {
  nameEn?: 'required' | 'tooShort' | 'tooLong';
  nameNe?: 'required' | 'tooShort' | 'tooLong';
  slug?: 'invalid';
  description?: 'tooLong';
} {
  const errors: {
    nameEn?: 'required' | 'tooShort' | 'tooLong';
    nameNe?: 'required' | 'tooShort' | 'tooLong';
    slug?: 'invalid';
    description?: 'tooLong';
  } = {};

  const en = input.nameEn.trim();
  const ne = input.nameNe.trim();
  if (!en) errors.nameEn = 'required';
  else if (en.length < 2) errors.nameEn = 'tooShort';
  else if (en.length > 100) errors.nameEn = 'tooLong';

  if (!ne) errors.nameNe = 'required';
  else if (ne.length < 2) errors.nameNe = 'tooShort';
  else if (ne.length > 120) errors.nameNe = 'tooLong';

  if (en && !slugifyDepartment(en)) {
    errors.slug = 'invalid';
  }

  if (input.description && input.description.trim().length > 400) {
    errors.description = 'tooLong';
  }
  return errors;
}

export function buildWardSummaryRows(
  byWardCounts: Record<string, number>,
  officers: OfficerProfileSummary[]
): WardSummaryRow[] {
  const rows: WardSummaryRow[] = [];
  for (let ward = 1; ward <= 19; ward += 1) {
    const wardOfficers = officers.filter((o) => {
      if (o.assigned_ward === ward) return true;
      return o.assignments.some((a) => a.ward_number === ward);
    });
    rows.push({
      wardNumber: ward,
      complaintCount: Number(byWardCounts[String(ward)] ?? 0),
      officerCount: wardOfficers.length,
      officers: wardOfficers.map((o) => ({
        id: o.id,
        full_name: o.full_name,
        account_status: o.account_status as AccountStatus,
      })),
    });
  }
  return rows;
}

export function mapManagementErrorCode(
  error: { message?: string; code?: string } | null | undefined
): ManagementErrorCode {
  const msg = (error?.message ?? '').toLowerCase();
  const code = error?.code ?? '';

  if (msg.includes('inactive or pending officer') || msg.includes('account is inactive')) {
    return 'inactive_officer';
  }
  if (msg.includes('not authorized for this ward') || msg.includes('out of scope')) {
    return 'out_of_scope';
  }
  if (msg.includes('reason is required') || msg.includes('documented reason')) {
    return 'reason_required';
  }
  if (code === '42501' || msg.includes('unauthorized') || msg.includes('row-level security')) {
    return 'unauthorized';
  }
  if (code === '23505' || msg.includes('duplicate') || msg.includes('already exists')) {
    return 'conflict';
  }
  if (code === 'PGRST116' || msg.includes('not found') || msg.includes('no registered account')) {
    return 'not_found';
  }
  if (
    code === '23514' ||
    code === '22P02' ||
    msg.includes('at least') ||
    msg.includes('invalid')
  ) {
    return 'validation';
  }
  if (msg.includes('storage') || msg.includes('bucket') || msg.includes('upload')) {
    return 'upload_failed';
  }
  if (msg.includes('fetch') || msg.includes('network')) {
    return 'network';
  }
  return 'generic';
}

export function formatShortDate(iso: string | null | undefined, lang: 'en' | 'ne'): string {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat(lang === 'ne' ? 'ne-NP' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function formatShortDay(iso: string | null | undefined, lang: 'en' | 'ne'): string {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat(lang === 'ne' ? 'ne-NP' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
