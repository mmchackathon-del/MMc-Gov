import type { IssueCategory } from './civic';

/**
 * Exactly four roles as specified in Phase 3.
 * Guests have no profile row in Supabase.
 */
export type DatabaseRole = 'citizen' | 'officer' | 'admin';
export type UserRole = 'guest' | DatabaseRole;

export type AuthStatus =
  | 'loading'
  | 'unconfigured'
  | 'guest'
  | 'authenticated'
  | 'profile_error'
  | 'session_expired';

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  role: DatabaseRole;
  account_status?: 'active' | 'pending_approval' | 'inactive';
  assigned_ward: number | null;
  department: string | null;
  created_at: string;
  updated_at: string;
}

export type ComplaintStatus =
  | 'submitted'
  | 'under_review'
  | 'assigned'
  | 'in_progress'
  | 'resolved'
  | 'rejected';

export type ComplaintPriority = 'low' | 'normal' | 'high' | 'urgent';

export interface ComplaintRecord {
  id: string;
  tracking_id: string;
  citizen_id: string;
  title: string;
  description: string;
  category: IssueCategory;
  ward_number: number;
  location_description: string;
  latitude: number | null;
  longitude: number | null;
  status: ComplaintStatus;
  priority: ComplaintPriority;
  assigned_officer_id: string | null;
  assigned_department_id?: string | null;
  assigned_department_name?: string | null;
  assigned_at?: string | null;
  assigned_by?: string | null;
  assignment_note?: string | null;
  resolution_status?: 'none' | 'pending_verification' | 'approved' | 'returned';
  resolution_summary?: string | null;
  resolution_submitted_at?: string | null;
  resolution_submitted_by?: string | null;
  verified_at?: string | null;
  verified_by?: string | null;
  verification_note?: string | null;
  rejection_reason?: string | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface ComplaintAttachment {
  id: string;
  complaint_id: string;
  uploaded_by: string;
  storage_path: string;
  file_type: 'image/jpeg' | 'image/png' | 'image/webp';
  file_size_bytes: number | null;
  attachment_kind?: 'citizen_evidence' | 'resolution_evidence';
  visible_to_citizen?: boolean;
  created_at: string;
  signedUrl?: string | null;
}

export interface ComplaintUpdateRecord {
  id: string;
  complaint_id: string;
  updated_by: string | null;
  previous_status: ComplaintStatus | null;
  new_status: ComplaintStatus;
  message: string;
  is_internal?: boolean;
  action_type?: string;
  created_at: string;
}

export interface ComplaintWithDetails {
  complaint: ComplaintRecord;
  updates: ComplaintUpdateRecord[];
  attachments: ComplaintAttachment[];
}

export interface PublicComplaintSummary {
  tracking_id: string;
  title: string;
  category: IssueCategory;
  ward_number: number;
  location_description: string;
  latitude: number | null;
  longitude: number | null;
  status: ComplaintStatus;
  created_at: string;
  updated_at: string;
}

export interface ComplaintSubmissionInput {
  title: string;
  category: IssueCategory;
  ward_number: number;
  location_description: string;
  description: string;
  latitude?: number | null;
  longitude?: number | null;
}

export interface ComplaintSubmissionErrors {
  title?: 'required' | 'tooShort' | 'tooLong';
  category?: 'invalid';
  ward_number?: 'invalid';
  location_description?: 'required' | 'tooShort' | 'tooLong';
  description?: 'required' | 'tooShort' | 'tooLong';
  coordinates?: 'invalid';
}

export interface ComplaintSummaryCounts {
  total: number;
  submitted: number;
  under_review: number;
  assigned: number;
  in_progress: number;
  resolved: number;
  rejected: number;
}
