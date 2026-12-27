-- ============================================================================
-- HAMRO BUTWAL — CONSOLIDATED SUPABASE POSTGRESQL INSTALLER
-- ============================================================================
-- File:    /supabase/complete/hamro_butwal_complete.sql
-- Usage:   Supabase Dashboard -> SQL Editor -> New Query -> Paste SQL -> Run
--
-- SCOPE (ACTUAL EXISTING DATABASE SCHEMA ONLY):
--   Consolidates all 4 existing migration files in /supabase/migrations/:
--     1. 20261227000001_phase3_schema.sql
--     2. 20261227000002_phase3_rls_and_storage.sql
--     3. 20261227000003_phase4_management_schema.sql
--     4. 20261227000004_phase4_rls_and_rpcs.sql
--
--   IMPORTANT ACCURACY NOTE:
--   - Phases 1–2 store civic news, notices, services, projects, alerts, and
--     ward reference data as client-side static/demo data in src/data/.
--     NO PostgreSQL tables exist for news, notices, services, development
--     projects, emergency announcements, notifications, wards, or CMS
--     settings in this repository.
--   - NO Phase 5 SQL migrations exist in this repository.
--   - No unimplemented tables, columns, enums, or fake production records
--     have been invented here.
--
-- KNOWN PRE-EXISTING FRONTEND/SCHEMA CONFLICT (DO NOT IGNORE):
--   - src/services/managementService.ts (createDepartment) and
--     src/types/phase4.ts (DepartmentRecord) reference a `slug` column on
--     `public.departments`, which does NOT exist in migration 000003.
--     This installer preserves the exact original migration schema (no `slug`
--     column). See /supabase/complete/README.md for resolution options.
--
-- SAFETY GUARANTEES:
--   - Wrapped in a single transaction (BEGIN ... COMMIT) for atomic execution.
--   - Includes a non-destructive pre-flight compatibility check.
--   - NO DROP TABLE, NO TRUNCATE, NO DELETE of production records.
--   - NO fake users, fake complaints, fake news, or fake statistics.
--   - NO service_role keys, OAuth secrets, or external API credentials.
--   - Preserves all 4 application roles: Guest (anon / no profile row),
--     Citizen, Officer, and Admin.
--   - Original files in /supabase/migrations/ remain completely untouched.
-- ============================================================================

BEGIN;

-- ============================================================================
-- SECTION 1: EXTENSIONS
-- ============================================================================
-- Required for gen_random_uuid() and gen_random_bytes() in tracking IDs.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================================================
-- SECTION 2: PRE-FLIGHT EXISTING-DATABASE CONFLICT CHECK (NON-DESTRUCTIVE)
-- ============================================================================
-- Fails fast with a clear error message (rolling back without changing data)
-- if incompatible tables/column types already exist in the target database.
DO $$
DECLARE
  v_col_type text;
BEGIN
  -- Verify Supabase auth.users exists
  IF to_regclass('auth.users') IS NULL THEN
    RAISE EXCEPTION 'Pre-flight check failed: auth.users table not found. Execute this script inside a Supabase PostgreSQL database.';
  END IF;

  -- Verify storage schema exists
  IF to_regclass('storage.buckets') IS NULL OR to_regclass('storage.objects') IS NULL THEN
    RAISE EXCEPTION 'Pre-flight check failed: Supabase storage tables not found. Ensure Storage is enabled in your Supabase project.';
  END IF;

  -- If public.profiles already exists, ensure core column types match
  IF to_regclass('public.profiles') IS NOT NULL THEN
    SELECT data_type INTO v_col_type
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'id';
    IF v_col_type IS DISTINCT FROM 'uuid' THEN
      RAISE EXCEPTION 'Schema conflict: public.profiles.id exists with type %, expected uuid. Stopping without modifying data.', COALESCE(v_col_type, 'missing');
    END IF;

    SELECT data_type INTO v_col_type
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'role';
    IF v_col_type IS DISTINCT FROM 'text' THEN
      RAISE EXCEPTION 'Schema conflict: public.profiles.role exists with type %, expected text. Stopping without modifying data.', COALESCE(v_col_type, 'missing');
    END IF;
  END IF;

  -- If public.complaints already exists, ensure core column types match
  IF to_regclass('public.complaints') IS NOT NULL THEN
    SELECT data_type INTO v_col_type
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'complaints' AND column_name = 'id';
    IF v_col_type IS DISTINCT FROM 'uuid' THEN
      RAISE EXCEPTION 'Schema conflict: public.complaints.id exists with type %, expected uuid. Stopping without modifying data.', COALESCE(v_col_type, 'missing');
    END IF;

    SELECT data_type INTO v_col_type
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'complaints' AND column_name = 'ward_number';
    IF v_col_type NOT IN ('smallint', 'integer', 'bigint') THEN
      RAISE EXCEPTION 'Schema conflict: public.complaints.ward_number exists with type %, expected smallint. Stopping without modifying data.', COALESCE(v_col_type, 'missing');
    END IF;
  END IF;

  -- If public.departments already exists, ensure name_en exists as text
  IF to_regclass('public.departments') IS NOT NULL THEN
    SELECT data_type INTO v_col_type
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'departments' AND column_name = 'name_en';
    IF v_col_type IS DISTINCT FROM 'text' THEN
      RAISE EXCEPTION 'Schema conflict: public.departments.name_en exists with type %, expected text. Stopping without modifying data.', COALESCE(v_col_type, 'missing');
    END IF;
  END IF;
END;
$$;

-- ============================================================================
-- SECTION 3: SEQUENCES & TRACKING ID GENERATOR
-- ============================================================================
-- Collision-protected human-readable complaint tracking IDs.
-- Format: HB-YYYY-NNNNNXX (sequence + 2 random hex chars), random fallback.
CREATE SEQUENCE IF NOT EXISTS public.complaint_tracking_seq
  START WITH 1001
  INCREMENT BY 1
  NO MAXVALUE
  CACHE 1;

CREATE OR REPLACE FUNCTION public.generate_tracking_id()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_year text := to_char(timezone('UTC', now()), 'YYYY');
  v_seq bigint;
  v_check text;
  v_candidate text;
  v_attempts int := 0;
BEGIN
  LOOP
    v_attempts := v_attempts + 1;
    v_seq := nextval('public.complaint_tracking_seq');
    -- Append 2 hex characters from crypto random bytes to prevent predictable enumeration
    v_check := upper(encode(gen_random_bytes(1), 'hex'));
    v_candidate := format('HB-%s-%s%s', v_year, lpad(v_seq::text, 5, '0'), v_check);

    IF NOT EXISTS (SELECT 1 FROM public.complaints WHERE tracking_id = v_candidate) THEN
      RETURN v_candidate;
    END IF;

    IF v_attempts >= 20 THEN
      RETURN format('HB-%s-%s', v_year, upper(encode(gen_random_bytes(4), 'hex')));
    END IF;
  END LOOP;
END;
$$;

-- ============================================================================
-- SECTION 4: GENERIC UTILITY TRIGGER FUNCTION
-- ============================================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := timezone('UTC', now());
  RETURN NEW;
END;
$$;

-- ============================================================================
-- SECTION 5: TABLES, ADDITIVE UPGRADE COLUMNS, CONSTRAINTS & INDEXES
-- ============================================================================
-- Ordered strictly by foreign-key dependencies.
-- Each table uses CREATE TABLE IF NOT EXISTS for fresh installs, followed by
-- ALTER TABLE ... ADD COLUMN IF NOT EXISTS for safe Phase 3 -> Phase 4 upgrades.

