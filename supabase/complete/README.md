# Hamro Butwal — Consolidated Supabase SQL Installer Guide

## 1. Installer Location
- **Consolidated SQL file:** `/supabase/complete/hamro_butwal_complete.sql`
- **Historical migrations (preserved untouched):** `/supabase/migrations/`
  1. `20261227000001_phase3_schema.sql`
  2. `20261227000002_phase3_rls_and_storage.sql`
  3. `20261227000003_phase4_management_schema.sql`
  4. `20261227000004_phase4_rls_and_rpcs.sql`

> **Actual Repository Scope:** Only Phases 3 & 4 define PostgreSQL tables in this repository (`profiles`, `departments`, `officer_assignments`, `complaints`, `complaint_attachments`, `complaint_updates`, `complaint_assignment_history`, `audit_logs`, plus 2 views and 1 private storage bucket). Phases 1–2 civic news, notices, services, development projects, alerts, and ward content live in client-side static demo files (`src/data/`). No Phase 5 SQL migrations exist in this repository, so no unimplemented tables were invented.

---

## 2. Fresh-Project Installation (Supabase SQL Editor)
1. Create or open your Supabase project in the **Supabase Dashboard**.
2. Go to **SQL Editor → New Query**.
3. Copy the entire contents of `/supabase/complete/hamro_butwal_complete.sql` and paste it into the editor.
4. Click **Run**.
   - The installer runs inside a single transaction (`BEGIN; ... COMMIT;`). If any step fails, PostgreSQL rolls back cleanly so your database is never left half-installed.
5. Configure frontend environment variables (public anon key only — **never** expose `service_role` in client code):
   ```env
   VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<your-anon-public-key>
   ```

---

## 3. Existing-Project Safety Considerations
- **No destructive statements:** Contains zero `DROP TABLE`, `TRUNCATE`, or `DELETE` statements on user data.
- **Pre-flight conflict guard:** Before creating or modifying objects, a `DO $$` check verifies that `auth.users` and `storage` tables exist, and that if `public.profiles`, `public.complaints`, or `public.departments` already exist, their core column types match (`uuid`, `text`, `smallint`). If a conflict is detected, execution aborts cleanly and rolls back without touching data.
- **Upgrading from Phase 3:** Uses `CREATE TABLE IF NOT EXISTS`, `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`, `CREATE OR REPLACE FUNCTION`, `DROP POLICY IF EXISTS` (including legacy Phase 3 policy names), and guarded `audit_logs_entity_type_check` widening.
- **Existing production backup:** Even though the installer is additive, always take a Supabase database backup/snapshot before running SQL against a database with live production records.

---

## 4. Known Schema-to-Frontend Mismatch (Important)
During inspection, one pre-existing conflict was detected and intentionally **not** silently overwritten:
- `src/services/managementService.ts` (`createDepartment`) sends a `slug` property when inserting into `public.departments`, and `src/types/phase4.ts` (`DepartmentRecord`) declares `slug: string;`.
- However, the existing migration `20261227000003_phase4_management_schema.sql` defines `public.departments` **without** a `slug` column (`id`, `name_en`, `name_ne`, `description`, `is_active`, `sort_order`, `created_at`, `updated_at`).
- Because `/supabase/complete/hamro_butwal_complete.sql` preserves the actual existing database schema verbatim, creating a new department from the Admin UI will fail with `column "slug" of relation "departments" does not exist` until you either:
  1. Remove `slug` from `createDepartment()` in `src/services/managementService.ts` and `DepartmentRecord` in `src/types/phase4.ts` (recommended if keeping the original schema), **or**
  2. Add an explicit future migration adding `slug text UNIQUE` to `public.departments`.

---

## 5. Verifying Successful Installation
Uncomment and run the read-only queries at the bottom of `hamro_butwal_complete.sql` (**Section 13**) inside **SQL Editor** to verify:

