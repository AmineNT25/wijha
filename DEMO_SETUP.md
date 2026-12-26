# WIJHA — Shared Live Demo Setup & Deployment Guide

This guide documents how the **shared live demonstration environment (`/demo`)** works, how to deploy it on **Vercel + Supabase PostgreSQL**, and how it stays completely isolated from production accounts (`/sign-in`, `/spaces`).

## Architecture Overview

- **Route**: `/demo` (reuses `WijhaSpacesApp`, `SpacesShell`, `ChildParentDashboard`, `SchoolPage`, `CareersPage`, `GoalsPage`, and `AssistantPage` with WIJHA's exact palette, layout, light/dark themes, and FR/EN/AR RTL support).
- **FastAPI backend required for demo?** **No.** The demo runs entirely inside Next.js App Router Route Handlers (`web/app/api/demo/**`). FastAPI remains only for authenticated production `/spaces` accounts.
- **Database isolation**: All demo tables use the `demo_*` prefix (`demo_meta`, `demo_users`, `demo_schools`, `demo_students`, `demo_school_results`, `demo_interests`, `demo_careers`, `demo_career_recommendations`, `demo_goals`, `demo_activity_log`). Production tables (`users`, `profiles`, `school_results`, `careers`, etc.) are never modified by `/demo`.
- **Storage driver selection** (`web/lib/demo/index.ts`):
  - **Production / Vercel (`SUPABASE_SERVICE_ROLE_KEY` set)**: Uses **Supabase PostgreSQL** (`SupabaseDemoRepository`). On Vercel (`VERCEL=1`), missing Supabase env vars fail explicitly with HTTP `503` — never falling back to local disk or memory.
  - **Local development fallback only (`NODE_ENV !== "production"`, not on Vercel, no `SUPABASE_SERVICE_ROLE_KEY`)**: Uses Node 24's built-in persistent SQLite database (`web/.local-demo/wijha-demo.sqlite`, gitignored). The UI clearly displays `Local SQLite (dev)` so it is never confused with production Supabase.
- **Real-time synchronization** (`web/hooks/useLiveDemo.ts`):
  1. **Supabase Realtime** (cross-device push): Browser subscribes to `postgres_changes` on the singleton `public.demo_meta` row (RLS allows anonymous `SELECT` only on `revision`, with zero PII or write access).
  2. **Cross-tab instant sync**: `BroadcastChannel("wijha-live-demo-sync")` updates other tabs in the same browser immediately.
  3. **Lightweight visibility-aware fallback polling**: When Realtime is unavailable or disconnected, visible tabs check `GET /api/demo/state?since=<rev>` (a single-row revision check) every `2.5s`, fetching the full snapshot only when `revision` increases. Polling pauses automatically when a tab is hidden.
  4. **Remote change notifications**: Mutations include an `X-WIJHA-Client-Id` header so visitors see a toast notification when *another* visitor modifies or resets shared data.

## Predefined Fictional Demo Accounts

All demo accounts use `@demo.wijha.local` addresses and are strictly isolated from Supabase Auth:

| Account | Email | Role | Permissions |
| --- | --- | --- | --- |
| Lina Benali | `lina.demo@demo.wijha.local` | `student` | Create/edit/delete students, schools, grades, interests, careers, recommendations, goals |
| Karim Benali | `karim.demo@demo.wijha.local` | `parent` | Same CRUD permissions + parent grade validation toggle |
| Admin Démo WIJHA | `admin.demo@demo.wijha.local` | `admin` | Full CRUD + **Reset Demo Dataset** (`POST /api/demo/reset`) |

Demo sessions use an **HttpOnly, SameSite=Lax, HMAC-SHA256 signed cookie** (`wijha_demo_session`). Unauthenticated visitors can view the shared demo read-only; write routes return `401` without a valid demo session, and `/api/demo/reset` returns `403` for non-admin roles.

## Environment Variables

Configure these in **Vercel Project Settings → Environment Variables** (and in `web/.env.local` for local Supabase testing):

| Variable | Exposure | Required | Description |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Yes (Vercel) | Supabase project URL (`https://paammgahoiiydexvtizf.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public | Yes (Realtime) | Supabase publishable/anon key (NOT a `postgresql://` string and NOT the service-role key) |
| `NEXT_PUBLIC_SITE_URL` | Public | Recommended | Deployed site origin (`https://wijha-frontend-five.vercel.app`) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-only** | Yes (Vercel) | Used exclusively by Next.js Route Handlers to write to `demo_*` tables |
| `DEMO_SESSION_SECRET` | **Server-only** | Recommended | Random 32+ char secret for HMAC signing of demo session cookies |
| `DEMO_ADMIN_PASSCODE` | **Server-only** | Recommended | Optional passcode required before issuing a `role: "admin"` demo session |

> **Security warning**: Never expose `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, or `DEMO_ADMIN_PASSCODE` with a `NEXT_PUBLIC_` prefix or commit `.env.local` to Git.

## Supabase Database Setup

1. Apply the migration `supabase/migrations/20261222090000_shared_live_demo_schema.sql`:
   ```powershell
   npx supabase login
   npx supabase link --project-ref paammgahoiiydexvtizf
   npx supabase db push
   ```
   *(Or paste the SQL file directly into the Supabase Dashboard → SQL Editor and run it.)*
2. Seed the initial fictional dataset (idempotent; add `--reset` to clear & re-seed):
   ```powershell
   cd web
   $env:NEXT_PUBLIC_SUPABASE_URL="https://paammgahoiiydexvtizf.supabase.co"
   $env:SUPABASE_SERVICE_ROLE_KEY="<your-service-role-key>"
   node scripts/seed-demo.mjs
   ```
   Note: The server also auto-seeds on first load if `demo_users` is empty.
3. Confirm `public.demo_meta` is enabled under **Supabase Dashboard → Database → Publications → `supabase_realtime`** (the migration adds it automatically when the publication exists).

## Local Development & Verification

```powershell
cd web
npm ci
npm run lint
npm run build
npm run dev
```

Open `http://localhost:3000/demo` in **two separate browser windows** (e.g., normal + incognito) to verify real-time sync, CRUD, persistence across refreshes, and admin reset.

## Vercel Deployment

1. Set the Vercel project **Root Directory** to `web`.
2. Add the environment variables listed above (ensure `SUPABASE_SERVICE_ROLE_KEY`, `DEMO_SESSION_SECRET`, and `DEMO_ADMIN_PASSCODE` are marked Sensitive).
3. Deploy:
   ```powershell
   npx vercel --prod
   ```
4. Note: `NEXT_PUBLIC_API_BASE_URL` is only needed for authenticated `/spaces` routes backed by FastAPI — `/demo` works independently on Vercel.