-- ----------------------------------------------------------------------------
-- 5.1 User Profiles (Guests have NO profile row)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL CHECK (char_length(trim(full_name)) BETWEEN 2 AND 120),
  email text NOT NULL UNIQUE CHECK (char_length(trim(email)) BETWEEN 3 AND 254),
  phone text CHECK (phone IS NULL OR char_length(trim(phone)) BETWEEN 7 AND 25),
  avatar_url text CHECK (avatar_url IS NULL OR avatar_url ~* '^https?://'),
  role text NOT NULL DEFAULT 'citizen' CHECK (role IN ('citizen', 'officer', 'admin')),
  account_status text NOT NULL DEFAULT 'active'
    CHECK (account_status IN ('active', 'pending_approval', 'inactive')),
  assigned_ward smallint CHECK (assigned_ward IS NULL OR assigned_ward BETWEEN 1 AND 19),
  department text CHECK (department IS NULL OR char_length(trim(department)) <= 120),
  created_at timestamptz NOT NULL DEFAULT timezone('UTC', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('UTC', now())
);

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS account_status text NOT NULL DEFAULT 'active'
  CHECK (account_status IN ('active', 'pending_approval', 'inactive'));

CREATE INDEX IF NOT EXISTS idx_profiles_role
  ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_assigned_ward
  ON public.profiles(assigned_ward)
  WHERE assigned_ward IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_profiles_role_status
  ON public.profiles(role, account_status);

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5.2 Configurable Operational Departments
--     (NOT a claim of official Butwal Sub-Metropolitan City hierarchy)
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- 5.3 Officer Assignments (restricts Officer scope by ward/department)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.officer_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  officer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  ward_number smallint CHECK (ward_number IS NULL OR ward_number BETWEEN 1 AND 19),
  department text CHECK (department IS NULL OR char_length(trim(department)) <= 120),
  department_id uuid REFERENCES public.departments(id) ON DELETE SET NULL,
  assigned_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('UTC', now()),
  CONSTRAINT officer_assignment_scope_required CHECK (ward_number IS NOT NULL OR department IS NOT NULL)
);

ALTER TABLE public.officer_assignments
  ADD COLUMN IF NOT EXISTS department_id uuid REFERENCES public.departments(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS assigned_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_officer_assignments_unique
  ON public.officer_assignments(officer_id, COALESCE(ward_number, 0), COALESCE(lower(department), ''));
CREATE INDEX IF NOT EXISTS idx_officer_assignments_officer
  ON public.officer_assignments(officer_id);
CREATE INDEX IF NOT EXISTS idx_officer_assignments_ward
  ON public.officer_assignments(ward_number)
  WHERE ward_number IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_officer_assignments_dept
  ON public.officer_assignments(department_id)
  WHERE department_id IS NOT NULL;

-- ----------------------------------------------------------------------------
-- 5.4 Complaints (includes Phase 3 core + Phase 4 assignment/resolution fields)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.complaints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tracking_id text NOT NULL UNIQUE DEFAULT public.generate_tracking_id(),
  citizen_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 6 AND 160),
  description text NOT NULL CHECK (char_length(trim(description)) BETWEEN 15 AND 3000),
  category text NOT NULL CHECK (
    category IN ('roads', 'waste', 'water', 'traffic', 'streetlights', 'drainage', 'infrastructure')
  ),
  ward_number smallint NOT NULL CHECK (ward_number BETWEEN 1 AND 19),
  location_description text NOT NULL CHECK (char_length(trim(location_description)) BETWEEN 3 AND 240),
  latitude double precision CHECK (latitude IS NULL OR latitude BETWEEN 27.55 AND 27.85),
  longitude double precision CHECK (longitude IS NULL OR longitude BETWEEN 83.30 AND 83.60),
  status text NOT NULL DEFAULT 'submitted' CHECK (
    status IN ('submitted', 'under_review', 'assigned', 'in_progress', 'resolved', 'rejected')
  ),
  priority text NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  assigned_officer_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  assigned_department_id uuid REFERENCES public.departments(id) ON DELETE SET NULL,
  assigned_department_name text CHECK (assigned_department_name IS NULL OR char_length(trim(assigned_department_name)) <= 120),
  assigned_at timestamptz,
  assigned_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  assignment_note text CHECK (assignment_note IS NULL OR char_length(trim(assignment_note)) <= 1000),
  resolution_status text NOT NULL DEFAULT 'none'
    CHECK (resolution_status IN ('none', 'pending_verification', 'approved', 'returned')),
  resolution_summary text CHECK (resolution_summary IS NULL OR char_length(trim(resolution_summary)) <= 2000),
  resolution_submitted_at timestamptz,
  resolution_submitted_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  verified_at timestamptz,
  verified_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  verification_note text CHECK (verification_note IS NULL OR char_length(trim(verification_note)) <= 1500),
  rejection_reason text CHECK (rejection_reason IS NULL OR char_length(trim(rejection_reason)) <= 1500),
  is_public boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT timezone('UTC', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('UTC', now())
);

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

CREATE INDEX IF NOT EXISTS idx_complaints_citizen_created
  ON public.complaints(citizen_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_complaints_officer_status
  ON public.complaints(assigned_officer_id, status)
  WHERE assigned_officer_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_complaints_ward_status
  ON public.complaints(ward_number, status);
CREATE INDEX IF NOT EXISTS idx_complaints_status_created
  ON public.complaints(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_complaints_resolution_status
  ON public.complaints(resolution_status)
  WHERE resolution_status = 'pending_verification';
CREATE INDEX IF NOT EXISTS idx_complaints_category_status
  ON public.complaints(category, status);
CREATE INDEX IF NOT EXISTS idx_complaints_created_desc
  ON public.complaints(created_at DESC);

DROP TRIGGER IF EXISTS trg_complaints_updated_at ON public.complaints;
CREATE TRIGGER trg_complaints_updated_at
  BEFORE UPDATE ON public.complaints
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5.5 Complaint Attachments Metadata (files stored in private bucket)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.complaint_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id uuid NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  uploaded_by uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  storage_path text NOT NULL UNIQUE CHECK (char_length(trim(storage_path)) BETWEEN 5 AND 500),
  file_type text NOT NULL CHECK (file_type IN ('image/jpeg', 'image/png', 'image/webp')),
  file_size_bytes integer CHECK (file_size_bytes IS NULL OR (file_size_bytes > 0 AND file_size_bytes <= 5242880)),
  attachment_kind text NOT NULL DEFAULT 'citizen_evidence'
    CHECK (attachment_kind IN ('citizen_evidence', 'resolution_evidence')),
  visible_to_citizen boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('UTC', now())
);

ALTER TABLE public.complaint_attachments
  ADD COLUMN IF NOT EXISTS attachment_kind text NOT NULL DEFAULT 'citizen_evidence'
    CHECK (attachment_kind IN ('citizen_evidence', 'resolution_evidence')),
  ADD COLUMN IF NOT EXISTS visible_to_citizen boolean NOT NULL DEFAULT true;

CREATE INDEX IF NOT EXISTS idx_complaint_attachments_complaint
  ON public.complaint_attachments(complaint_id, created_at ASC);

-- ----------------------------------------------------------------------------
-- 5.6 Complaint Updates (immutable status history & internal/public timeline)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.complaint_updates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id uuid NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  updated_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  previous_status text CHECK (
    previous_status IS NULL OR
    previous_status IN ('submitted', 'under_review', 'assigned', 'in_progress', 'resolved', 'rejected')
  ),
  new_status text NOT NULL CHECK (
    new_status IN ('submitted', 'under_review', 'assigned', 'in_progress', 'resolved', 'rejected')
  ),
  message text NOT NULL CHECK (char_length(trim(message)) BETWEEN 3 AND 1500),
  is_internal boolean NOT NULL DEFAULT false,
  action_type text NOT NULL DEFAULT 'status_update'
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
    )),
  created_at timestamptz NOT NULL DEFAULT timezone('UTC', now())
);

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

