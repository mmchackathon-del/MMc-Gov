# Hamro Butwal — Civic Problem-Solving & Municipal Intelligence Platform

> **Official civic problem-solving web platform for Butwal Sub-Metropolitan City, Rupandehi, Nepal.**  
> Built for residents, municipal officers, and city administrators to report civic issues, track complaint lifecycles, manage departmental responsibilities, and maintain complete public transparency.

---

## 🏛️ System Architecture Overview

Hamro Butwal is engineered as a modern, high-performance **Single Page Application (SPA)** adhering to secure-by-default separation of concerns. The platform bridges public-facing civic information with secure, role-based backend management via Supabase PostgreSQL and Row Level Security (RLS).

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                             CLIENT LAYER (React 19)                         │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │   HashRouter SPA Engine (#/, #/dashboard, #/officer, #/admin, etc.)   │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│         │                                           │                       │
│         ▼                                           ▼                       │
│  [Public Static Data Layer]               [Supabase Auth & RLS Client]      │
│  (Wards, News, Projects, Services)        (@supabase/supabase-js v2)        │
└─────────────────────────────────────────────┬───────────────────────────────┘
                                              │ HTTPS / Bearer Token & RPCs
                                              ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         SUPABASE BACKEND PLATFORM                           │
│  ┌───────────────────────┐  ┌───────────────────┐  ┌─────────────────────┐  │
│  │   PostgreSQL 15+ DB   │  │   Row Level Sec.  │  │   Private Storage   │  │
│  │   (8 Core Tables,     │  │   (RLS Policies,  │  │   Bucket            │  │
│  │    2 Views, 9 RPCs)   │  │    Active Scopes) │  │   (Signed URLs)     │  │
│  └───────────────────────┘  └───────────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 📂 Project Directory Structure

```
/
├── index.html                      # Entry point (meta tags, viewport, OpenGraph cards)
├── metadata.json                   # App capabilities & platform config
├── package.json                    # Runtime & dev dependencies
├── tsconfig.json                   # TypeScript strict compiler config
├── vite.config.ts                  # Vite 8 bundler & Tailwind v4 plugin config
├── .env.example                    # Environment variable template
├── supabase/
│   ├── README.md                   # Phase 3 database installation guide
│   ├── complete/
│   │   ├── README.md               # Consolidated installer guide & pre-flight checks
│   │   └── hamro_butwal_complete.sql # Single-transaction full schema, RLS & RPC installer
│   ├── migrations/                 # Historical incremental SQL migrations (Phases 3 & 4)
│   │   ├── 20261227000001_phase3_schema.sql
│   │   ├── 20261227000002_phase3_rls_and_storage.sql
│   │   ├── 20261227000003_phase4_management_schema.sql
│   │   └── 20261227000004_phase4_rls_and_rpcs.sql
│   └── fixes/                      # Targeted hardening SQL scripts & verification guides
│       ├── README.md               # Fixes overview & execution manual
│       ├── 001_fix_auth_profile_creation.sql
│       ├── 002_fix_profile_role_retrieval_and_grants.sql
│       └── 003_fix_rls_and_complaint_workflow_guards.sql
└── src/
    ├── main.tsx                    # React 19 root mount point
    ├── index.css                   # Tailwind CSS v4 entry (@import "tailwindcss";)
    ├── App.tsx                     # HashRouter SPA coordinator & layout shell
    ├── types/                      # TypeScript definitions (civic, phase3, phase4)
    ├── i18n/                       # Dual-language dictionaries (English & Nepali)
    ├── data/                       # Verified local static fixtures (Wards, News, Projects, Services)
    ├── lib/                        # Supabase client singleton (`supabase.ts`)
    ├── context/                    # React AuthProvider (`AuthContext.tsx`)
    ├── services/                   # Database repository & service layers (`authService.ts`, `complaintService.ts`, `managementService.ts`, `civicRepository.ts`)
    ├── utils/                      # Pure business logic & validation (`authLogic.ts`, `complaintLogic.ts`, `managementLogic.ts`, `civicLogic.ts`)
    ├── pages/                      # Role-specific & public page modules
    │   ├── auth/                   # LoginPage, RegisterPage, ForgotPasswordPage, ResetPasswordPage
    │   ├── citizen/                # CitizenDashboard, SubmitComplaint, ComplaintDetail, ProfileSettings
    │   ├── officer/                # OfficerDashboard
    │   ├── admin/                  # AdminDashboard (Complaints, Officers, Departments, Wards, Activity, Settings)
    │   └── [Public pages]          # HomePage, CityPage, ServicesPage, ExplorePage, CivicConnectPage, NewsPage, DevelopmentPage, AboutPage
    └── components/                 # Reusable UI components & modals
```

---

## 👥 Four-Tier Access & Authorization Model

Hamro Butwal enforces strict separation between public browsing and authenticated municipal workflows:

1. **Guest (Unauthenticated):**
   - Free, unrestricted access to all public information (Butwal Wards 1–19 directory, municipal services, development projects, news, public notices, emergency announcements, and approved public complaint summaries).
   - No database profile row exists; zero PII exposure.
2. **Citizen (Authenticated):**
   - Self-registered accounts (role defaults securely to `'citizen'` via the database trigger `handle_new_user()`).
   - Can submit persistent complaints with category, ward, location description, optional map coordinates, and up to 4 photograph attachments.
   - Private dashboard to track complaint timelines, statuses (`submitted`, `under_review`, `assigned`, `in_progress`, `resolved`, `rejected`), and review approved resolution evidence.
3. **Officer (Authenticated & Active):**
   - Operational municipal staff assigned to specific Wards (1–19) and/or Departments (`Roads & Infrastructure`, `Waste Management`, `Water & Drainage`, `Electricity & Streetlights`, `Health & Sanitation`, `Public Services`, `Other`).
   - Workspace queue restricted strictly to complaints assigned to their UID/scope.
   - Can update progress notes, set status to `under_review` or `in_progress`, and submit resolution summaries with private evidence for admin verification.
4. **Admin (Authenticated & Active):**
   - Citywide platform authority.
   - Reviews complaints, assigns them to authorized officers, verifies or returns officer resolution submissions, promotes users to officers, manages operational departments, inspects immutable audit logs, and controls public complaint visibility.

---

## 🔒 Security & Database Integrity Highlights

- **Row Level Security (RLS):** Enabled on all 8 core PostgreSQL tables. Direct client access is guarded by SECURITY DEFINER helper functions (`current_user_role()`, `is_admin()`, `is_officer()`, `can_access_complaint()`) ensuring zero recursive policy lookups.
- **Immutable Audit Triggers:** Every role transition, status change, and complaint assignment is immutably recorded in `audit_logs` and `complaint_updates`.
- **Private Storage Buckets:** Complaint photographs and resolution evidence are stored in the private `complaint-attachments` bucket (Public = OFF) and served solely via time-limited signed URLs (`createSignedUrl`, 5-minute expiration).
- **Client-Side Validation:** Pure utility modules (`authLogic.ts`, `complaintLogic.ts`, `managementLogic.ts`) provide robust input sanitization, length checks, email/phone validation, and coordinate bounds verification for Butwal geographic limits (latitude 27.55–27.85, longitude 83.30–83.60).

---

## 🚀 Getting Started & Local Development

### Prerequisites
- Node.js 18+ / npm or Bun.
- A Supabase project (for database features and authentication).

### Installation
1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables (`.env`):
   ```env
   VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<your-anon-public-key>
   ```
3. Run database migrations:
   - Paste either `/supabase/complete/hamro_butwal_complete.sql` or incremental migrations (`/supabase/migrations/*` followed by `/supabase/fixes/*`) into your **Supabase Dashboard → SQL Editor** and click **Run**.
4. Start the local development server on port `3000`:
   ```bash
   npm run dev
   ```
5. Build for production:
   ```bash
   npm run build
   ```
6. Run unit test suite (Node test runner):
   ```bash
   npx tsx --test src/utils/civicLogic.test.ts src/utils/authLogic.test.ts src/utils/complaintLogic.test.ts src/utils/managementLogic.test.ts src/services/civicRepository.test.ts
   ```
