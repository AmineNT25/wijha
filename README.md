# WIJHA — AI Career Guide

WIJHA is one guidance platform with a Next.js web experience and a native Expo
mobile application. Both clients are intended to use the same backend; neither
client owns a separate database or AI service.

## Repository layout

- `web/` — existing Next.js website and its current dashboard/API adapter.
- `mobile/` — React Native application built with Expo Router and TypeScript.
- The old Vite entry point remains under `web/src/`; the deployed website is the
  Next.js app under `web/app/`.

## Existing web architecture (inspection)

- **Web stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4.
  `web/src/` also contains a legacy Vite/React entry point; it is separate from
  the Next.js routes and is not the Vercel build entry point.
- **Backend:** no backend source, schema, migrations, or database configuration
  is present in this repository. `web/services/careerApi.ts` calls
  `GET /api/v1/dashboard`, `POST /api/v1/school-reports`, and
  `POST /api/v1/assistant/messages` when `NEXT_PUBLIC_API_BASE_URL` is set.
  Without it, the dashboard and report upload use demo responses; the assistant
  returns a connection notice.
- **Data:** `web/types/career.ts` defines the dashboard/career client shapes and
  `web/data/mockDashboard.ts` supplies sample data. This is not a database
  schema.
- **Authentication:** there is no login, registration, password reset, or
  consent API in this repo. The web adapter reads `access_token` from browser
  `sessionStorage`; that does not establish a reusable authentication contract.
- **AI:** the only integration visible is the assistant message endpoint. No
  provider, model, key, prompt service, or AI backend implementation is present.
- **Brand:** existing assets are in `web/public/wijha-logo.jpg` and
  `web/src/assets/wijha-logo.png`. The web UI uses navy `#0E1E4A`, lime
  `#C8E028`, orange `#F47920`, and a Montserrat/Cairo font stack.
- **Vercel:** the existing `wijha-frontend` project is linked to this GitHub
  repository. Its root directory must be `web/` for the monorepo layout.

No mobile sign-in, parent authorization, report extraction/validation, push
notification delivery, or account deletion should be represented as complete
until the shared backend exposes those capabilities.

## Backend contract needed for production

The mobile app reuses the three web API paths above. Before enabling real
accounts and the remaining protected features, the backend owner needs to
document and provide compatible, authenticated endpoints for:

- Authentication lifecycle: login, registration, password recovery, token
  refresh/revocation, and the current-user/profile response.
- Parent/child linking, age-based consent records, permission checks, and
  authorized parent summaries.
- Career search/detail/favorites and paginated activities.
- Interest/skills questionnaire submissions, personal goals, and progress.
- Report job status/results plus an explicit confirmation endpoint before
  extracted grades become trusted records.
- Reports, notification preferences/device registration, data export, and
  account deletion.

These are API requirements, not implemented services or assumed database
tables. Keep authorization and consent enforcement on the backend; the mobile
client must not infer parent access from a locally selected role.

## Local development

Use Node.js 24 and npm. Install each app independently:

```powershell
cd web
npm ci
npm run dev
```

In another terminal:

```powershell
cd mobile
npm ci
Copy-Item .env.example .env
npm start
```

The mobile app runs in Expo Go where supported or in a development build. Set
`EXPO_PUBLIC_API_BASE_URL` to the HTTPS origin of the existing backend to use
its currently implemented routes. Do not put credentials, API keys, or other
secrets in `EXPO_PUBLIC_*` variables.

## Validation and release

- Web lint/build: `cd web; npm run lint; npm run build`
- Mobile type-check: `cd mobile; npm run typecheck`
- Mobile native builds: see [mobile/README.md](./mobile/README.md) for EAS
  configuration and Android/iOS build commands.
- Vercel's project root directory is `web`; Git deployments then build the
  existing Next.js application.

## Mobile frontend deployment

The Expo app's web export is deployed separately at
[wijha-mobile-frontend on Vercel](https://wijha-mobile-frontend-ahmed-amine-nammats-projects.vercel.app).
That project uses `mobile/`, runs `npx expo export --platform web`, and serves
the generated `dist/` output. This deploy contains only the mobile frontend;
it does not add a backend, and demo content remains clearly identified.

To create an installable Android test APK, sign in to Expo and run
`npx eas-cli build --profile preview --platform android` from `mobile/`. Expo
OTA updates additionally require an EAS project and an installed build with
Expo Updates configured. Do not share Expo credentials or tokens in this repo.

Mobile store release requires an Expo account, an EAS project ID, valid iOS and
Android identifiers, signing credentials, and the backend API contract above.