CREATE INDEX IF NOT EXISTS idx_complaint_updates_complaint_created
  ON public.complaint_updates(complaint_id, created_at ASC);

-- ----------------------------------------------------------------------------
-- 5.7 Immutable Complaint Assignment History
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- 5.8 Immutable Audit Logs
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  action text NOT NULL CHECK (char_length(trim(action)) BETWEEN 2 AND 100),
  entity_type text NOT NULL CHECK (entity_type IN ('profile', 'complaint', 'officer_assignment', 'department')),
  entity_id uuid NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('UTC', now())
);

-- Safely widen audit_logs_entity_type_check when upgrading an existing Phase 3 DB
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

CREATE INDEX IF NOT EXISTS idx_audit_logs_entity
  ON public.audit_logs(entity_type, entity_id, created_at DESC);

-- ============================================================================
-- SECTION 6: INITIAL REFERENCE DATA (SEED)
-- ============================================================================
-- Only the 7 configurable operational categories defined in migration 000003.
-- NO fake users, officers, complaints, news, notices, or statistics.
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

-- ============================================================================
-- SECTION 7: ROLE & AUTHORIZATION HELPER FUNCTIONS (SECURITY DEFINER)
-- ============================================================================
-- Executed with definer rights to prevent recursive RLS lookups.
-- Phase 4 final versions enforce account_status = 'active' for admin & officer.

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT role = 'admin' AND account_status = 'active' FROM public.profiles WHERE id = auth.uid()),
    false
  );
$$;

CREATE OR REPLACE FUNCTION public.is_officer()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT role = 'officer' AND account_status = 'active' FROM public.profiles WHERE id = auth.uid()),
    false
  );
$$;

CREATE OR REPLACE FUNCTION public.can_access_complaint(p_complaint_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.complaints c
    WHERE c.id = p_complaint_id
      AND (
        c.citizen_id = auth.uid()
        OR (public.is_officer() AND c.assigned_officer_id = auth.uid())
        OR public.is_admin()
      )
  );
$$;

CREATE OR REPLACE FUNCTION public.officer_is_authorized_for_scope(
  p_officer_id uuid,
  p_ward smallint,
  p_department_id uuid,
  p_department_name text
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = p_officer_id
      AND p.role = 'officer'
      AND p.account_status = 'active'
      AND (
        -- Matches profile-level scope
        (p.assigned_ward IS NOT NULL AND p.assigned_ward = p_ward)
        OR (
          p.department IS NOT NULL
          AND p_department_name IS NOT NULL
          AND lower(trim(p.department)) = lower(trim(p_department_name))
        )
        -- Matches multi-scope officer_assignments rows
        OR EXISTS (
          SELECT 1
          FROM public.officer_assignments oa
          WHERE oa.officer_id = p_officer_id
            AND (
              (oa.ward_number IS NOT NULL AND oa.ward_number = p_ward)
              OR (p_department_id IS NOT NULL AND oa.department_id = p_department_id)
              OR (
                oa.department IS NOT NULL
                AND p_department_name IS NOT NULL
                AND lower(trim(oa.department)) = lower(trim(p_department_name))
              )
            )
        )
      )
  );
$$;

-- ============================================================================
-- SECTION 8: SECURITY & LIFECYCLE TRIGGER FUNCTIONS + TRIGGERS
-- ============================================================================

-- 8.1 Auto-create profile on auth.users signup (ALWAYS forces role = 'citizen')
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name text;
  v_avatar text;
BEGIN
  v_name := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'name'), ''),
    split_part(COALESCE(NEW.email, 'citizen@example.local'), '@', 1)
  );
  v_name := left(v_name, 120);
  IF char_length(v_name) < 2 THEN
    v_name := 'Citizen';
  END IF;

  v_avatar := NULLIF(trim(NEW.raw_user_meta_data ->> 'avatar_url'), '');
  IF v_avatar IS NOT NULL AND v_avatar !~* '^https?://' THEN
    v_avatar := NULL;
  END IF;

  INSERT INTO public.profiles (id, full_name, email, avatar_url, role)
  VALUES (NEW.id, v_name, COALESCE(NEW.email, NEW.id::text || '@no-email.local'), v_avatar, 'citizen')
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 8.2 Guard profile mutations (prevents self-promotion & audits role/status changes)
CREATE OR REPLACE FUNCTION public.guard_profile_updates()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor_is_admin boolean;
BEGIN
  IF auth.uid() IS NULL THEN
    IF NEW.role IS DISTINCT FROM OLD.role OR NEW.account_status IS DISTINCT FROM OLD.account_status THEN
      INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
      VALUES (
        NULL,
        'profile_access_changed',
        'profile',
        NEW.id,
        jsonb_build_object(
          'previous_role', OLD.role,
          'new_role', NEW.role,
          'previous_status', OLD.account_status,
          'new_status', NEW.account_status,
          'source', 'sql_admin'
        )
      );
    END IF;
    RETURN NEW;
  END IF;

  v_actor_is_admin := public.is_admin();

  IF NOT v_actor_is_admin THEN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'Unauthorized: role cannot be changed by user';
    END IF;
    IF NEW.account_status IS DISTINCT FROM OLD.account_status THEN
      RAISE EXCEPTION 'Unauthorized: account status cannot be changed by user';
    END IF;
    IF NEW.email IS DISTINCT FROM OLD.email THEN
      RAISE EXCEPTION 'Unauthorized: email cannot be changed directly';
    END IF;
    IF NEW.assigned_ward IS DISTINCT FROM OLD.assigned_ward THEN
      RAISE EXCEPTION 'Unauthorized: assigned ward cannot be changed by user';
    END IF;
    IF NEW.department IS DISTINCT FROM OLD.department THEN
      RAISE EXCEPTION 'Unauthorized: department cannot be changed by user';
    END IF;
  ELSIF NEW.role IS DISTINCT FROM OLD.role OR NEW.account_status IS DISTINCT FROM OLD.account_status THEN
    INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
    VALUES (
      auth.uid(),
      CASE WHEN NEW.role IS DISTINCT FROM OLD.role THEN 'role_changed' ELSE 'officer_status_changed' END,
      'profile',
      NEW.id,
      jsonb_build_object(
        'previous_role', OLD.role,
        'new_role', NEW.role,
        'previous_status', OLD.account_status,
        'new_status', NEW.account_status
      )
    );
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_guard_updates ON public.profiles;
CREATE TRIGGER trg_profiles_guard_updates
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_profile_updates();