| Check | Expected Result |
| --- | --- |
| **Tables & RLS** (`pg_tables`) | 8 tables (`audit_logs`, `complaint_assignment_history`, `complaint_attachments`, `complaint_updates`, `complaints`, `departments`, `officer_assignments`, `profiles`), all with `rowsecurity = true` |
| **Views** (`information_schema.views`) | `citizen_complaints_view`, `public_complaints_summary` |
| **Seeded Departments** | 7 rows (`Roads & Infrastructure` through `Other`) |
| **Functions & RPCs** (`information_schema.routines`) | 20 functions (1 tracking ID helper, 1 timestamp helper, 5 auth/scope helpers, 4 trigger functions, 9 RPCs — verify all 9 RPC names below) |
| **Triggers** (`information_schema.triggers`) | 7 triggers (`on_auth_user_created`, `trg_profiles_updated_at`, `trg_profiles_guard_updates`, `trg_departments_updated_at`, `trg_complaints_updated_at`, `trg_complaints_guard_mutations`, `trg_complaints_lifecycle`) |
| **Policies** (`pg_policies`) | 20 policies across the 8 `public` tables plus 3 policies on `storage.objects` (`storage_attachments_insert_authorized`, `storage_attachments_select_authorized`, `storage_attachments_delete_admin`) — 23 total |
| **Indexes** (`pg_indexes`) | 19 explicit indexes (plus primary key and unique constraint indexes) |
| **Private Storage Bucket** (`storage.buckets`) | `complaint-attachments` with `public = false`, `file_size_limit = 5242880`, `allowed_mime_types = {image/jpeg,image/png,image/webp}` |
| **Foreign Keys** | FKs linking `profiles`, `departments`, `officer_assignments`, `complaints`, `complaint_attachments`, `complaint_updates`, `complaint_assignment_history`, and `audit_logs` |

Expected 9 RPC functions (granted to `authenticated`):
1. `get_admin_dashboard_metrics`
2. `get_officer_dashboard_metrics`
3. `admin_assign_complaint`
4. `admin_update_complaint_status`
5. `admin_verify_resolution`
6. `officer_update_progress`
7. `officer_submit_resolution`
8. `admin_update_officer_account`
9. `admin_promote_user_to_officer`

---

## 6. Remaining Manual Supabase Dashboard Steps
1. **Authentication → Providers → Email:** Confirm Email/Password sign-in is enabled and configure email confirmation as desired.
2. **Authentication → Providers → Google (optional):** Add your Google OAuth Client ID and Secret if enabling Google sign-in.
3. **Authentication → URL Configuration:** Set **Site URL** and add allowed redirect URLs (e.g., `http://localhost:3000/`, `https://<your-domain>/`, and `/#/reset-password`).
4. **Promote your first Admin (SQL Editor only):** Register a normal account first (all signups default to `citizen`), then run:
   ```sql
   UPDATE public.profiles
   SET role = 'admin', account_status = 'active'
   WHERE email = 'your-admin-email@example.com';
   ```
5. **Provision Officer accounts:**
   - Existing registered users: promote from **Admin Portal → Officers**.
   - Brand-new emails: invite via **Authentication → Users → Invite User**, then promote and assign ward/department scope in **Admin Portal → Officers**.
6. **Verify live RLS & Storage end-to-end:** Test Citizen, Officer, and Admin sessions once connected to confirm Citizens cannot read internal notes or unapproved resolution evidence, and Officers cannot resolve or reject complaints directly.

---

## 7. Common SQL Execution Errors & Solutions
- **`Pre-flight check failed: auth.users table not found`:** You ran the file against a plain PostgreSQL instance instead of Supabase. Use a Supabase project SQL Editor.
- **`Pre-flight check failed: Supabase storage tables not found`:** Storage is disabled or not initialized on the project. Open the **Storage** tab in Supabase Dashboard once and re-run.
- **`Schema conflict: public.<table>.<column> exists with type ...`:** Your database already has an incompatible table structure. Inspect the conflicting table manually before migrating; do not drop production data blindly.
- **`permission denied for schema auth` or `must be owner of table objects`:** Ensure you are running as the default privileged role inside Supabase Dashboard **SQL Editor** (not as `anon` or `authenticated`). This script intentionally does not run `ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY`.
- **`function gen_random_bytes(integer) does not exist`:** Confirm `pgcrypto` is installed in the `public` or `extensions` schema. If Supabase places extensions in `extensions`, run `SET search_path = public, extensions;` at the top of your query.
- **`column "slug" of relation "departments" does not exist` (from app runtime):** See Section 4 above.
