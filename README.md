# WIJHA — AI Career Guide

WIJHA is a multilingual (French, English, Arabic) career-guidance platform
with a responsive Next.js web application, an Expo mobile application, an
authenticated FastAPI backend, and a separate local-model AI service.

## Repository layout

- `web/` — Next.js 16 App Router website and dashboard.
- `mobile/` — React Native application built with Expo Router and TypeScript.
- `backend/` — authenticated FastAPI service, PostgreSQL models, and routes.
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

Arabic uses RTL layout. Language and light/dark theme choices persist between
visits.

## Validation

- Web lint/build: `cd web; npm run lint; npm run build`
- Mobile type-check: `cd mobile; npm run typecheck`
- AI service tests: `cd llm; pytest`

## Deployment

Configure Vercel's web project root as `web/`. The mobile web export is a
separate deployment rooted at `mobile/`; set its
`EXPO_PUBLIC_API_BASE_URL` to an HTTPS backend origin. Run the backend and LLM
service on reachable private infrastructure and configure `LLM_API_BASE_URL`
accordingly. No database URL, Ollama endpoint, or AI credentials belong in
public frontend environment variables.

The included backend does not yet implement every feature shown in the
redesign, including a complete report-review flow, user-facing auth screens,
and server-backed goals or notification delivery. See [backend/README.md](./backend/README.md)
and [mobile/README.md](./mobile/README.md) for current integration boundaries.