-- 8.3 Guard complaint mutations (immutable keys, blocks Officer self-resolve)
CREATE OR REPLACE FUNCTION public.guard_complaint_mutations()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor_role text;
  v_actor_status text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF auth.uid() IS NOT NULL THEN
      SELECT role, account_status INTO v_actor_role, v_actor_status
      FROM public.profiles WHERE id = auth.uid();

      IF v_actor_status IS DISTINCT FROM 'active' THEN
        RAISE EXCEPTION 'Unauthorized: account is not active';
      END IF;
      IF NEW.citizen_id IS DISTINCT FROM auth.uid() AND v_actor_role IS DISTINCT FROM 'admin' THEN
        RAISE EXCEPTION 'Unauthorized: cannot file complaint on behalf of another user';
      END IF;
      IF v_actor_role IS DISTINCT FROM 'admin' THEN
        NEW.status := 'submitted';
        NEW.priority := 'normal';
        NEW.assigned_officer_id := NULL;
        NEW.assigned_department_id := NULL;
        NEW.assigned_department_name := NULL;
        NEW.assigned_at := NULL;
        NEW.assigned_by := NULL;
        NEW.assignment_note := NULL;
        NEW.resolution_status := 'none';
        NEW.is_public := false;
      END IF;
    END IF;
    NEW.tracking_id := public.generate_tracking_id();
    RETURN NEW;
  END IF;

  -- Immutable identity columns
  IF NEW.tracking_id IS DISTINCT FROM OLD.tracking_id THEN
    RAISE EXCEPTION 'Tracking ID is immutable';
  END IF;
  IF NEW.citizen_id IS DISTINCT FROM OLD.citizen_id THEN
    RAISE EXCEPTION 'Complaint owner is immutable';
  END IF;
  IF NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Submission timestamp is immutable';
  END IF;

  IF auth.uid() IS NOT NULL THEN
    SELECT role, account_status INTO v_actor_role, v_actor_status
    FROM public.profiles WHERE id = auth.uid();

    IF v_actor_status IS DISTINCT FROM 'active' THEN
      RAISE EXCEPTION 'Unauthorized: account is inactive';
    END IF;

    IF v_actor_role = 'citizen' THEN
      RAISE EXCEPTION 'Unauthorized: citizens cannot modify complaint status or metadata';
    ELSIF v_actor_role = 'officer' THEN
      IF OLD.assigned_officer_id IS DISTINCT FROM auth.uid() THEN
        RAISE EXCEPTION 'Unauthorized: officer is not assigned to this complaint';
      END IF;
      IF NEW.assigned_officer_id IS DISTINCT FROM OLD.assigned_officer_id THEN
        RAISE EXCEPTION 'Unauthorized: only admins can reassign complaints';
      END IF;
      IF NEW.status IN ('resolved', 'rejected', 'assigned') AND NEW.status IS DISTINCT FROM OLD.status THEN
        RAISE EXCEPTION 'Unauthorized: officers cannot directly resolve, reject, or reassign complaints';
      END IF;
      IF NEW.resolution_status = 'approved' AND OLD.resolution_status IS DISTINCT FROM 'approved' THEN
        RAISE EXCEPTION 'Unauthorized: only admins can approve final resolutions';
      END IF;
      IF NEW.is_public IS DISTINCT FROM OLD.is_public THEN
        RAISE EXCEPTION 'Unauthorized: only admins can change public visibility';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_complaints_guard_mutations ON public.complaints;
CREATE TRIGGER trg_complaints_guard_mutations
  BEFORE INSERT OR UPDATE ON public.complaints
  FOR EACH ROW EXECUTE FUNCTION public.guard_complaint_mutations();

-- 8.4 Automatic complaint lifecycle logging (skipped when RPC logs explicitly)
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

DROP TRIGGER IF EXISTS trg_complaints_lifecycle ON public.complaints;
CREATE TRIGGER trg_complaints_lifecycle
  AFTER INSERT OR UPDATE ON public.complaints
  FOR EACH ROW EXECUTE FUNCTION public.log_complaint_lifecycle();

-- ============================================================================
-- SECTION 9: ROW LEVEL SECURITY (RLS) ACTIVATION & EFFECTIVE POLICIES
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.officer_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_assignment_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 9.1 PROFILES
DROP POLICY IF EXISTS "profiles_select_self_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_self_or_admin"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "profiles_update_self_safe_fields" ON public.profiles;
CREATE POLICY "profiles_update_self_safe_fields"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid() OR public.is_admin())
  WITH CHECK (id = auth.uid() OR public.is_admin());

-- Direct client INSERT/DELETE on profiles is intentionally blocked.
-- Profile rows are created solely by on_auth_user_created forcing role = 'citizen'.

-- 9.2 DEPARTMENTS
DROP POLICY IF EXISTS "departments_select_authenticated" ON public.departments;
CREATE POLICY "departments_select_authenticated"
  ON public.departments FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "departments_admin_write" ON public.departments;
CREATE POLICY "departments_admin_write"
  ON public.departments FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 9.3 OFFICER ASSIGNMENTS
DROP POLICY IF EXISTS "officer_assignments_select_self_or_admin" ON public.officer_assignments;
CREATE POLICY "officer_assignments_select_self_or_admin"
  ON public.officer_assignments FOR SELECT
  TO authenticated
  USING (officer_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "officer_assignments_admin_insert" ON public.officer_assignments;
CREATE POLICY "officer_assignments_admin_insert"
  ON public.officer_assignments FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "officer_assignments_admin_update" ON public.officer_assignments;
CREATE POLICY "officer_assignments_admin_update"
  ON public.officer_assignments FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "officer_assignments_admin_delete" ON public.officer_assignments;
CREATE POLICY "officer_assignments_admin_delete"
  ON public.officer_assignments FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 9.4 COMPLAINTS
DROP POLICY IF EXISTS "complaints_select_public_approved" ON public.complaints;
CREATE POLICY "complaints_select_public_approved"
  ON public.complaints FOR SELECT
  TO anon
  USING (is_public = true);

DROP POLICY IF EXISTS "complaints_select_authorized" ON public.complaints;
CREATE POLICY "complaints_select_authorized"
  ON public.complaints FOR SELECT
  TO authenticated
  USING (
    citizen_id = auth.uid()
    OR (public.is_officer() AND assigned_officer_id = auth.uid())
    OR public.is_admin()
    OR is_public = true
  );

DROP POLICY IF EXISTS "complaints_insert_owner" ON public.complaints;
CREATE POLICY "complaints_insert_owner"
  ON public.complaints FOR INSERT
  TO authenticated
  WITH CHECK (
    citizen_id = auth.uid()
    AND public.current_user_role() IN ('citizen', 'admin')
  );

DROP POLICY IF EXISTS "complaints_update_officer_or_admin" ON public.complaints;
CREATE POLICY "complaints_update_officer_or_admin"
  ON public.complaints FOR UPDATE
  TO authenticated
  USING (
    public.is_admin()
    OR (public.is_officer() AND assigned_officer_id = auth.uid())
  )
  WITH CHECK (
    public.is_admin()
    OR (public.is_officer() AND assigned_officer_id = auth.uid())
  );

DROP POLICY IF EXISTS "complaints_delete_admin_only" ON public.complaints;
CREATE POLICY "complaints_delete_admin_only"
  ON public.complaints FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 9.5 COMPLAINT ATTACHMENTS (Citizens only see own uploads or visible_to_citizen = true)
DROP POLICY IF EXISTS "attachments_select_authorized" ON public.complaint_attachments;
CREATE POLICY "attachments_select_authorized"
  ON public.complaint_attachments FOR SELECT
  TO authenticated
  USING (
    public.is_admin()
    OR uploaded_by = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.complaints c
      WHERE c.id = complaint_id
        AND (
          (public.is_officer() AND c.assigned_officer_id = auth.uid())
          OR (c.citizen_id = auth.uid() AND visible_to_citizen = true)
        )
    )
  );

