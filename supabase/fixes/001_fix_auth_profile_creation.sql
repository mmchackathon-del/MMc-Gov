-- ============================================================================
-- Hamro Butwal — Fix 001: Auth Profile Creation, OAuth Metadata & Backfill
-- ============================================================================
-- Non-destructive, idempotent SQL fix. Safe to run on existing databases.
-- Requires: 20261227000001_phase3_schema.sql (and optionally Phase 4).
--
-- PROBLEMS IDENTIFIED IN EXISTING MIGRATIONS:
--   1. public.handle_new_user() did not normalize (trim/lowercase) NEW.email
--      or guard against empty/overlong emails before inserting into
--      public.profiles (which has a NOT NULL UNIQUE CHECK(3..254) constraint).
--   2. public.handle_new_user() only checked raw_user_meta_data ->> 'avatar_url'
--      and ignored Google OAuth's 'picture' claim.
--   3. public.handle_new_user() only guarded ON CONFLICT (id) DO NOTHING.
--      If a case-variant or orphaned email already existed in public.profiles,
--      INSERT threw unique_violation (23505) and rolled back the entire
--      auth.users signup ("Database error saving new user").
--   4. Users created in auth.users before on_auth_user_created was attached
--      have no public.profiles row and hit profile_missing on sign-in.
--   5. public.profiles.email used a case-sensitive UNIQUE constraint while
--      admin_promote_user_to_officer() matches lower(email).
--
-- CORRECTIONS:
--   - Replace public.handle_new_user() with normalized email/name handling,
--     avatar_url + picture fallback, forced role = 'citizen', and safe
--     conflict handling that preserves existing profiles and roles.
--   - Ensure trigger on_auth_user_created exists on auth.users.
--   - Idempotently backfill missing public.profiles rows from auth.users
--     (never overwrites existing profiles or roles).
--   - Create case-insensitive unique index on lower(email) ONLY if no
--     case-variant duplicates currently exist.
--   - Revoke direct RPC execute permissions on the trigger function.
-- ============================================================================

BEGIN;

-- 1. Replace handle_new_user() trigger function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_email text;
  v_name text;
  v_avatar text;
BEGIN
  -- Normalize email safely and ensure length satisfies CHECK (3..254)
  v_email := lower(NULLIF(trim(COALESCE(NEW.email, '')), ''));
  IF v_email IS NULL OR char_length(v_email) < 3 THEN
    v_email := lower(NEW.id::text || '@no-email.local');
  END IF;
  v_email := left(v_email, 254);

  -- Resolve display name from email signup or OAuth metadata safely
  v_name := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'name'), ''),
    NULLIF(trim(split_part(v_email, '@', 1)), '')
  );
  v_name := trim(left(COALESCE(v_name, 'Citizen'), 120));
  IF char_length(v_name) < 2 THEN
    v_name := 'Citizen';
  END IF;

  -- Support both Supabase 'avatar_url' and Google OAuth 'picture' metadata keys
  v_avatar := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'avatar_url'), ''),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'picture'), '')
  );
  IF v_avatar IS NOT NULL AND v_avatar !~* '^https?://' THEN
    v_avatar := NULL;
  END IF;

  -- Guard against pre-existing profile with the same email (case-insensitive)
  -- so auth.users signup does not roll back with 23505.
  IF EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE lower(p.email) = v_email
      AND p.id <> NEW.id
  ) THEN
    RAISE WARNING 'handle_new_user: skipped profile insert for user % because email already exists under another profile id', NEW.id;
    RETURN NEW;
  END IF;

  -- CRITICAL: Always assign lowest privilege role = 'citizen'
  -- Ignores any role field passed in client user_metadata.
  INSERT INTO public.profiles (id, full_name, email, avatar_url, role)
  VALUES (NEW.id, v_name, v_email, v_avatar, 'citizen')
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
EXCEPTION
  WHEN unique_violation THEN
    -- Preserve signup completion and log warning for admin review
    RAISE WARNING 'handle_new_user: unique_violation for user % — profile preserved without overwrite', NEW.id;
    RETURN NEW;
END;
$$;

-- Trigger functions must not be directly callable over PostgREST
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

