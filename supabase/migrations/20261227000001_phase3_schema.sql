-- Hamro Butwal — Phase 3 Database Schema, Constraints, Indexes & Audit Triggers
-- Non-destructive additive migration. Requires PostgreSQL (Supabase).

-- Enable pgcrypto for gen_random_uuid() and secure random bytes
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Sequence backing collision-protected human-readable tracking IDs
--    Format: HB-YYYY-NNNNNN (e.g., HB-2026-004821) with random suffix fallback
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

-- 2. Profiles table (Guests have NO profile row)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL CHECK (char_length(trim(full_name)) BETWEEN 2 AND 120),
  email text NOT NULL UNIQUE CHECK (char_length(trim(email)) BETWEEN 3 AND 254),
  phone text CHECK (phone IS NULL OR char_length(trim(phone)) BETWEEN 7 AND 25),
  avatar_url text CHECK (avatar_url IS NULL OR avatar_url ~* '^https?://'),
  role text NOT NULL DEFAULT 'citizen' CHECK (role IN ('citizen', 'officer', 'admin')),
  assigned_ward smallint CHECK (assigned_ward IS NULL OR assigned_ward BETWEEN 1 AND 19),
  department text CHECK (department IS NULL OR char_length(trim(department)) <= 120),
  created_at timestamptz NOT NULL DEFAULT timezone('UTC', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('UTC', now())
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_assigned_ward ON public.profiles(assigned_ward) WHERE assigned_ward IS NOT NULL;

-- 3. Officer Assignments (restricts Officer access by ward/department without extra role types)
CREATE TABLE IF NOT EXISTS public.officer_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  officer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  ward_number smallint CHECK (ward_number IS NULL OR ward_number BETWEEN 1 AND 19),
  department text CHECK (department IS NULL OR char_length(trim(department)) <= 120),
  created_at timestamptz NOT NULL DEFAULT timezone('UTC', now()),
  CONSTRAINT officer_assignment_scope_required CHECK (ward_number IS NOT NULL OR department IS NOT NULL)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_officer_assignments_unique
  ON public.officer_assignments(officer_id, COALESCE(ward_number, 0), COALESCE(lower(department), ''));

-- 4. Complaints table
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
  is_public boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT timezone('UTC', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('UTC', now())
);

CREATE INDEX IF NOT EXISTS idx_complaints_citizen_created
  ON public.complaints(citizen_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_complaints_officer_status
  ON public.complaints(assigned_officer_id, status)
  WHERE assigned_officer_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_complaints_ward_status
  ON public.complaints(ward_number, status);
CREATE INDEX IF NOT EXISTS idx_complaints_status_created
  ON public.complaints(status, created_at DESC);

-- 5. Complaint Attachments metadata (files live in private Storage bucket)
CREATE TABLE IF NOT EXISTS public.complaint_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id uuid NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  uploaded_by uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  storage_path text NOT NULL UNIQUE CHECK (char_length(trim(storage_path)) BETWEEN 5 AND 500),
  file_type text NOT NULL CHECK (file_type IN ('image/jpeg', 'image/png', 'image/webp')),
  file_size_bytes integer CHECK (file_size_bytes IS NULL OR (file_size_bytes > 0 AND file_size_bytes <= 5242880)),
  created_at timestamptz NOT NULL DEFAULT timezone('UTC', now())
);

CREATE INDEX IF NOT EXISTS idx_complaint_attachments_complaint
  ON public.complaint_attachments(complaint_id, created_at ASC);

-- 6. Complaint Updates (immutable status history & timeline)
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
  created_at timestamptz NOT NULL DEFAULT timezone('UTC', now())
);

CREATE INDEX IF NOT EXISTS idx_complaint_updates_complaint_created
  ON public.complaint_updates(complaint_id, created_at ASC);

-- 7. Audit Logs (tracks role changes & complaint status transitions)
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  action text NOT NULL CHECK (char_length(trim(action)) BETWEEN 2 AND 100),
  entity_type text NOT NULL CHECK (entity_type IN ('profile', 'complaint', 'officer_assignment')),
  entity_id uuid NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('UTC', now())
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id, created_at DESC);

