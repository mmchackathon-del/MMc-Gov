-- ============================================================================
-- Hamro Butwal — Fix 002: Role Retrieval, Helper Functions, Grants & Extensions
-- ============================================================================
-- Non-destructive, idempotent SQL fix. Safe to run on existing databases.
-- Requires: Migrations 000001–000004 (or /supabase/complete/hamro_butwal_complete.sql).
--
-- PROBLEMS IDENTIFIED IN EXISTING MIGRATIONS:
--   1. public.current_user_role() (Phase 3) was never updated in Phase 4 to
--      check account_status = 'active', returning roles for inactive/pending users.
--   2. public.can_access_complaint(uuid) (Phase 3) checked assigned_officer_id
--      = auth.uid() without checking public.is_officer(), allowing inactive,
--      pending, or demoted users to pass that helper.
--   3. public.guard_profile_updates() did not block non-admin mutations to
--      immutable id and created_at columns.
--   4. public.generate_tracking_id() used SET search_path = public, which fails
--      with "function gen_random_bytes(integer) does not exist" on Supabase
--      projects where pgcrypto resides in the extensions schema.
--   5. PostgreSQL grants EXECUTE to PUBLIC by default; Phase 4 RPCs and internal
--      trigger/helper functions lacked REVOKE EXECUTE ... FROM PUBLIC, anon.
--   6. Explicit least-privilege table grants on public.profiles ensure
--      authenticated users can reliably fetch/update their own safe fields
--      while blocking anon and blocking client INSERT/DELETE/TRUNCATE.
--
-- CORRECTIONS:
--   - Ensure account_status column exists on public.profiles (additive).
--   - Ensure public.profiles RLS policies are non-recursive and intact.
--   - Update current_user_role(), can_access_complaint(), guard_profile_updates(),
--     and generate_tracking_id() (adding extensions to search_path).
--   - Apply explicit schema/table grants for public.profiles.
--   - Revoke EXECUTE from PUBLIC, anon on internal triggers, helpers, and RPCs,
--     granting authenticated EXECUTE only on functions required by RLS/client.
-- ============================================================================

BEGIN;

-- 1. Ensure account_status column exists (additive, no-op if Phase 4 applied)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS account_status text NOT NULL DEFAULT 'active'
  CHECK (account_status IN ('active', 'pending_approval', 'inactive'));

-- 2. Fix generate_tracking_id() search_path so pgcrypto works in 'extensions' schema
CREATE OR REPLACE FUNCTION public.generate_tracking_id()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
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

-- 3. Make current_user_role() active-account aware
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role
  FROM public.profiles
  WHERE id = auth.uid()
    AND account_status = 'active';
$$;

-- 4. Fix can_access_complaint() to require active officer role for assigned officers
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

-- 5. Strengthen guard_profile_updates() to protect id and created_at as well
CREATE OR REPLACE FUNCTION public.guard_profile_updates()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor_is_admin boolean;
BEGIN
  -- Always preserve immutable primary key and creation timestamp
  IF NEW.id IS DISTINCT FROM OLD.id THEN
    RAISE EXCEPTION 'Profile ID is immutable';
  END IF;
  IF NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Profile creation timestamp is immutable';
  END IF;

  -- Trusted SQL / service_role session (auth.uid() IS NULL)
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

-- 6. Ensure non-recursive profiles RLS policies and least-privilege grants
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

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

GRANT USAGE ON SCHEMA public TO anon, authenticated;
REVOKE ALL ON TABLE public.profiles FROM anon;
REVOKE INSERT, DELETE, TRUNCATE ON TABLE public.profiles FROM authenticated;
GRANT SELECT, UPDATE ON TABLE public.profiles TO authenticated;

-- 7. Tighten EXECUTE privileges on internal helpers, triggers, and RPCs
--    Trigger & ID generator functions: never directly callable by clients
REVOKE EXECUTE ON FUNCTION public.generate_tracking_id() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.guard_profile_updates() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.guard_complaint_mutations() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.log_complaint_lifecycle() FROM PUBLIC, anon, authenticated;

--    RLS helper functions: authenticated only (required by RLS policies)
REVOKE EXECUTE ON FUNCTION public.current_user_role() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_officer() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.can_access_complaint(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.officer_is_authorized_for_scope(uuid, smallint, uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_user_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_officer() TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_access_complaint(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.officer_is_authorized_for_scope(uuid, smallint, uuid, text) TO authenticated;

--    Phase 4 RPCs: revoke default PUBLIC/anon access; allow authenticated only
--    (each RPC enforces public.is_admin() / public.is_officer() internally)
REVOKE EXECUTE ON FUNCTION public.get_admin_dashboard_metrics() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.get_officer_dashboard_metrics() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.admin_assign_complaint(uuid, uuid, uuid, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.admin_update_complaint_status(uuid, text, text, boolean) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.admin_verify_resolution(uuid, text, text, boolean) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.officer_update_progress(uuid, text, text, boolean) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.officer_submit_resolution(uuid, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.admin_update_officer_account(uuid, text, smallint, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.admin_promote_user_to_officer(text, smallint, text) FROM PUBLIC, anon;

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
-- VERIFICATION QUERIES (Uncomment and run in SQL Editor after applying)
-- ============================================================================
-- 1. Confirm profiles RLS is enabled and policies are present:
-- SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public' AND tablename = 'profiles';
-- SELECT policyname, cmd, roles, qual, with_check FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles';
--
-- 2. Confirm anon cannot execute Phase 4 RPCs (expect 0 rows):
-- SELECT routine_name, grantee, privilege_type
-- FROM information_schema.routine_privileges
-- WHERE routine_schema = 'public'
--   AND grantee IN ('anon', 'PUBLIC')
--   AND routine_name IN (
--     'get_admin_dashboard_metrics', 'get_officer_dashboard_metrics',
--     'admin_assign_complaint', 'admin_update_complaint_status',
--     'admin_verify_resolution', 'officer_update_progress',
--     'officer_submit_resolution', 'admin_update_officer_account',
--     'admin_promote_user_to_officer', 'handle_new_user'
--   );
--
-- 3. Confirm generate_tracking_id search_path includes extensions:
-- SELECT proname, proconfig FROM pg_proc p
-- JOIN pg_namespace n ON n.oid = p.pronamespace
-- WHERE n.nspname = 'public' AND proname = 'generate_tracking_id';
