-- ============================================================================
-- Hamro Butwal — Fix 003: RLS PII Protection, Officer Guards & Length Fix
-- ============================================================================
-- Non-destructive, idempotent SQL fix. Safe to run on existing databases.
-- Requires: Migrations 000001–000004 and Fixes 001–002.
--
-- PROBLEMS IDENTIFIED IN EXISTING MIGRATIONS:
--   1. public.complaints allowed anonymous SELECT via policy
--      "complaints_select_public_approved" (TO anon USING (is_public = true))
--      and authenticated SELECT of other citizens' rows via OR is_public = true
--      in "complaints_select_authorized". Anyone querying /rest/v1/complaints
--      directly could read citizen_id, assigned_officer_id, assignment_note,
--      resolution_summary, verification_note, and rejection_reason.
--      The app exclusively uses the stripped view public.public_complaints_summary.
--   2. public.guard_complaint_mutations() allowed assigned Officers to mutate
--      complaint metadata (title, description, category, ward_number,
--      location_description, priority, assignment, verification, and rejection
--      columns) via direct PostgREST UPDATE outside the Officer RPCs.
--   3. Legacy Phase 3 policy "updates_insert_officer_or_admin" remained active
--      on public.complaint_updates even though Phase 4 routes all Officer and
--      Admin updates through controlled SECURITY DEFINER RPCs.
--   4. storage_attachments_insert_authorized did not verify that the uploading
--      account has account_status = 'active'.
--   5. public.officer_submit_resolution() concatenated a 45-char prefix with up
--      to 2,000 chars of resolution summary into complaint_updates.message
--      (CHECK length <= 1500), crashing on detailed resolution submissions.
--   6. public.citizen_complaints_view can enforce caller RLS with
--      security_invoker = true on PostgreSQL 15+ as defense-in-depth.
--
-- CORRECTIONS:
--   - Drop anon direct SELECT on public.complaints and remove OR is_public = true
--     from complaints_select_authorized (public_complaints_summary view continues
--     to serve stripped public records to anon and authenticated safely).
--   - Restrict Officer updates inside guard_complaint_mutations() while keeping
--     officer_update_progress() and officer_submit_resolution() fully functional.
--   - Restrict direct INSERT on public.complaint_updates to active Admins.
--   - Require account_status = 'active' inside storage_attachments_insert_authorized.
--   - Cap timeline message length with left(..., 1500) in officer_submit_resolution().
--   - Set security_invoker = true on public.citizen_complaints_view (PG 15+).
-- ============================================================================

BEGIN;

-- 1. Remove base-table PII exposure for public complaints
--    (public.public_complaints_summary remains accessible to anon & authenticated)
DROP POLICY IF EXISTS "complaints_select_public_approved" ON public.complaints;

DROP POLICY IF EXISTS "complaints_select_authorized" ON public.complaints;
CREATE POLICY "complaints_select_authorized"
  ON public.complaints FOR SELECT
  TO authenticated
  USING (
    citizen_id = auth.uid()
    OR (public.is_officer() AND assigned_officer_id = auth.uid())
    OR public.is_admin()
  );

-- Ensure public_complaints_summary grants stay intact
GRANT SELECT ON public.public_complaints_summary TO anon, authenticated;

-- 2. Harden guard_complaint_mutations() for Officer updates
--    Preserves exact columns updated by officer_update_progress() and
--    officer_submit_resolution() while blocking metadata/admin-field tampering.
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
      IF NEW.title IS DISTINCT FROM OLD.title
         OR NEW.description IS DISTINCT FROM OLD.description
         OR NEW.category IS DISTINCT FROM OLD.category
         OR NEW.ward_number IS DISTINCT FROM OLD.ward_number
         OR NEW.location_description IS DISTINCT FROM OLD.location_description
         OR NEW.latitude IS DISTINCT FROM OLD.latitude
         OR NEW.longitude IS DISTINCT FROM OLD.longitude
         OR NEW.priority IS DISTINCT FROM OLD.priority
         OR NEW.assigned_department_id IS DISTINCT FROM OLD.assigned_department_id
         OR NEW.assigned_department_name IS DISTINCT FROM OLD.assigned_department_name
         OR NEW.assigned_at IS DISTINCT FROM OLD.assigned_at
         OR NEW.assigned_by IS DISTINCT FROM OLD.assigned_by
         OR NEW.assignment_note IS DISTINCT FROM OLD.assignment_note
         OR NEW.verified_at IS DISTINCT FROM OLD.verified_at
         OR NEW.verified_by IS DISTINCT FROM OLD.verified_by
         OR NEW.verification_note IS DISTINCT FROM OLD.verification_note
         OR NEW.rejection_reason IS DISTINCT FROM OLD.rejection_reason
      THEN
        RAISE EXCEPTION 'Unauthorized: officers cannot modify complaint details, priority, or administrative fields';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.guard_complaint_mutations() FROM PUBLIC, anon, authenticated;

-- 3. Restrict direct INSERT on complaint_updates to active Admins
--    (All Officer timeline entries go through SECURITY DEFINER RPCs)
DROP POLICY IF EXISTS "updates_insert_officer_or_admin" ON public.complaint_updates;
DROP POLICY IF EXISTS "updates_insert_admin_only" ON public.complaint_updates;
CREATE POLICY "updates_insert_admin_only"
  ON public.complaint_updates FOR INSERT
  TO authenticated
  WITH CHECK (
    updated_by = auth.uid()
    AND public.is_admin()
  );

-- 4. Require active account status on storage attachment uploads
DROP POLICY IF EXISTS "storage_attachments_insert_authorized" ON storage.objects;
CREATE POLICY "storage_attachments_insert_authorized"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'complaint-attachments'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.account_status = 'active'
    )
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

-- 5. Fix message length overflow in officer_submit_resolution()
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
    left('Resolution submitted for admin verification: ' || v_clean_summary, 1500),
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

REVOKE EXECUTE ON FUNCTION public.officer_submit_resolution(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.officer_submit_resolution(uuid, text) TO authenticated;

-- 6. Enable security_invoker = true on citizen_complaints_view (PostgreSQL 15+)
--    Note: public.public_complaints_summary intentionally stays security_invoker = false
--    so anon/authenticated can read ONLY stripped public fields without base-table PII policies.
DO $$
BEGIN
  IF current_setting('server_version_num')::int >= 150000 THEN
    EXECUTE 'ALTER VIEW public.citizen_complaints_view SET (security_invoker = true)';
  END IF;
END;
$$;

GRANT SELECT ON public.citizen_complaints_view TO authenticated;

COMMIT;

-- ============================================================================
-- VERIFICATION QUERIES (Uncomment and run in SQL Editor after applying)
-- ============================================================================
-- 1. Confirm anon has NO direct SELECT policy on public.complaints:
-- SELECT policyname, cmd, roles, qual
-- FROM pg_policies
-- WHERE schemaname = 'public' AND tablename = 'complaints'
-- ORDER BY policyname;
--
-- 2. Confirm complaint_updates direct INSERT is admin-only:
-- SELECT policyname, cmd, roles, with_check
-- FROM pg_policies
-- WHERE schemaname = 'public' AND tablename = 'complaint_updates' AND cmd = 'INSERT';
--
-- 3. Confirm public_complaints_summary is still granted to anon and authenticated:
-- SELECT grantee, privilege_type
-- FROM information_schema.role_table_grants
-- WHERE table_schema = 'public' AND table_name = 'public_complaints_summary';
