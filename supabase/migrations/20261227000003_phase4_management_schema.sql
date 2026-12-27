-- Hamro Butwal — Phase 4 Additive Management Schema
-- Non-destructive migration. Preserves all Phase 3 tables and rows.
-- Run AFTER 20261227000001_phase3_schema.sql and 20261227000002_phase3_rls_and_storage.sql.

-- 1. Configurable Operational Departments (NOT a claim of official municipal hierarchy)
CREATE TABLE IF NOT EXISTS public.departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en text NOT NULL UNIQUE CHECK (char_length(trim(name_en)) BETWEEN 2 AND 100),
  name_ne text NOT NULL CHECK (char_length(trim(name_ne)) BETWEEN 2 AND 120),
  description text CHECK (description IS NULL OR char_length(trim(description)) <= 400),
  is_active boolean NOT NULL DEFAULT true,
  sort_order smallint NOT NULL DEFAULT 100,
  created_at timestamptz NOT NULL DEFAULT timezone('UTC', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('UTC', now())
);

DROP TRIGGER IF EXISTS trg_departments_updated_at ON public.departments;
CREATE TRIGGER trg_departments_updated_at
  BEFORE UPDATE ON public.departments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.departments (name_en, name_ne, description, is_active, sort_order)
VALUES
  ('Roads & Infrastructure', 'सडक र पूर्वाधार', 'Operational category for road surface, culvert, footpath, and structural issues.', true, 10),
  ('Waste Management', 'फोहोर व्यवस्थापन', 'Operational category for collection schedules, dumping spots, and sanitation.', true, 20),
  ('Water & Drainage', 'खानेपानी र ढल निकास', 'Operational category for pipeline leaks, drinking water, and storm drainage.', true, 30),
  ('Electricity & Streetlights', 'विद्युत र सडकबत्ती', 'Operational category for street lighting and electrical safety reports.', true, 40),
  ('Health & Sanitation', 'स्वास्थ्य र सरसफाइ', 'Operational category for public health and hygiene-related civic issues.', true, 50),
  ('Public Services', 'सार्वजनिक सेवा', 'Operational category for general public space and ward service complaints.', true, 60),
  ('Other', 'अन्य', 'General catch-all operational category pending triage.', true, 70)
ON CONFLICT (name_en) DO NOTHING;

-- 2. Additive account_status column on profiles (supports approving/deactivating Officers safely)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS account_status text NOT NULL DEFAULT 'active'
  CHECK (account_status IN ('active', 'pending_approval', 'inactive'));

CREATE INDEX IF NOT EXISTS idx_profiles_role_status
  ON public.profiles(role, account_status);

