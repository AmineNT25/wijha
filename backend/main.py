import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import engine, Base, SessionLocal
import models
from seed import seed_careers
from routes import router as auth_router
from dashboard_router import router as dashboard_router
from assistant_router import compat_router as assistant_compat_router
from assistant_router import router as assistant_router
from reports_router import compat_router as reports_compat_router
from reports_router import router as reports_router


Base.metadata.create_all(bind=engine)

# Seed the careers catalogue once so the dashboard and Careers page have data.
with SessionLocal() as _seed_db:
    seed_careers(_seed_db)

app = FastAPI(title="IA_GUIDE Backend")

allowed_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://wijha-frontend-five.vercel.app",
]

frontend_url = os.getenv("FRONTEND_URL")
if frontend_url:
    allowed_origins.append(frontend_url)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(dashboard_router)
app.include_router(assistant_router)
app.include_router(assistant_compat_router)
app.include_router(reports_router)
app.include_router(reports_compat_router)


@app.get("/")
def root():
    return {"status": "ok"}


@app.get("/health")
def health():
    return {"status": "ok"}