-- Drop both legacy Phase 3 policy name and Phase 4 name cleanly
DROP POLICY IF EXISTS "attachments_insert_owner_or_admin" ON public.complaint_attachments;
DROP POLICY IF EXISTS "attachments_insert_authorized" ON public.complaint_attachments;
CREATE POLICY "attachments_insert_authorized"
  ON public.complaint_attachments FOR INSERT
  TO authenticated
  WITH CHECK (
    uploaded_by = auth.uid()
    AND (
      public.is_admin()
      OR EXISTS (
        SELECT 1 FROM public.complaints c
        WHERE c.id = complaint_id
          AND (
            (c.citizen_id = auth.uid() AND attachment_kind = 'citizen_evidence')
            OR (
              public.is_officer()
              AND c.assigned_officer_id = auth.uid()
              AND attachment_kind = 'resolution_evidence'
              AND visible_to_citizen = false
            )
          )
      )
    )
  );

DROP POLICY IF EXISTS "attachments_delete_admin_only" ON public.complaint_attachments;
CREATE POLICY "attachments_delete_admin_only"
  ON public.complaint_attachments FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 9.6 COMPLAINT UPDATES (Immutable timeline; Citizens NEVER read internal notes)
DROP POLICY IF EXISTS "updates_select_authorized" ON public.complaint_updates;
CREATE POLICY "updates_select_authorized"
  ON public.complaint_updates FOR SELECT
  TO authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.complaints c
      WHERE c.id = complaint_id
        AND (
          (public.is_officer() AND c.assigned_officer_id = auth.uid())
          OR (c.citizen_id = auth.uid() AND is_internal = false)
        )
    )
  );

DROP POLICY IF EXISTS "updates_insert_officer_or_admin" ON public.complaint_updates;
CREATE POLICY "updates_insert_officer_or_admin"
  ON public.complaint_updates FOR INSERT
  TO authenticated
  WITH CHECK (
    updated_by = auth.uid()
    AND (
      public.is_admin()
      OR EXISTS (
        SELECT 1 FROM public.complaints c
        WHERE c.id = complaint_id
          AND public.is_officer()
          AND c.assigned_officer_id = auth.uid()
      )
    )
  );

-- 9.7 COMPLAINT ASSIGNMENT HISTORY (Immutable; Admin & newly assigned Officer read)
DROP POLICY IF EXISTS "assignment_history_select_authorized" ON public.complaint_assignment_history;
CREATE POLICY "assignment_history_select_authorized"
  ON public.complaint_assignment_history FOR SELECT
  TO authenticated
  USING (
    public.is_admin()
    OR (public.is_officer() AND new_officer_id = auth.uid())
  );

-- 9.8 AUDIT LOGS (Admin read-only; inserts via triggers & SECURITY DEFINER RPCs)
DROP POLICY IF EXISTS "audit_logs_select_admin_only" ON public.audit_logs;
CREATE POLICY "audit_logs_select_admin_only"
  ON public.audit_logs FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- ============================================================================
-- SECTION 10: PUBLIC-SAFE & CITIZEN-SAFE VIEWS
-- ============================================================================
-- Public view strips citizen_id, internal notes, and officer identifiers.
CREATE OR REPLACE VIEW public.public_complaints_summary AS
SELECT
  tracking_id,
  title,
  category,
  ward_number,
  location_description,
  latitude,
  longitude,
  status,
  created_at,
  updated_at
FROM public.complaints
WHERE is_public = true;

GRANT SELECT ON public.public_complaints_summary TO anon, authenticated;

-- Citizen view exposes only the signed-in citizen's own complaints and hides
-- internal notes, assignment notes, officer IDs, and unapproved resolution text.
CREATE OR REPLACE VIEW public.citizen_complaints_view AS
SELECT
  id,
  tracking_id,
  citizen_id,
  title,
  description,
  category,
  ward_number,
  location_description,
  latitude,
  longitude,
  status,
  priority,
  assigned_department_name,
  resolution_status,
  CASE WHEN resolution_status = 'approved' THEN resolution_summary ELSE NULL END AS resolution_summary,
  CASE WHEN status = 'rejected' THEN rejection_reason ELSE NULL END AS rejection_reason,
  created_at,
  updated_at
FROM public.complaints
WHERE citizen_id = auth.uid();

GRANT SELECT ON public.citizen_complaints_view TO authenticated;

-- ============================================================================
-- SECTION 11: PRIVATE STORAGE BUCKET & STORAGE ACCESS POLICIES
-- ============================================================================
-- Path convention: <uploader_uid>/<complaint_uuid>/<uuid>.<ext>
-- Bucket is PRIVATE (public = false); images served via short-lived signed URLs.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'complaint-attachments',
  'complaint-attachments',
  false,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- Drop legacy Phase 3 policy name and Phase 4 policy names cleanly
DROP POLICY IF EXISTS "storage_attachments_insert_owner" ON storage.objects;
DROP POLICY IF EXISTS "storage_attachments_insert_authorized" ON storage.objects;
CREATE POLICY "storage_attachments_insert_authorized"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'complaint-attachments'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND EXISTS (
      SELECT 1 FROM public.complaints c
      WHERE c.id::text = (storage.foldername(name))[2]
        AND (
          c.citizen_id = auth.uid()
          OR (public.is_officer() AND c.assigned_officer_id = auth.uid())
          OR public.is_admin()
        )
    )
  );

DROP POLICY IF EXISTS "storage_attachments_select_authorized" ON storage.objects;
CREATE POLICY "storage_attachments_select_authorized"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'complaint-attachments'
    AND (
      public.is_admin()
      OR (storage.foldername(name))[1] = auth.uid()::text
      OR EXISTS (
        SELECT 1 FROM public.complaints c
        WHERE c.id::text = (storage.foldername(name))[2]
          AND public.is_officer()
          AND c.assigned_officer_id = auth.uid()
      )
      OR EXISTS (
        SELECT 1
        FROM public.complaint_attachments ca
        JOIN public.complaints c ON c.id = ca.complaint_id
        WHERE ca.storage_path = name
          AND c.citizen_id = auth.uid()
          AND ca.visible_to_citizen = true
      )
    )
  );

DROP POLICY IF EXISTS "storage_attachments_delete_admin" ON storage.objects;
CREATE POLICY "storage_attachments_delete_admin"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'complaint-attachments'
    AND public.is_admin()
  );

-- ============================================================================
-- SECTION 12: CONTROLLED RPC FUNCTIONS (SECURITY DEFINER) & GRANTS
-- ============================================================================

-- 12.1 Admin: Citywide Dashboard Metrics
CREATE OR REPLACE FUNCTION public.get_admin_dashboard_metrics()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_result jsonb;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin access required';
  END IF;

  SELECT jsonb_build_object(
    'total', count(*),
    'submitted', count(*) FILTER (WHERE status = 'submitted'),
    'under_review', count(*) FILTER (WHERE status = 'under_review'),
    'assigned', count(*) FILTER (WHERE status = 'assigned'),
    'in_progress', count(*) FILTER (WHERE status = 'in_progress'),
    'resolved', count(*) FILTER (WHERE status = 'resolved'),
    'rejected', count(*) FILTER (WHERE status = 'rejected'),
    'awaiting_assignment', count(*) FILTER (WHERE assigned_officer_id IS NULL AND status IN ('submitted', 'under_review')),
    'pending_verification', count(*) FILTER (WHERE resolution_status = 'pending_verification'),
    'by_category', COALESCE((
      SELECT jsonb_object_agg(category, cnt)
      FROM (SELECT category, count(*) AS cnt FROM public.complaints GROUP BY category) c
    ), '{}'::jsonb),
    'by_ward', COALESCE((
      SELECT jsonb_object_agg(ward_number::text, cnt)
      FROM (SELECT ward_number, count(*) AS cnt FROM public.complaints GROUP BY ward_number ORDER BY ward_number) w
    ), '{}'::jsonb)
  ) INTO v_result
  FROM public.complaints;

  RETURN v_result;