-- 8. Generic updated_at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := timezone('UTC', now());
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_complaints_updated_at ON public.complaints;
CREATE TRIGGER trg_complaints_updated_at
  BEFORE UPDATE ON public.complaints
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 9. Secure new-user profile creation trigger
--    CRITICAL: ALWAYS assigns role = 'citizen' and ignores any role supplied in user metadata.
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

-- 10. Prevent self-promotion / unauthorized profile field mutations & audit role changes
CREATE OR REPLACE FUNCTION public.guard_profile_updates()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor_role text;
BEGIN
  -- Allow trusted server-side SQL / service role sessions where auth.uid() IS NULL
  IF auth.uid() IS NULL THEN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
      VALUES (
        NULL,
        'role_changed',
        'profile',
        NEW.id,
        jsonb_build_object('previous_role', OLD.role, 'new_role', NEW.role, 'source', 'sql_admin')
      );
    END IF;
    RETURN NEW;
  END IF;

  SELECT role INTO v_actor_role FROM public.profiles WHERE id = auth.uid();

  IF v_actor_role IS DISTINCT FROM 'admin' THEN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'Unauthorized: role cannot be changed by user';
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
  ELSIF NEW.role IS DISTINCT FROM OLD.role THEN
    INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
    VALUES (
      auth.uid(),
      'role_changed',
      'profile',
      NEW.id,
      jsonb_build_object('previous_role', OLD.role, 'new_role', NEW.role)
    );
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_guard_updates ON public.profiles;
CREATE TRIGGER trg_profiles_guard_updates
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_profile_updates();

-- 11. Protect complaint status, priority, tracking_id, citizen_id, and assignment fields
CREATE OR REPLACE FUNCTION public.guard_complaint_mutations()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor_role text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    -- Ensure new complaints always enter as 'submitted' unless inserted by admin/SQL
    IF auth.uid() IS NOT NULL THEN
      SELECT role INTO v_actor_role FROM public.profiles WHERE id = auth.uid();
      IF NEW.citizen_id IS DISTINCT FROM auth.uid() AND v_actor_role IS DISTINCT FROM 'admin' THEN
        RAISE EXCEPTION 'Unauthorized: cannot file complaint on behalf of another user';
      END IF;
      IF v_actor_role IS DISTINCT FROM 'admin' THEN
        NEW.status := 'submitted';
        NEW.priority := 'normal';
        NEW.assigned_officer_id := NULL;
        NEW.is_public := false;
      END IF;
    END IF;
    -- Always generate fresh tracking_id if blank or forged
    NEW.tracking_id := public.generate_tracking_id();
    RETURN NEW;
  END IF;

  -- UPDATE guards
  IF NEW.tracking_id IS DISTINCT FROM OLD.tracking_id THEN
    RAISE EXCEPTION 'Tracking ID is immutable';
  END IF;
  IF NEW.citizen_id IS DISTINCT FROM OLD.citizen_id THEN
    RAISE EXCEPTION 'Complaint owner is immutable';
  END IF;

  IF auth.uid() IS NOT NULL THEN
    SELECT role INTO v_actor_role FROM public.profiles WHERE id = auth.uid();
    IF v_actor_role = 'citizen' THEN
      RAISE EXCEPTION 'Unauthorized: citizens cannot modify complaint status or metadata after submission';
    ELSIF v_actor_role = 'officer' THEN
      IF OLD.assigned_officer_id IS DISTINCT FROM auth.uid() THEN
        RAISE EXCEPTION 'Unauthorized: officer is not assigned to this complaint';
      END IF;
      IF NEW.assigned_officer_id IS DISTINCT FROM OLD.assigned_officer_id THEN
        RAISE EXCEPTION 'Unauthorized: only admins can reassign complaints';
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

-- 12. Automatically record initial submission and every status transition
CREATE OR REPLACE FUNCTION public.log_complaint_lifecycle()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.complaint_updates (complaint_id, updated_by, previous_status, new_status, message)
    VALUES (
      NEW.id,
      NEW.citizen_id,
      NULL,
      NEW.status,
      'Complaint submitted via Hamro Butwal with tracking ID ' || NEW.tracking_id || '.'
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
    INSERT INTO public.complaint_updates (complaint_id, updated_by, previous_status, new_status, message)
    VALUES (
      NEW.id,
      auth.uid(),
      OLD.status,
      NEW.status,
      'Status changed from ' || replace(OLD.status, '_', ' ') || ' to ' || replace(NEW.status, '_', ' ') || '.'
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
