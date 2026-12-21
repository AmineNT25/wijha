# WIJHA Web

The public WIJHA website and guidance dashboard. This is the existing Next.js
client moved into the `web/` workspace folder; no backend or database has been
added or duplicated.

## Development

```powershell
npm ci
npm run dev
```

Set `NEXT_PUBLIC_API_BASE_URL` in a local `.env.local` file to the shared
backend origin. Do not put secret keys in `NEXT_PUBLIC_*` variables. With no
backend origin, the dashboard and school-report form use the existing preview
responses in `services/careerApi.ts`.

The main landing page is `app/page.tsx`; the authenticated guidance dashboard
is available at `/spaces`, and the public local-data presentation is at `/demo`.
The legacy Vite entry point remains in `src/` but is not used by the Next.js
build.

## Checks and deployment

```powershell
npm run lint
npm run build
```

The linked Vercel project should use `web/` as its root directory. The project
builds the Next.js app from this folder.
