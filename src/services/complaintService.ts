import { getSupabaseClient } from '../lib/supabase';
import type {
  ComplaintAttachment,
  ComplaintRecord,
  ComplaintSubmissionInput,
  ComplaintSummaryCounts,
  ComplaintUpdateRecord,
  ComplaintWithDetails,
  PublicComplaintSummary,
} from '../types/phase3';
import {
  buildAttachmentStoragePath,
  mapComplaintDbErrorCode,
  summarizeComplaintCounts,
  validateAttachmentFile,
} from '../utils/complaintLogic';

export const ATTACHMENT_BUCKET = 'complaint-attachments';
const SIGNED_URL_EXPIRES_SECONDS = 300; // 5 minutes short-lived URL

export type ComplaintServiceErrorCode =
  | 'unconfigured'
  | 'unauthorized'
  | 'validation'
  | 'network'
  | 'not_found'
  | 'upload_failed'
  | 'generic';

export interface ServiceResult<T> {
  ok: boolean;
  data?: T;
  errorCode?: ComplaintServiceErrorCode;
  partialUploadFailures?: string[];
}

export async function listCitizenComplaints(options?: {
  limit?: number;
  offset?: number;
}): Promise<ServiceResult<{ items: ComplaintRecord[]; totalCount: number }>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const limit = Math.min(Math.max(options?.limit ?? 20, 1), 50);
  const offset = Math.max(options?.offset ?? 0, 0);

  const { data, error, count } = await supabase
    .from('complaints')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    return { ok: false, errorCode: mapComplaintDbErrorCode(error) };
  }

  return {
    ok: true,
    data: {
      items: (data ?? []) as ComplaintRecord[],
      totalCount: count ?? (data?.length ?? 0),
    },
  };
}

export async function getCitizenDashboardSummary(
  citizenId: string
): Promise<ServiceResult<ComplaintSummaryCounts>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const { data, error } = await supabase
    .from('complaints')
    .select('status')
    .eq('citizen_id', citizenId);

  if (error) {
    return { ok: false, errorCode: mapComplaintDbErrorCode(error) };
  }

  return {
    ok: true,
    data: summarizeComplaintCounts((data ?? []) as Pick<ComplaintRecord, 'status'>[]),
  };
}

export async function getComplaintDetailsByTrackingId(
  trackingId: string
): Promise<ServiceResult<ComplaintWithDetails>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const cleanTracking = trackingId.trim().toUpperCase();
  if (!cleanTracking) return { ok: false, errorCode: 'not_found' };

  const { data: complaint, error: cError } = await supabase
    .from('complaints')
    .select('*')
    .eq('tracking_id', cleanTracking)
    .maybeSingle();

  if (cError) {
    return { ok: false, errorCode: mapComplaintDbErrorCode(cError) };
  }
  if (!complaint) {
    return { ok: false, errorCode: 'not_found' };
  }

  const record = complaint as ComplaintRecord;

  const [updatesRes, attachRes] = await Promise.all([
    supabase
      .from('complaint_updates')
      .select('*')
      .eq('complaint_id', record.id)
      .order('created_at', { ascending: true }),
    supabase
      .from('complaint_attachments')
      .select('*')
      .eq('complaint_id', record.id)
      .order('created_at', { ascending: true }),
  ]);

  if (updatesRes.error) {
    return { ok: false, errorCode: mapComplaintDbErrorCode(updatesRes.error) };
  }
  if (attachRes.error) {
    return { ok: false, errorCode: mapComplaintDbErrorCode(attachRes.error) };
  }

  const rawAttachments = (attachRes.data ?? []) as ComplaintAttachment[];
  const signedAttachments = await Promise.all(
    rawAttachments.map(async (att) => {
      const { data: signedData } = await supabase.storage
        .from(ATTACHMENT_BUCKET)
        .createSignedUrl(att.storage_path, SIGNED_URL_EXPIRES_SECONDS);
      return {
        ...att,
        signedUrl: signedData?.signedUrl ?? null,
      };
    })
  );

  return {
    ok: true,
    data: {
      complaint: record,
      updates: (updatesRes.data ?? []) as ComplaintUpdateRecord[],
      attachments: signedAttachments,
    },
  };
}

/**
 * Inserts a new citizen-owned complaint and uploads optional image attachments
 * to the private storage bucket under `<citizenId>/<complaintId>/<uuid>.<ext>`.
 */
export async function createComplaintWithAttachments(
  citizenId: string,
  input: ComplaintSubmissionInput,
  files: File[]
): Promise<ServiceResult<ComplaintRecord>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  // Re-validate attachment constraints client-side before inserting
  for (const file of files) {
    if (validateAttachmentFile(file) !== 'ok') {
      return { ok: false, errorCode: 'validation' };
    }
  }

  const { data: inserted, error: insertError } = await supabase
    .from('complaints')
    .insert({
      citizen_id: citizenId,
      title: input.title.trim(),
      category: input.category,
      ward_number: input.ward_number,
      location_description: input.location_description.trim(),
      description: input.description.trim(),
      latitude: input.latitude ?? null,
      longitude: input.longitude ?? null,
    })
    .select('*')
    .single();

  if (insertError || !inserted) {
    return { ok: false, errorCode: mapComplaintDbErrorCode(insertError) };
  }

  const complaint = inserted as ComplaintRecord;
  const partialUploadFailures: string[] = [];

  for (const file of files) {
    const storagePath = buildAttachmentStoragePath(citizenId, complaint.id, file.type);
    const { error: uploadError } = await supabase.storage
      .from(ATTACHMENT_BUCKET)
      .upload(storagePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      partialUploadFailures.push(file.name);
      continue;
    }

    const { error: metaError } = await supabase.from('complaint_attachments').insert({
      complaint_id: complaint.id,
      uploaded_by: citizenId,
      storage_path: storagePath,
      file_type: file.type as 'image/jpeg' | 'image/png' | 'image/webp',
      file_size_bytes: file.size,
    });

    if (metaError) {
      // Remove orphaned object on metadata failure
      await supabase.storage.from(ATTACHMENT_BUCKET).remove([storagePath]);
      partialUploadFailures.push(file.name);
    }
  }

  return {
    ok: true,
    data: complaint,
    partialUploadFailures: partialUploadFailures.length > 0 ? partialUploadFailures : undefined,
  };
}

/**
 * Fetches explicitly public-approved complaint summaries (strips citizen_id & PII).
 * Returns empty cleanly if Supabase is not configured so guest pages stay clean.
 */
export async function listPublicApprovedComplaints(
  limit = 12
): Promise<ServiceResult<PublicComplaintSummary[]>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const safeLimit = Math.min(Math.max(limit, 1), 50);
  const { data, error } = await supabase
    .from('public_complaints_summary')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(safeLimit);

  if (error) {
    return { ok: false, errorCode: mapComplaintDbErrorCode(error) };
  }

  return {
    ok: true,
    data: (data ?? []) as PublicComplaintSummary[],
  };
}
