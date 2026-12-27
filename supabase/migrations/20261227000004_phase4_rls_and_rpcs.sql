-- Hamro Butwal — Phase 4 RLS Hardening, Storage Updates & Controlled RPC Functions
-- Run AFTER 20261227000003_phase4_management_schema.sql

-- ============================================================
-- 1. Active-account-aware role helpers (SECURITY DEFINER)
-- ============================================================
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

-- ============================================================
-- 2. Strengthen triggers: guard account_status & prevent Officer self-resolve
-- ============================================================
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

-- ============================================================
-- 3. RLS Policies: departments, assignment history, internal updates, evidence
-- ============================================================
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_assignment_history ENABLE ROW LEVEL SECURITY;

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

DROP POLICY IF EXISTS "assignment_history_select_authorized" ON public.complaint_assignment_history;
CREATE POLICY "assignment_history_select_authorized"
  ON public.complaint_assignment_history FOR SELECT
  TO authenticated
  USING (
    public.is_admin()
    OR (public.is_officer() AND new_officer_id = auth.uid())
  );

-- Strengthen complaint_updates SELECT so Citizens NEVER read internal notes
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

-- Strengthen complaint_attachments SELECT so Citizens ONLY see visible_to_citizen=true or own uploads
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

-- Allow assigned Officers to insert resolution_evidence metadata rows (private by default)
DROP POLICY IF EXISTS "attachments_insert_owner_or_admin" ON public.complaint_attachments;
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

-- Update storage policies so assigned Officers can upload resolution evidence under their own UID folder
DROP POLICY IF EXISTS "storage_attachments_insert_owner" ON storage.objects;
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

-- Safe Citizen-facing view that strips internal notes and officer IDs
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

-- ============================================================
-- 4. Secure RPC Functions for Admin & Officer Workflows
-- ============================================================

-- 4a. Admin: Citywide Dashboard Metrics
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

-- 4b. Officer: Strictly Assigned Dashboard Metrics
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

-- 4c. Admin: Assign or Reassign Complaint to an Active, Authorized Officer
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

-- 4d. Admin: Update Status (including Reject with Reason & Admin Notes)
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

-- 4e. Admin: Approve or Return Officer Resolution Submission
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

    -- Keep citizen timeline safe: internal feedback stays internal; citizen sees status remains In Progress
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

-- 4f. Officer: Add Progress Note & Allowed Status Transition (Assigned -> Under Review / In Progress)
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

-- 4g. Officer: Submit Resolution for Admin Verification (NEVER marks final Resolved)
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

-- 4h. Admin: Manage Officer Account Status & Scope Assignments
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

-- 4i. Admin: Promote an Existing Registered Citizen Account to Officer (No Passwords Handled in Client)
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

-- Explicit RPC execute grants (RLS + role checks run inside each SECURITY DEFINER function)
GRANT EXECUTE ON FUNCTION public.get_admin_dashboard_metrics() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_officer_dashboard_metrics() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_assign_complaint(uuid, uuid, uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_update_complaint_status(uuid, text, text, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_verify_resolution(uuid, text, text, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.officer_update_progress(uuid, text, text, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.officer_submit_resolution(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_update_officer_account(uuid, text, smallint, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_promote_user_to_officer(text, smallint, text) TO authenticated;