END;
$$;

-- 12.2 Officer: Strictly Assigned Dashboard Metrics
CREATE OR REPLACE FUNCTION public.get_officer_dashboard_metrics()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_result jsonb;
BEGIN
  IF NOT public.is_officer() THEN
    RAISE EXCEPTION 'Unauthorized: active officer access required';
  END IF;

  SELECT jsonb_build_object(
    'total', count(*),
    'assigned', count(*) FILTER (WHERE status = 'assigned'),
    'under_review', count(*) FILTER (WHERE status = 'under_review'),
    'in_progress', count(*) FILTER (WHERE status = 'in_progress' AND resolution_status <> 'pending_verification'),
    'pending_verification', count(*) FILTER (WHERE resolution_status = 'pending_verification'),
    'resolved', count(*) FILTER (WHERE status = 'resolved')
  ) INTO v_result
  FROM public.complaints
  WHERE assigned_officer_id = auth.uid();

  RETURN v_result;
END;
$$;

-- 12.3 Admin: Assign or Reassign Complaint to an Active, Authorized Officer
CREATE OR REPLACE FUNCTION public.admin_assign_complaint(
  p_complaint_id uuid,
  p_officer_id uuid,
  p_department_id uuid DEFAULT NULL,
  p_note text DEFAULT NULL
)
RETURNS public.complaints
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_complaint public.complaints;
  v_officer public.profiles;
  v_dept public.departments;
  v_prev_officer uuid;
  v_prev_status text;
  v_is_reassign boolean;
  v_clean_note text := NULLIF(left(trim(COALESCE(p_note, '')), 1000), '');
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin access required';
  END IF;

  SELECT * INTO v_complaint FROM public.complaints WHERE id = p_complaint_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Complaint not found';
  END IF;

  SELECT * INTO v_officer FROM public.profiles WHERE id = p_officer_id;
  IF NOT FOUND OR v_officer.role <> 'officer' THEN
    RAISE EXCEPTION 'Target user is not an Officer';
  END IF;
  IF v_officer.account_status <> 'active' THEN
    RAISE EXCEPTION 'Cannot assign complaint to an inactive or pending Officer';
  END IF;

  IF p_department_id IS NOT NULL THEN
    SELECT * INTO v_dept FROM public.departments WHERE id = p_department_id AND is_active = true;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Selected department is not active';
    END IF;
  END IF;

  IF NOT public.officer_is_authorized_for_scope(
    p_officer_id,
    v_complaint.ward_number,
    v_dept.id,
    v_dept.name_en
  ) THEN
    RAISE EXCEPTION 'Officer is not authorized for this ward or department';
  END IF;

  v_prev_officer := v_complaint.assigned_officer_id;
  v_prev_status := v_complaint.status;
  v_is_reassign := v_prev_officer IS NOT NULL;

  PERFORM set_config('app.skip_lifecycle_update_log', 'on', true);

  UPDATE public.complaints
  SET assigned_officer_id = p_officer_id,
      assigned_department_id = COALESCE(v_dept.id, assigned_department_id),
      assigned_department_name = COALESCE(v_dept.name_en, v_officer.department, assigned_department_name),
      assigned_at = timezone('UTC', now()),
      assigned_by = auth.uid(),
      assignment_note = v_clean_note,
      status = CASE WHEN status IN ('submitted', 'under_review', 'assigned') THEN 'assigned' ELSE status END
  WHERE id = p_complaint_id
  RETURNING * INTO v_complaint;

  PERFORM set_config('app.skip_lifecycle_update_log', 'off', true);

  INSERT INTO public.complaint_assignment_history (
    complaint_id, previous_officer_id, new_officer_id, department_id, department_name, ward_number, note, assigned_by
  ) VALUES (
    p_complaint_id, v_prev_officer, p_officer_id, v_dept.id, COALESCE(v_dept.name_en, v_officer.department),
    v_complaint.ward_number, v_clean_note, auth.uid()
  );

  -- Public-safe timeline entry (no private officer contact info or internal note)
  INSERT INTO public.complaint_updates (complaint_id, updated_by, previous_status, new_status, message, is_internal, action_type)
  VALUES (
    p_complaint_id,
    auth.uid(),
    v_prev_status,
    v_complaint.status,
    CASE
      WHEN v_is_reassign THEN 'Complaint reassigned for review under ' || COALESCE(v_dept.name_en, v_officer.department, 'field operations') || '.'
      ELSE 'Complaint assigned for follow-up under ' || COALESCE(v_dept.name_en, v_officer.department, 'field operations') || '.'
    END,
    false,
    CASE WHEN v_is_reassign THEN 'reassignment' ELSE 'assignment' END
  );

  IF v_clean_note IS NOT NULL THEN
    INSERT INTO public.complaint_updates (complaint_id, updated_by, previous_status, new_status, message, is_internal, action_type)
    VALUES (p_complaint_id, auth.uid(), v_complaint.status, v_complaint.status, v_clean_note, true, 'admin_note');
  END IF;

  INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  VALUES (
    auth.uid(),
    CASE WHEN v_is_reassign THEN 'complaint_reassigned' ELSE 'complaint_assigned' END,
    'complaint',
    p_complaint_id,
    jsonb_build_object(
      'previous_officer_id', v_prev_officer,
      'new_officer_id', p_officer_id,
      'department', COALESCE(v_dept.name_en, v_officer.department),
      'ward_number', v_complaint.ward_number
    )
  );

  RETURN v_complaint;
END;
$$;

-- 12.4 Admin: Update Status (including Reject with Reason & Admin Notes)
CREATE OR REPLACE FUNCTION public.admin_update_complaint_status(
  p_complaint_id uuid,
  p_new_status text,
  p_reason text DEFAULT NULL,
  p_is_internal boolean DEFAULT false
)
RETURNS public.complaints
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_complaint public.complaints;
  v_prev_status text;
  v_clean_reason text := NULLIF(left(trim(COALESCE(p_reason, '')), 1500), '');
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin access required';
  END IF;

  IF p_new_status NOT IN ('submitted', 'under_review', 'assigned', 'in_progress', 'resolved', 'rejected') THEN
    RAISE EXCEPTION 'Invalid status';
  END IF;

  SELECT * INTO v_complaint FROM public.complaints WHERE id = p_complaint_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Complaint not found';
  END IF;

  v_prev_status := v_complaint.status;

  IF p_new_status = 'rejected' AND v_clean_reason IS NULL THEN
    RAISE EXCEPTION 'A documented reason is required when rejecting a complaint';
  END IF;

  IF p_new_status = 'assigned' AND v_complaint.assigned_officer_id IS NULL THEN
    RAISE EXCEPTION 'Use assignment action to select an Officer before setting Assigned';
  END IF;

  PERFORM set_config('app.skip_lifecycle_update_log', 'on', true);

  UPDATE public.complaints
  SET status = p_new_status,
      rejection_reason = CASE WHEN p_new_status = 'rejected' THEN v_clean_reason ELSE rejection_reason END,
      resolution_status = CASE
        WHEN p_new_status = 'resolved' THEN 'approved'
        WHEN p_new_status = 'in_progress' AND resolution_status = 'pending_verification' THEN 'returned'
        ELSE resolution_status
      END,
      verified_at = CASE WHEN p_new_status = 'resolved' THEN timezone('UTC', now()) ELSE verified_at END,
      verified_by = CASE WHEN p_new_status = 'resolved' THEN auth.uid() ELSE verified_by END,
      verification_note = CASE WHEN p_new_status = 'resolved' THEN v_clean_reason ELSE verification_note END
  WHERE id = p_complaint_id
  RETURNING * INTO v_complaint;

  PERFORM set_config('app.skip_lifecycle_update_log', 'off', true);

  INSERT INTO public.complaint_updates (complaint_id, updated_by, previous_status, new_status, message, is_internal, action_type)
  VALUES (
    p_complaint_id,
    auth.uid(),
    v_prev_status,
    p_new_status,
    COALESCE(v_clean_reason, 'Status updated from ' || replace(v_prev_status, '_', ' ') || ' to ' || replace(p_new_status, '_', ' ') || '.'),
    CASE WHEN p_new_status = 'rejected' THEN false ELSE COALESCE(p_is_internal, false) END,
    CASE WHEN p_new_status = 'rejected' THEN 'rejection' ELSE 'status_update' END
  );

  INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  VALUES (
    auth.uid(),
    CASE WHEN p_new_status = 'rejected' THEN 'complaint_rejected' ELSE 'complaint_status_changed' END,
    'complaint',
    p_complaint_id,
    jsonb_build_object('previous_status', v_prev_status, 'new_status', p_new_status, 'reason', v_clean_reason)
  );

  RETURN v_complaint;
