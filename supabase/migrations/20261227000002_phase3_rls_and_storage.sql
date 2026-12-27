-- Hamro Butwal — Phase 3 Row Level Security (RLS) & Private Storage Policies
-- Run AFTER 20261227000001_phase3_schema.sql

-- Helper functions executed with definer rights to avoid recursive RLS lookups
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
  SELECT COALESCE((SELECT role = 'admin' FROM public.profiles WHERE id = auth.uid()), false);
$$;

CREATE OR REPLACE FUNCTION public.is_officer()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE((SELECT role = 'officer' FROM public.profiles WHERE id = auth.uid()), false);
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
        OR c.assigned_officer_id = auth.uid()
        OR public.is_admin()
      )
  );
$$;

-- Enable RLS on ALL user-accessible tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.officer_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- PROFILES POLICIES
-- ============================================================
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

-- Note: Direct client INSERT/DELETE on profiles is intentionally blocked.
-- Profile creation happens solely via the on_auth_user_created trigger forcing role = 'citizen'.

-- ============================================================
-- OFFICER ASSIGNMENTS POLICIES
-- ============================================================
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

-- ============================================================
-- COMPLAINTS POLICIES
-- ============================================================
-- Anonymous / Guest users can only see explicitly approved public complaints
-- (Select restricted to safe non-PII columns at query level; consider a public view in production)
DROP POLICY IF EXISTS "complaints_select_public_approved" ON public.complaints;
CREATE POLICY "complaints_select_public_approved"
  ON public.complaints FOR SELECT
  TO anon
  USING (is_public = true);

-- Authenticated users: Citizen sees own, Officer sees explicitly assigned, Admin sees all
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

-- Only authenticated Citizens and Admins can submit complaints for themselves
DROP POLICY IF EXISTS "complaints_insert_owner" ON public.complaints;
CREATE POLICY "complaints_insert_owner"
  ON public.complaints FOR INSERT
  TO authenticated
  WITH CHECK (
    citizen_id = auth.uid()
    AND public.current_user_role() IN ('citizen', 'admin')
  );

-- Citizens cannot update complaint status/metadata; Officers only assigned; Admins all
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

-- ============================================================
-- COMPLAINT ATTACHMENTS POLICIES
-- ============================================================
DROP POLICY IF EXISTS "attachments_select_authorized" ON public.complaint_attachments;
CREATE POLICY "attachments_select_authorized"
  ON public.complaint_attachments FOR SELECT
  TO authenticated
  USING (public.can_access_complaint(complaint_id));

DROP POLICY IF EXISTS "attachments_insert_owner_or_admin" ON public.complaint_attachments;
CREATE POLICY "attachments_insert_owner_or_admin"
  ON public.complaint_attachments FOR INSERT
  TO authenticated
  WITH CHECK (
    uploaded_by = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.complaints c
      WHERE c.id = complaint_id
        AND (c.citizen_id = auth.uid() OR public.is_admin())
    )
  );

DROP POLICY IF EXISTS "attachments_delete_admin_only" ON public.complaint_attachments;
CREATE POLICY "attachments_delete_admin_only"
  ON public.complaint_attachments FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ============================================================
-- COMPLAINT UPDATES POLICIES (Immutable history)
-- ============================================================
DROP POLICY IF EXISTS "updates_select_authorized" ON public.complaint_updates;
CREATE POLICY "updates_select_authorized"
  ON public.complaint_updates FOR SELECT
  TO authenticated
  USING (public.can_access_complaint(complaint_id));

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

-- ============================================================
-- AUDIT LOGS POLICIES (Admin read-only; inserts via triggers)
-- ============================================================
DROP POLICY IF EXISTS "audit_logs_select_admin_only" ON public.audit_logs;
CREATE POLICY "audit_logs_select_admin_only"
  ON public.audit_logs FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- ============================================================
-- PRIVATE PUBLIC-SAFE VIEW (strips citizen_id & officer IDs for public browsing)
-- ============================================================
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

-- ============================================================
-- SUPABASE STORAGE: PRIVATE BUCKET 'complaint-attachments'
-- Storage object path convention: <citizen_uid>/<complaint_uuid>/<uuid>.<ext>
-- ============================================================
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

DROP POLICY IF EXISTS "storage_attachments_insert_owner" ON storage.objects;
CREATE POLICY "storage_attachments_insert_owner"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'complaint-attachments'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND EXISTS (
      SELECT 1 FROM public.complaints c
      WHERE c.id::text = (storage.foldername(name))[2]
        AND c.citizen_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "storage_attachments_select_authorized" ON storage.objects;
CREATE POLICY "storage_attachments_select_authorized"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'complaint-attachments'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR EXISTS (
        SELECT 1 FROM public.complaints c
        WHERE c.id::text = (storage.foldername(name))[2]
          AND (
            c.citizen_id = auth.uid()
            OR (public.is_officer() AND c.assigned_officer_id = auth.uid())
            OR public.is_admin()
          )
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
