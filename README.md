# WIJHA — AI Career Guide

<p align="center">
  <img src="web/public/wijha-logo.jpg" alt="WIJHA Logo" width="170" />
</p>

<h3 align="center">Discover Your Potential. Shape Your Future.</h3>

WIJHA is a multilingual career-guidance platform for young people, with
responsive web and mobile applications, an authenticated backend, and a
separate AI service. It supports French, English, and Arabic (RTL), plus light
and dark themes.

> AI guides, supports, and inspires — but never decides for the child.

## Supabase configuration

Create a Supabase project and configure Auth email/password. Set these public
variables in `web/.env.local` and `mobile/.env`:

```text
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

For the Vercel production environment, set `NEXT_PUBLIC_SITE_URL` to
`https://wijha-frontend-five.vercel.app`. In Supabase Auth URL Configuration,
set the Site URL to that production URL and add
`https://wijha-frontend-five.vercel.app/**` and `http://localhost:3000/**` to
the allowed redirect URLs. Auth email templates should link through
`{{ .ConfirmationURL }}` so Supabase validates each one-time token before
redirecting to the app. After verification, the callback sends the user to
`/sign-in`. Start signup from the production site to keep the confirmation flow
on the production domain; emails already sent keep their original redirect and
must be resent after changing configuration.

Set `NEXT_PUBLIC_API_BASE_URL` in the Vercel production environment to the
HTTPS origin of the deployed FastAPI backend. Authenticated dashboards require
this API and never fall back to shared demo data; the seeded example is only
available at `/demo`.

Configure the backend separately in `backend/.env`:

```text
SUPABASE_URL=https://your-project-ref.supabase.co
DATABASE_URL=postgresql+psycopg://postgres:password@db.project-ref.supabase.co:5432/postgres
```

Use the database connection string and publishable key from Supabase. Never put
the Supabase service-role key or JWT secret in a frontend environment variable.
For legacy Supabase projects using HS256, set `SUPABASE_JWT_SECRET` only on the
backend; asymmetric JWKS verification is used automatically otherwise.

### Database migrations

The backend schema is tracked in `supabase/migrations`. Link the CLI to the
existing project and apply pending migrations (this project uses ref
`paammgahoiiydexvtizf`):

```powershell
npx supabase login
npx supabase link --project-ref paammgahoiiydexvtizf
npx supabase db push
```

The migration creates the backend tables, including `supabase_user_map`.
Review the migration before applying it to any database with existing data.
Backend startup still uses SQLAlchemy `create_all` for compatibility.

### Presentation demo

The public `/demo` route uses the fictional, local fixture in
`web/data/mockDashboard.ts`. It does not sign in, call the backend, upload
files, or write to Supabase. The landing page's **Live demo** buttons open this
route; `/spaces` remains protected by Supabase authentication.

## Objectives

- Discover individual interests and potential.
- Identify strengths and areas for improvement.
- Explore educational paths and career opportunities.
- Provide personalized AI-powered guidance.
- Support academic progress and responsible parental involvement.

## Architecture

```mermaid
flowchart TB
    WEB["Next.js web app"] --> API["FastAPI backend"]
    MOBILE["Expo mobile app"] --> API
    API --> DB["PostgreSQL"]
    API --> AI["Local-model AI service"]
```

The backend centralizes API access and authentication. The AI service runs
separately and is called by the backend; clients should not call it directly.

## Repository layout

- `web/` — Next.js App Router website and dashboard.
- `mobile/` — React Native application built with Expo Router and TypeScript.
- `backend/` — FastAPI service, PostgreSQL models, and frontend compatibility
  routes.
- `llm/` — AI service, career knowledge base, and Ollama integration.

## Local development

Use Node.js 24 and Python. Configuration examples are in `backend/.env.example`
and `llm/.env.example`. Copy the backend example to `backend/.env` and set
`DATABASE_URL` to a PostgreSQL database you control. Keep `.env` files private;
never put secrets in `NEXT_PUBLIC_*` or `EXPO_PUBLIC_*` variables.

Start the LLM service in one terminal (install Ollama and its model first):

```powershell
cd llm
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
ollama pull qwen3.5:4b
uvicorn api:app --reload --port 8001
```

Start the backend in another terminal:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn main:app --reload --port 8000
```

The backend API docs are available at `http://127.0.0.1:8000/docs`. Its
`LLM_API_BASE_URL` must be reachable from the backend process; use an internal
service URL rather than `localhost` when deployed separately.

For web development, create `web/.env.local`:

```text
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000
```

Then run:

```powershell
cd web
npm ci
npm run dev
```

For mobile, create `mobile/.env` and set `EXPO_PUBLIC_API_BASE_URL` to the
backend origin. Use `http://10.0.2.2:8000` on the Android emulator, your LAN
address on a physical device, and HTTPS for deployed builds:

```powershell
cd mobile
npm ci
npm start
```

## Validation

- Web lint/build: `cd web; npm run lint; npm run build`
- Mobile type-check: `cd mobile; npm run typecheck`
- AI service tests: `cd llm; pytest`

## Deployment and privacy

Configure Vercel's web project root as `web/`. The mobile web export is a
separate deployment rooted at `mobile/`; set its
`EXPO_PUBLIC_API_BASE_URL` to an HTTPS backend origin. Run the backend and LLM
service on reachable private infrastructure and configure `LLM_API_BASE_URL`
accordingly. No database URL, Ollama endpoint, or AI credentials belong in
public frontend environment variables.

Production deployment must enforce authentication, authorization, age-
appropriate consent, and parent-child permissions on the backend, not through
frontend role selection alone. The report endpoint currently returns extracted
grades for review but does not validate or save them. Supabase-backed auth
screens are implemented in the web client; configure and verify the Supabase
project's URL, publishable key, email templates, and redirect URLs before use.
Server-backed goals and notification delivery are not implemented yet.
See [backend/README.md](./backend/README.md) and
[mobile/README.md](./mobile/README.md) for integration details.

<h3 align="center">WIJHA — Your Potential. Your Path. Your Future.</h3>