END;
$$;

-- 12.5 Admin: Approve or Return Officer Resolution Submission
CREATE OR REPLACE FUNCTION public.admin_verify_resolution(
  p_complaint_id uuid,
  p_decision text,
  p_note text DEFAULT NULL,
  p_expose_evidence boolean DEFAULT true
)
RETURNS public.complaints
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_complaint public.complaints;
  v_clean_note text := NULLIF(left(trim(COALESCE(p_note, '')), 1500), '');
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin access required';
  END IF;
  IF p_decision NOT IN ('approve', 'return') THEN
    RAISE EXCEPTION 'Decision must be approve or return';
  END IF;

  SELECT * INTO v_complaint FROM public.complaints WHERE id = p_complaint_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Complaint not found';
  END IF;
  IF v_complaint.resolution_status <> 'pending_verification' THEN
    RAISE EXCEPTION 'Complaint does not have a resolution awaiting verification';
  END IF;
  IF p_decision = 'return' AND v_clean_note IS NULL THEN
    RAISE EXCEPTION 'A reason is required when returning a resolution for further work';
  END IF;

  PERFORM set_config('app.skip_lifecycle_update_log', 'on', true);

  IF p_decision = 'approve' THEN
    UPDATE public.complaints
    SET status = 'resolved',
        resolution_status = 'approved',
        verified_at = timezone('UTC', now()),
        verified_by = auth.uid(),
        verification_note = v_clean_note
    WHERE id = p_complaint_id
    RETURNING * INTO v_complaint;

    IF COALESCE(p_expose_evidence, false) THEN
      UPDATE public.complaint_attachments
      SET visible_to_citizen = true
      WHERE complaint_id = p_complaint_id
        AND attachment_kind = 'resolution_evidence';
    END IF;

    INSERT INTO public.complaint_updates (complaint_id, updated_by, previous_status, new_status, message, is_internal, action_type)
    VALUES (
      p_complaint_id,
      auth.uid(),
      'in_progress',
      'resolved',
      COALESCE(v_clean_note, 'Resolution verified and complaint marked Resolved.'),
      false,
      'resolution_approved'
    );

    INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
    VALUES (
      auth.uid(),
      'resolution_approved',
      'complaint',
      p_complaint_id,
      jsonb_build_object('expose_evidence', COALESCE(p_expose_evidence, false))
    );
  ELSE
    UPDATE public.complaints
    SET status = 'in_progress',
        resolution_status = 'returned',
        verified_at = timezone('UTC', now()),
        verified_by = auth.uid(),
        verification_note = v_clean_note
    WHERE id = p_complaint_id
    RETURNING * INTO v_complaint;

    -- Internal feedback stays hidden from citizen; citizen sees status remains In Progress
    INSERT INTO public.complaint_updates (complaint_id, updated_by, previous_status, new_status, message, is_internal, action_type)
    VALUES (
      p_complaint_id,
      auth.uid(),
      'in_progress',
      'in_progress',
      v_clean_note,
      true,
      'resolution_returned'
    );

    INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
    VALUES (
      auth.uid(),
      'resolution_returned',
      'complaint',
      p_complaint_id,
      jsonb_build_object('reason', v_clean_note)
    );
  END IF;

  PERFORM set_config('app.skip_lifecycle_update_log', 'off', true);

  RETURN v_complaint;
END;
$$;

-- 12.6 Officer: Add Progress Note & Allowed Status Transition
CREATE OR REPLACE FUNCTION public.officer_update_progress(
  p_complaint_id uuid,
  p_new_status text,
  p_message text,
  p_is_internal boolean DEFAULT false
)
RETURNS public.complaints
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_complaint public.complaints;
  v_prev_status text;
  v_clean_msg text := NULLIF(left(trim(COALESCE(p_message, '')), 1500), '');
BEGIN
  IF NOT public.is_officer() THEN
    RAISE EXCEPTION 'Unauthorized: active officer access required';
  END IF;
  IF v_clean_msg IS NULL OR char_length(v_clean_msg) < 5 THEN
    RAISE EXCEPTION 'Please enter a progress update of at least 5 characters';
  END IF;
  IF p_new_status NOT IN ('assigned', 'under_review', 'in_progress') THEN
    RAISE EXCEPTION 'Unauthorized: officers can only set Under Review or In Progress';
  END IF;

  SELECT * INTO v_complaint FROM public.complaints WHERE id = p_complaint_id FOR UPDATE;
  IF NOT FOUND OR v_complaint.assigned_officer_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized: complaint is not assigned to you';
  END IF;
  IF v_complaint.status IN ('resolved', 'rejected') THEN
    RAISE EXCEPTION 'Closed complaints cannot be modified by officer';
  END IF;

  v_prev_status := v_complaint.status;
  PERFORM set_config('app.skip_lifecycle_update_log', 'on', true);

  UPDATE public.complaints
  SET status = p_new_status
  WHERE id = p_complaint_id
  RETURNING * INTO v_complaint;

  PERFORM set_config('app.skip_lifecycle_update_log', 'off', true);

  INSERT INTO public.complaint_updates (complaint_id, updated_by, previous_status, new_status, message, is_internal, action_type)
  VALUES (
    p_complaint_id,
    auth.uid(),
    v_prev_status,
    p_new_status,
    v_clean_msg,
    COALESCE(p_is_internal, false),
    'progress_note'
  );

  INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  VALUES (
    auth.uid(),
    'officer_progress_update',
    'complaint',
    p_complaint_id,
    jsonb_build_object('previous_status', v_prev_status, 'new_status', p_new_status, 'is_internal', COALESCE(p_is_internal, false))
  );

  RETURN v_complaint;
END;
$$;

-- 12.7 Officer: Submit Resolution for Admin Verification (NEVER self-resolves)
CREATE OR REPLACE FUNCTION public.officer_submit_resolution(
  p_complaint_id uuid,
  p_summary text
)
RETURNS public.complaints
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_complaint public.complaints;
  v_prev_status text;
  v_clean_summary text := NULLIF(left(trim(COALESCE(p_summary, '')), 2000), '');