-- 2. Ensure the auth.users trigger is attached exactly once
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 3. Idempotent backfill for existing auth.users missing a public.profiles row
--    Preserves all existing profiles, roles, and data untouched.
INSERT INTO public.profiles (id, full_name, email, avatar_url, role)
SELECT
  u.id,
  CASE
    WHEN char_length(trim(left(COALESCE(
      NULLIF(trim(u.raw_user_meta_data ->> 'full_name'), ''),
      NULLIF(trim(u.raw_user_meta_data ->> 'name'), ''),
      NULLIF(trim(split_part(lower(COALESCE(u.email, '')), '@', 1)), ''),
      'Citizen'
    ), 120))) < 2 THEN 'Citizen'
    ELSE trim(left(COALESCE(
      NULLIF(trim(u.raw_user_meta_data ->> 'full_name'), ''),
      NULLIF(trim(u.raw_user_meta_data ->> 'name'), ''),
      NULLIF(trim(split_part(lower(COALESCE(u.email, '')), '@', 1)), ''),
      'Citizen'
    ), 120))
  END AS full_name,
  left(
    CASE
      WHEN char_length(trim(COALESCE(u.email, ''))) < 3
        THEN lower(u.id::text || '@no-email.local')
      ELSE lower(trim(u.email))
    END,
    254
  ) AS email,
  CASE
    WHEN COALESCE(
      NULLIF(trim(u.raw_user_meta_data ->> 'avatar_url'), ''),
      NULLIF(trim(u.raw_user_meta_data ->> 'picture'), '')
    ) ~* '^https?://'
    THEN COALESCE(
      NULLIF(trim(u.raw_user_meta_data ->> 'avatar_url'), ''),
      NULLIF(trim(u.raw_user_meta_data ->> 'picture'), '')
    )
    ELSE NULL
  END AS avatar_url,
  'citizen' AS role
FROM auth.users u
WHERE NOT EXISTS (
  SELECT 1 FROM public.profiles p WHERE p.id = u.id
)
AND NOT EXISTS (
  SELECT 1
  FROM public.profiles p2
  WHERE lower(p2.email) = left(
    CASE
      WHEN char_length(trim(COALESCE(u.email, ''))) < 3
        THEN lower(u.id::text || '@no-email.local')
      ELSE lower(trim(u.email))
    END,
    254
  )
)
ON CONFLICT (id) DO NOTHING;

-- 4. Guarded case-insensitive unique index on public.profiles(lower(email))
--    Skips index creation cleanly if duplicate case-variant emails exist in production.
DO $$
BEGIN
  IF EXISTS (
    SELECT lower(email)
    FROM public.profiles
    GROUP BY lower(email)
    HAVING count(*) > 1
  ) THEN
    RAISE NOTICE 'Skipped idx_profiles_email_lower: case-variant duplicate emails exist in public.profiles. Resolve duplicates manually before retrying.';
  ELSE
    CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_email_lower
      ON public.profiles (lower(email));
  END IF;
END;
$$;

COMMIT;

-- ============================================================================
-- VERIFICATION QUERIES (Uncomment and run in SQL Editor after applying)
-- ============================================================================
-- 1. Confirm trigger is attached to auth.users:
-- SELECT trigger_name, event_manipulation, event_object_schema, event_object_table
-- FROM information_schema.triggers
-- WHERE event_object_schema = 'auth' AND event_object_table = 'users'
--   AND trigger_name = 'on_auth_user_created';
--
-- 2. Confirm zero auth.users are missing a profile row (expect 0 rows or inspect collisions):
-- SELECT u.id, u.email, u.created_at
-- FROM auth.users u
-- LEFT JOIN public.profiles p ON p.id = u.id
-- WHERE p.id IS NULL;
--
-- 3. Confirm role distribution (all new backfilled rows should be 'citizen'):
-- SELECT role, count(*) FROM public.profiles GROUP BY role ORDER BY role;
--
-- 4. Confirm case-insensitive unique index (if no duplicate emails existed):
-- SELECT indexname, indexdef FROM pg_indexes
-- WHERE schemaname = 'public' AND tablename = 'profiles' AND indexname = 'idx_profiles_email_lower';