-- 3. Additive department link on officer_assignments
ALTER TABLE public.officer_assignments
  ADD COLUMN IF NOT EXISTS department_id uuid REFERENCES public.departments(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS assigned_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_officer_assignments_officer
  ON public.officer_assignments(officer_id);
CREATE INDEX IF NOT EXISTS idx_officer_assignments_ward
  ON public.officer_assignments(ward_number)
  WHERE ward_number IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_officer_assignments_dept
  ON public.officer_assignments(department_id)
  WHERE department_id IS NOT NULL;

-- 4. Additive assignment, resolution verification, and rejection fields on complaints
ALTER TABLE public.complaints
  ADD COLUMN IF NOT EXISTS assigned_department_id uuid REFERENCES public.departments(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS assigned_department_name text CHECK (assigned_department_name IS NULL OR char_length(trim(assigned_department_name)) <= 120),
  ADD COLUMN IF NOT EXISTS assigned_at timestamptz,
  ADD COLUMN IF NOT EXISTS assigned_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS assignment_note text CHECK (assignment_note IS NULL OR char_length(trim(assignment_note)) <= 1000),
  ADD COLUMN IF NOT EXISTS resolution_status text NOT NULL DEFAULT 'none'
    CHECK (resolution_status IN ('none', 'pending_verification', 'approved', 'returned')),
  ADD COLUMN IF NOT EXISTS resolution_summary text CHECK (resolution_summary IS NULL OR char_length(trim(resolution_summary)) <= 2000),
  ADD COLUMN IF NOT EXISTS resolution_submitted_at timestamptz,
  ADD COLUMN IF NOT EXISTS resolution_submitted_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS verified_at timestamptz,
  ADD COLUMN IF NOT EXISTS verified_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS verification_note text CHECK (verification_note IS NULL OR char_length(trim(verification_note)) <= 1500),
  ADD COLUMN IF NOT EXISTS rejection_reason text CHECK (rejection_reason IS NULL OR char_length(trim(rejection_reason)) <= 1500);

CREATE INDEX IF NOT EXISTS idx_complaints_resolution_status
  ON public.complaints(resolution_status)
  WHERE resolution_status = 'pending_verification';
CREATE INDEX IF NOT EXISTS idx_complaints_category_status
  ON public.complaints(category, status);
CREATE INDEX IF NOT EXISTS idx_complaints_created_desc
  ON public.complaints(created_at DESC);

-- 5. Additive privacy/visibility flags on complaint_updates and complaint_attachments
ALTER TABLE public.complaint_updates
  ADD COLUMN IF NOT EXISTS is_internal boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS action_type text NOT NULL DEFAULT 'status_update'
    CHECK (action_type IN (
      'submission',
      'status_update',
      'assignment',
      'reassignment',
      'progress_note',
      'resolution_submitted',
      'resolution_approved',
      'resolution_returned',
      'rejection',
      'admin_note'
    ));

ALTER TABLE public.complaint_attachments
  ADD COLUMN IF NOT EXISTS attachment_kind text NOT NULL DEFAULT 'citizen_evidence'
    CHECK (attachment_kind IN ('citizen_evidence', 'resolution_evidence')),
  ADD COLUMN IF NOT EXISTS visible_to_citizen boolean NOT NULL DEFAULT true;

-- 6. Immutable Complaint Assignment History
CREATE TABLE IF NOT EXISTS public.complaint_assignment_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id uuid NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  previous_officer_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  new_officer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  department_id uuid REFERENCES public.departments(id) ON DELETE SET NULL,
  department_name text,
  ward_number smallint NOT NULL CHECK (ward_number BETWEEN 1 AND 19),
  note text CHECK (note IS NULL OR char_length(trim(note)) <= 1000),
  assigned_by uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT timezone('UTC', now())
);

CREATE INDEX IF NOT EXISTS idx_assignment_history_complaint
  ON public.complaint_assignment_history(complaint_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_assignment_history_officer
  ON public.complaint_assignment_history(new_officer_id, created_at DESC);

-- 7. Update audit_logs entity_type constraint non-destructively to allow 'department'
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'audit_logs_entity_type_check'
      AND conrelid = 'public.audit_logs'::regclass
  ) THEN
    ALTER TABLE public.audit_logs DROP CONSTRAINT audit_logs_entity_type_check;
  END IF;
  ALTER TABLE public.audit_logs
    ADD CONSTRAINT audit_logs_entity_type_check
    CHECK (entity_type IN ('profile', 'complaint', 'officer_assignment', 'department'));
END;
$$;

-- 8. Prevent duplicate lifecycle update logs when RPCs explicitly record detailed updates
--    We keep trg_complaints_lifecycle for direct SQL/INSERT submissions and status changes
--    performed outside RPCs by introducing a transaction-local guard flag.
CREATE OR REPLACE FUNCTION public.log_complaint_lifecycle()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF current_setting('app.skip_lifecycle_update_log', true) = 'on' THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.complaint_updates (complaint_id, updated_by, previous_status, new_status, message, is_internal, action_type)
    VALUES (
      NEW.id,
      NEW.citizen_id,
      NULL,
      NEW.status,
      'Complaint submitted via Hamro Butwal with tracking ID ' || NEW.tracking_id || '.',
      false,
      'submission'
    );

    INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
    VALUES (
      NEW.citizen_id,
      'complaint_submitted',
      'complaint',
      NEW.id,
      jsonb_build_object('tracking_id', NEW.tracking_id, 'ward_number', NEW.ward_number, 'status', NEW.status)
    );
  ELSIF TG_OP = 'UPDATE' AND NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO public.complaint_updates (complaint_id, updated_by, previous_status, new_status, message, is_internal, action_type)
    VALUES (
      NEW.id,
      auth.uid(),
      OLD.status,
      NEW.status,
      'Status changed from ' || replace(OLD.status, '_', ' ') || ' to ' || replace(NEW.status, '_', ' ') || '.',
      false,
      'status_update'
    );

    INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
    VALUES (
      auth.uid(),
      'complaint_status_changed',
      'complaint',
      NEW.id,
      jsonb_build_object('previous_status', OLD.status, 'new_status', NEW.status)
    );
  END IF;

  RETURN NEW;
END;
$$;