BEGIN
  IF NOT public.is_officer() THEN
    RAISE EXCEPTION 'Unauthorized: active officer access required';
  END IF;
  IF v_clean_summary IS NULL OR char_length(v_clean_summary) < 10 THEN
    RAISE EXCEPTION 'Resolution summary must be at least 10 characters';
  END IF;

  SELECT * INTO v_complaint FROM public.complaints WHERE id = p_complaint_id FOR UPDATE;
  IF NOT FOUND OR v_complaint.assigned_officer_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized: complaint is not assigned to you';
  END IF;
  IF v_complaint.status IN ('resolved', 'rejected') THEN
    RAISE EXCEPTION 'Complaint is already closed';
  END IF;

  v_prev_status := v_complaint.status;
  PERFORM set_config('app.skip_lifecycle_update_log', 'on', true);

  UPDATE public.complaints
  SET status = 'in_progress',
      resolution_status = 'pending_verification',
      resolution_summary = v_clean_summary,
      resolution_submitted_at = timezone('UTC', now()),
      resolution_submitted_by = auth.uid()
  WHERE id = p_complaint_id
  RETURNING * INTO v_complaint;

  PERFORM set_config('app.skip_lifecycle_update_log', 'off', true);

  INSERT INTO public.complaint_updates (complaint_id, updated_by, previous_status, new_status, message, is_internal, action_type)
  VALUES (
    p_complaint_id,
    auth.uid(),
    v_prev_status,
    'in_progress',
    'Resolution submitted for admin verification: ' || v_clean_summary,
    true,
    'resolution_submitted'
  );

  INSERT INTO public.complaint_updates (complaint_id, updated_by, previous_status, new_status, message, is_internal, action_type)
  VALUES (
    p_complaint_id,
    auth.uid(),
    v_prev_status,
    'in_progress',
    'Field work completed and submitted for final verification review.',
    false,
    'resolution_submitted'
  );

  INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  VALUES (
    auth.uid(),
    'resolution_submitted',
    'complaint',
    p_complaint_id,
    jsonb_build_object('submitted_by', auth.uid())
  );

  RETURN v_complaint;
END;
$$;

-- 12.8 Admin: Manage Officer Account Status & Scope Assignments
CREATE OR REPLACE FUNCTION public.admin_update_officer_account(
  p_officer_id uuid,
  p_account_status text,
  p_assigned_ward smallint DEFAULT NULL,
  p_department text DEFAULT NULL
)
RETURNS public.profiles
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile public.profiles;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin access required';
  END IF;
  IF p_account_status NOT IN ('active', 'pending_approval', 'inactive') THEN
    RAISE EXCEPTION 'Invalid account status';
  END IF;

  SELECT * INTO v_profile FROM public.profiles WHERE id = p_officer_id;
  IF NOT FOUND OR v_profile.role <> 'officer' THEN
    RAISE EXCEPTION 'Target account is not an Officer';
  END IF;

  UPDATE public.profiles
  SET account_status = p_account_status,
      assigned_ward = p_assigned_ward,
      department = NULLIF(left(trim(COALESCE(p_department, '')), 120), '')
  WHERE id = p_officer_id
  RETURNING * INTO v_profile;

  RETURN v_profile;
END;
$$;

-- 12.9 Admin: Promote an Existing Registered Account to Officer
CREATE OR REPLACE FUNCTION public.admin_promote_user_to_officer(
  p_email text,
  p_assigned_ward smallint DEFAULT NULL,
  p_department text DEFAULT NULL
)
RETURNS public.profiles
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile public.profiles;
  v_clean_email text := lower(trim(COALESCE(p_email, '')));
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin access required';
  END IF;

  SELECT * INTO v_profile FROM public.profiles WHERE lower(email) = v_clean_email;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'No registered account found with that email. Invite the user via Supabase Auth first.';
  END IF;
  IF v_profile.role = 'admin' THEN
    RAISE EXCEPTION 'Cannot demote an Admin account through Officer management';
  END IF;

  UPDATE public.profiles
  SET role = 'officer',
      account_status = 'active',
      assigned_ward = p_assigned_ward,
      department = NULLIF(left(trim(COALESCE(p_department, '')), 120), '')
  WHERE id = v_profile.id
  RETURNING * INTO v_profile;

  IF p_assigned_ward IS NOT NULL OR NULLIF(trim(COALESCE(p_department, '')), '') IS NOT NULL THEN
    INSERT INTO public.officer_assignments (officer_id, ward_number, department, assigned_by)
    VALUES (
      v_profile.id,
      p_assigned_ward,
      NULLIF(left(trim(COALESCE(p_department, '')), 120), ''),
      auth.uid()
    )
    ON CONFLICT DO NOTHING;
  END IF;

  RETURN v_profile;
END;
$$;

-- Explicit RPC execute grants (strict role & scope checks run inside each RPC)
GRANT EXECUTE ON FUNCTION public.get_admin_dashboard_metrics() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_officer_dashboard_metrics() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_assign_complaint(uuid, uuid, uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_update_complaint_status(uuid, text, text, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_verify_resolution(uuid, text, text, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.officer_update_progress(uuid, text, text, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.officer_submit_resolution(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_update_officer_account(uuid, text, smallint, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_promote_user_to_officer(text, smallint, text) TO authenticated;

COMMIT;

-- ============================================================================
-- SECTION 13: OPTIONAL READ-ONLY VERIFICATION QUERIES
-- ============================================================================
-- Run any of the queries below separately in the SQL Editor after installation
-- to confirm every table, RLS flag, view, policy, trigger, function, seed row,
-- and private storage bucket is in place.

/*
-- 1. Confirm all 8 public tables exist and RLS is enabled (expect rowsecurity = true)
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- 2. Confirm both views exist
SELECT table_name
FROM information_schema.views
WHERE table_schema = 'public'
ORDER BY table_name;

-- 3. Confirm 7 seeded operational departments exist
SELECT name_en, name_ne, is_active, sort_order
FROM public.departments
ORDER BY sort_order;

-- 4. Confirm key database functions & RPCs exist
SELECT routine_name, security_type
FROM information_schema.routines
WHERE routine_schema = 'public'
ORDER BY routine_name;

-- 5. Confirm triggers on public & auth.users
SELECT event_object_schema, event_object_table, trigger_name, action_timing, event_manipulation
FROM information_schema.triggers
WHERE event_object_schema = 'public'
   OR (event_object_schema = 'auth' AND event_object_table = 'users')
ORDER BY event_object_schema, event_object_table, trigger_name;

-- 6. Confirm RLS policies on public tables and storage.objects
SELECT schemaname, tablename, policyname, cmd, roles
FROM pg_policies
WHERE schemaname = 'public'
   OR (schemaname = 'storage' AND tablename = 'objects' AND policyname LIKE 'storage_attachments_%')
ORDER BY schemaname, tablename, policyname;

-- 7. Confirm private storage bucket configuration (expect public = false, 5242880 bytes)
SELECT id, name, public, file_size_limit, allowed_mime_types
FROM storage.buckets
WHERE id = 'complaint-attachments';

-- 8. Confirm foreign key relationships
SELECT tc.table_name, kcu.column_name, ccu.table_name AS references_table, ccu.column_name AS references_column
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage ccu ON ccu.constraint_name = tc.constraint_name AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY' AND tc.table_schema = 'public'
ORDER BY tc.table_name, kcu.column_name;
*/
