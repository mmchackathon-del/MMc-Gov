# Hamro Butwal — Supabase Phase 3 Setup Guide

## 1. Environment Variables
Set these public client variables in your `.env` (local) and deployment host (never commit real secrets or put `service_role` keys in frontend code):

```bash
VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-public-key>
```

## 2. Apply Migrations
In the Supabase SQL Editor (or via Supabase CLI `supabase db push`), execute in order:

1. `supabase/migrations/20261227000001_phase3_schema.sql`
2. `supabase/migrations/20261227000002_phase3_rls_and_storage.sql`
3. `supabase/migrations/20261227000003_phase4_management_schema.sql`
4. `supabase/migrations/20261227000004_phase4_rls_and_rpcs.sql`

These migrations are non-destructive and additive (`CREATE TABLE IF NOT EXISTS`, `ADD COLUMN IF NOT EXISTS`, `CREATE OR REPLACE FUNCTION`, `DROP POLICY IF EXISTS`).

## 2b. Provisioning Officer Accounts Securely (Phase 4)
- **Existing registered user:** Use **Admin Dashboard → Officers → Promote Existing Account by Email**.
- **Brand-new Officer email:** Invite the user from **Supabase Dashboard → Authentication → Users → Invite User** (never place `service_role` keys in frontend code), then promote and assign their ward/department from the Admin Dashboard.

## 3. Configure Supabase Auth
- **Email/Password**: Enabled by default under **Authentication → Providers → Email**. Configure email confirmation settings as needed for your environment.
- **Google OAuth (optional)**: Under **Authentication → Providers → Google**, enable Google and paste your Google Cloud OAuth Client ID and Client Secret.
- **Redirect URLs**: Under **Authentication → URL Configuration**, set your Site URL and add redirect URLs for both local dev and production (e.g. `http://localhost:3000/`, `https://<your-domain>/`).
- **Password Recovery**: The app handles recovery links cleanly on `/#/reset-password` (or query hash recovery tokens).

## 4. Private Storage Verification
Confirm under **Storage** that the bucket `complaint-attachments` exists with **Public = OFF**, file size limit `5 MB`, and MIME types `image/jpeg, image/png, image/webp`. Attachments are served solely through short-lived signed URLs.

## 5. Promote the First Admin (SQL Editor Only)
New signups always receive the `citizen` role automatically. To promote your first Admin account after registering normally:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'your-admin-email@example.com';
```

Never expose role selection in frontend registration forms.
