# Hamro Butwal — Supabase Auth & Database Fixes

This folder contains focused, non-destructive, idempotent SQL fixes addressing real authentication, profile creation, role retrieval, RLS, trigger, and function issues found during the audit of `/supabase/migrations/` (`20261227000001`–`20261227000004`) and `/supabase/complete/hamro_butwal_complete.sql`.

Original migration files in `/supabase/migrations/` and the consolidated installer in `/supabase/complete/` are preserved untouched.

---

## 1. SQL Fix Files & Execution Order

Run these files **in numerical order** on top of an already-installed Phase 3 + Phase 4 database:

| Order | File | Problem Resolved |
| --- | --- | --- |
| 1 | `001_fix_auth_profile_creation.sql` | Normalizes email/name in `handle_new_user()`, adds Google OAuth `picture` fallback, prevents `23505` email-collision crashes from rolling back signups, ensures `on_auth_user_created` exists, backfills missing `public.profiles` rows for existing `auth.users`, creates a guarded case-insensitive unique index on `lower(email)`, and revokes direct RPC execute rights from the trigger function. |
| 2 | `002_fix_profile_role_retrieval_and_grants.sql` | Updates `current_user_role()` and `can_access_complaint(uuid)` to enforce `account_status = 'active'` and `is_officer()`, prevents non-admin updates to immutable `id`/`created_at` in `guard_profile_updates()`, adds `extensions` to `generate_tracking_id()` `search_path` (fixing `gen_random_bytes` errors on Supabase), applies explicit least-privilege grants on `public.profiles`, and revokes default `PUBLIC`/`anon` `EXECUTE` access on internal functions and all 9 RPCs. |
| 3 | `003_fix_rls_and_complaint_workflow_guards.sql` | Removes direct `anon` and `is_public = true` base-table SELECT access on `public.complaints` (preventing exposure of `citizen_id`, `assigned_officer_id`, and internal notes while keeping `public.public_complaints_summary` intact), prevents assigned Officers from altering complaint metadata/priority/admin fields outside RPCs, restricts direct `INSERT` on `public.complaint_updates` to active Admins, requires `account_status = 'active'` for storage uploads, prevents `officer_submit_resolution()` from failing on summaries over 1,455 characters, and sets `security_invoker = true` on `public.citizen_complaints_view` (PostgreSQL 15+). |

---

## 2. How to Run in Supabase Dashboard (SQL Editor)

1. Take a **database backup / snapshot** in Supabase Dashboard if your project contains live production data.
2. Confirm migrations `20261227000001`–`20261227000004` (or `/supabase/complete/hamro_butwal_complete.sql`) are already applied.
3. Open **Supabase Dashboard → SQL Editor → New Query**.
4. Paste the contents of **`001_fix_auth_profile_creation.sql`** and click **Run**.
5. Repeat in a new query for **`002_fix_profile_role_retrieval_and_grants.sql`**.
6. Repeat in a new query for **`003_fix_rls_and_complaint_workflow_guards.sql`**.

Each script runs inside a single transaction (`BEGIN; ... COMMIT;`), so any unexpected error rolls back cleanly without leaving partial changes.

---

## 3. How to Verify After Applying

Uncomment and run the read-only verification `SELECT` queries at the bottom of each SQL file inside **SQL Editor**:

- **Fix 001:**
  - `on_auth_user_created` exists on `auth.users`.
  - Left-join `auth.users` to `public.profiles` returns zero missing profiles (or review any logged email collisions).
  - Role distribution shows backfilled accounts as `citizen`.
  - `idx_profiles_email_lower` exists (unless a `NOTICE` reported case-variant duplicate emails to clean up manually).
- **Fix 002:**
  - `public.profiles` has `rowsecurity = true` with `profiles_select_self_or_admin` and `profiles_update_self_safe_fields`.
  - `anon` and `PUBLIC` have zero `EXECUTE` privileges on the 9 Phase 4 RPCs and `handle_new_user`.
  - `generate_tracking_id` has `search_path=public, extensions`.
- **Fix 003:**
  - `public.complaints` has **no** `anon` policy and no `OR is_public = true` branch in `complaints_select_authorized`.
  - `public.complaint_updates` direct `INSERT` is restricted to `updates_insert_admin_only`.
  - `public.public_complaints_summary` still grants `SELECT` to `anon` and `authenticated`.

---

## 4. Production Safety Notes

- **Zero destructive SQL:** No `DROP TABLE`, `TRUNCATE`, schema reset, or `DELETE` statements on user records.
- **Preserves existing roles & data:** Backfill only inserts rows for `auth.users` without a matching `public.profiles` row and always assigns `role = 'citizen'`. Existing Admins, Officers, and Citizens keep their exact records and roles.
- **Idempotent:** Safe to re-run if needed.

---

## 5. Manual Supabase Dashboard Configuration Still Required

These settings cannot be applied via SQL and must be verified in your Supabase Dashboard:

1. **Frontend environment variables** (never commit or expose `service_role` keys):
   ```env
   VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<your-anon-public-key>
   ```
2. **Authentication → Providers → Email:** Confirm Email/Password sign-in is enabled and choose whether email confirmation is required.
3. **Authentication → Providers → Google (optional):** Enable Google and add your Google Cloud OAuth Client ID and Client Secret.
4. **Authentication → URL Configuration:**
   - Set **Site URL** to your production origin (e.g., `https://<your-domain>`).
   - Add allowed **Redirect URLs** (the app uses clean origin redirects for hash-router compatibility):
     - `http://localhost:3000/`
     - `https://ais-dev-avogtsy5jskuzywdnptus7-777955668586.asia-southeast1.run.app/`
     - `https://ais-pre-avogtsy5jskuzywdnptus7-777955668586.asia-southeast1.run.app/`
     - Your custom production domain (`https://<your-domain>/`)
5. **First Admin account promotion (SQL Editor only):** Register normally as a Citizen first, then run:
   ```sql
   UPDATE public.profiles
   SET role = 'admin', account_status = 'active'
   WHERE lower(email) = lower('your-admin-email@example.com');
   ```
6. **Storage bucket check:** Under **Storage**, verify `complaint-attachments` is **Private (`Public = OFF`)**, max file size `5 MB`, allowed MIME types `image/jpeg, image/png, image/webp`.
