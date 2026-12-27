import type { IssueCategory } from '../types/civic';
import type {
  ComplaintRecord,
  ComplaintStatus,
  ComplaintSubmissionErrors,
  ComplaintSubmissionInput,
  ComplaintSummaryCounts,
} from '../types/phase3';

export const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_ATTACHMENTS_PER_COMPLAINT = 4;

export const ALLOWED_ATTACHMENT_TYPES: ReadonlySet<string> = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export const COMPLAINT_STATUS_ORDER: ComplaintStatus[] = [
  'submitted',
  'under_review',
  'assigned',
  'in_progress',
  'resolved',
  'rejected',
];

const VALID_CATEGORIES: ReadonlySet<string> = new Set<IssueCategory>([
  'roads',
  'waste',
  'water',
  'traffic',
  'streetlights',
  'drainage',
  'infrastructure',
]);

const BUTWAL_LAT_MIN = 27.55;
const BUTWAL_LAT_MAX = 27.85;
const BUTWAL_LNG_MIN = 83.3;
const BUTWAL_LNG_MAX = 83.6;

export function validateComplaintSubmission(
  input: ComplaintSubmissionInput
): ComplaintSubmissionErrors {
  const errors: ComplaintSubmissionErrors = {};

  const title = input.title.trim();
  if (!title) errors.title = 'required';
  else if (title.length < 6) errors.title = 'tooShort';
  else if (title.length > 160) errors.title = 'tooLong';

  if (!VALID_CATEGORIES.has(input.category)) {
    errors.category = 'invalid';
  }

  if (!Number.isInteger(input.ward_number) || input.ward_number < 1 || input.ward_number > 19) {
    errors.ward_number = 'invalid';
  }

  const loc = input.location_description.trim();
  if (!loc) errors.location_description = 'required';
  else if (loc.length < 3) errors.location_description = 'tooShort';
  else if (loc.length > 240) errors.location_description = 'tooLong';

  const desc = input.description.trim();
  if (!desc) errors.description = 'required';
  else if (desc.length < 15) errors.description = 'tooShort';
  else if (desc.length > 3000) errors.description = 'tooLong';

  const hasLat = input.latitude !== null && input.latitude !== undefined;
  const hasLng = input.longitude !== null && input.longitude !== undefined;
  if (hasLat !== hasLng) {
    errors.coordinates = 'invalid';
  } else if (hasLat && hasLng) {
    const lat = Number(input.latitude);
    const lng = Number(input.longitude);
    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < BUTWAL_LAT_MIN ||
      lat > BUTWAL_LAT_MAX ||
      lng < BUTWAL_LNG_MIN ||
      lng > BUTWAL_LNG_MAX
    ) {
      errors.coordinates = 'invalid';
    }
  }

  return errors;
}

export function validateAttachmentFile(file: {
  type: string;
  size: number;
}): 'ok' | 'invalidType' | 'tooLarge' | 'empty' {
  if (!ALLOWED_ATTACHMENT_TYPES.has(file.type)) {
    return 'invalidType';
  }
  if (file.size <= 0) {
    return 'empty';
  }
  if (file.size > MAX_ATTACHMENT_BYTES) {
    return 'tooLarge';
  }
  return 'ok';
}

export function getExtensionForMimeType(mimeType: string): 'jpg' | 'png' | 'webp' {
  if (mimeType === 'image/png') return 'png';
  if (mimeType === 'image/webp') return 'webp';
  return 'jpg';
}

/**
 * Generates a unique, non-guessable private storage path enforcing
 * the RLS folder contract: <citizenId>/<complaintId>/<uuid>.<ext>
 */
export function buildAttachmentStoragePath(
  citizenId: string,
  complaintId: string,
  mimeType: string,
  uniqueId?: string
): string {
  const safeCitizen = citizenId.replace(/[^a-zA-Z0-9-]/g, '');
  const safeComplaint = complaintId.replace(/[^a-zA-Z0-9-]/g, '');
  const fileToken = (uniqueId ?? crypto.randomUUID()).replace(/[^a-zA-Z0-9-]/g, '');
  const ext = getExtensionForMimeType(mimeType);
  if (!safeCitizen || !safeComplaint || !fileToken) {
    throw new Error('Invalid identifiers for storage path');
  }
  return `${safeCitizen}/${safeComplaint}/${fileToken}.${ext}`;
}

export function summarizeComplaintCounts(
  complaints: Pick<ComplaintRecord, 'status'>[]
): ComplaintSummaryCounts {
  const counts: ComplaintSummaryCounts = {
    total: 0,
    submitted: 0,
    under_review: 0,
    assigned: 0,
    in_progress: 0,
    resolved: 0,
    rejected: 0,
  };
  for (const item of complaints) {
    counts.total += 1;
    if (item.status in counts) {
      counts[item.status] += 1;
    }
  }
  return counts;
}

export function mapComplaintDbErrorCode(
  error: { message?: string; code?: string } | null | undefined
): 'unauthorized' | 'validation' | 'network' | 'not_found' | 'upload_failed' | 'generic' {
  const msg = (error?.message ?? '').toLowerCase();
  const code = error?.code ?? '';
  if (code === '42501' || msg.includes('row-level security') || msg.includes('unauthorized')) {
    return 'unauthorized';
  }
  if (code === '23514' || code === '22P02' || msg.includes('check constraint')) {
    return 'validation';
  }
  if (code === 'PGRST116' || msg.includes('not found')) {
    return 'not_found';
  }
  if (msg.includes('storage') || msg.includes('bucket') || msg.includes('upload')) {
    return 'upload_failed';
  }
  if (msg.includes('fetch') || msg.includes('network')) {
    return 'network';
  }
  return 'generic';
}
