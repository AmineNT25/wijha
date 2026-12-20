# WIJHA backend

This folder contains the authenticated FastAPI/PostgreSQL backend. It exposes
the authentication, profile, dashboard, career, and assistant routes used by
the web and mobile applications.

## Local setup

Create a virtual environment, install the requirements, then configure the
database and local AI service:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Set `DATABASE_URL` to a PostgreSQL database you control. Keep `.env` private.
The backend sends assistant questions and the minimum relevant student profile
to the configured `LLM_API_BASE_URL`; for local development the AI service
listens on `http://127.0.0.1:8001`.

Run the backend from this directory:

```powershell
uvicorn main:app --reload --port 8000
```

The API documentation is available at `http://127.0.0.1:8000/docs`.
Assistant messages are available at both `/assistant/chat` and the client
compatibility route `/api/v1/assistant/messages`. The dashboard adapter is
`GET /api/v1/dashboard`. Authenticated PDF report extraction is available at
`POST /api/v1/school-reports`; extracted grades are returned for review and are
not stored or validated by the upload endpoint.

The backend currently uses the LLM service's local Ollama model; it does not
use or require a hosted AI API key.