import os
import uuid
from datetime import datetime
from typing import List
import httpx
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from pydantic import BaseModel, Field
from sqlalchemy import func
from sqlalchemy.orm import Session

from database import get_db
from models import SchoolResult, User, UserCareerInteraction, UserInterest
from service import get_current_user, llm_auth_headers

router = APIRouter(prefix="/reports", tags=["WIJHA Rapports d'évolution"])
compat_router = APIRouter(prefix="/api/v1", tags=["WIJHA Frontend compatibility"])
MAX_REPORT_SIZE = 5 * 1024 * 1024


class ReportOut(BaseModel):
    id: str
    report_type: str
    period_label: str
    title: str
    summary: str
    status: str


class SchoolReportAnalysisOut(BaseModel):
    jobId: str
    status: str = "review_required"
    notes: dict[str, float] = Field(default_factory=dict)
    validated: bool = False


def _build_reports(current_user: User, db: Session) -> List[ReportOut]:
    results = db.query(SchoolResult).filter(SchoolResult.user_id == current_user.id).all()
    interests = db.query(UserInterest).filter(UserInterest.user_id == current_user.id).all()
    interactions = (
        db.query(UserCareerInteraction)
        .filter(UserCareerInteraction.user_id == current_user.id)
        .all()
    )

    notes = [r.grade for r in results if getattr(r, "grade", None) is not None]
    avg_text = f"{sum(notes) / len(notes):.2f}/20" if notes else "aucune note saisie"

    nb_interests = len(interests)
    nb_careers = len(interactions)
    current_month = datetime.now().strftime("%B %Y")

    return [
        ReportOut(
            id="monthly",
            report_type="monthly",
            period_label=current_month.upper(),
            title="Rapport mensuel",
            summary=(
                f"Moyenne actuelle : {avg_text}. Tu as enregistré {nb_interests} centre(s) d'intérêt "
                f"et exploré {nb_careers} métier(s)."
            ),
            status="available",
        ),
        ReportOut(
            id="semester",
            report_type="semester",
            period_label="JANVIER — JUIN",
            title="Bilan semestriel",
            summary=(
                f"Synthèse basée sur {len(results)} résultat(s) scolaire(s) (moyenne : {avg_text}) "
                f"et {nb_careers} interaction(s) avec des fiches métiers."
            ),
            status="available",
        ),
        ReportOut(
            id="annual",
            report_type="annual",
            period_label="ANNÉE SCOLAIRE EN COURS",
            title="Synthèse annuelle",
            summary="Disponible à la fin du troisième trimestre.",
            status="coming_soon",
        ),
    ]


@router.get("", response_model=List[ReportOut])
def list_reports(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return _build_reports(current_user, db)


@router.get("/{report_id}", response_model=ReportOut)
def get_report(
    report_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    reports = _build_reports(current_user, db)
    for report in reports:
        if report.id == report_id:
            return report
    raise HTTPException(status_code=404, detail="Rapport introuvable.")


@router.post("/generate", response_model=ReportOut)
def generate_report(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    reports = _build_reports(current_user, db)
    return reports[0]


@compat_router.post(
    "/school-reports",
    response_model=SchoolReportAnalysisOut,
)
async def analyze_school_report(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not (file.filename or "").lower().endswith(".pdf"):
        raise HTTPException(
            status_code=422,
            detail="Only text-based PDF school reports are supported.",
        )

    content = await file.read(MAX_REPORT_SIZE + 1)
    if len(content) > MAX_REPORT_SIZE:
        raise HTTPException(
            status_code=413,
            detail="School reports must be 5 MB or smaller.",
        )

    llm_base_url = os.getenv("LLM_API_BASE_URL", "").rstrip("/")
    if not llm_base_url:
        raise HTTPException(
            status_code=503,
            detail="The school report analysis service is not configured.",
        )

    try:
        async with httpx.AsyncClient(
            timeout=float(os.getenv("LLM_REQUEST_TIMEOUT_SECONDS", "190"))
        ) as client:
            response = await client.post(
                f"{llm_base_url}/bulletin",
                files={
                    "fichier": (
                        file.filename or "school-report.pdf",
                        content,
                        "application/pdf",
                    )
                },
                headers=llm_auth_headers(),
            )
            response.raise_for_status()
    except httpx.TimeoutException as error:
        raise HTTPException(
            status_code=504,
            detail="The school report analysis timed out.",
        ) from error
    except httpx.HTTPStatusError as error:
        if error.response.status_code in {413, 422}:
            try:
                detail = error.response.json().get("detail")
            except ValueError:
                detail = None
            raise HTTPException(
                status_code=error.response.status_code,
                detail=detail or "The school report could not be analyzed.",
            ) from error
        raise HTTPException(
            status_code=503,
            detail="The school report analysis service is unavailable.",
        ) from error
    except httpx.HTTPError as error:
        raise HTTPException(
            status_code=503,
            detail="The school report analysis service is unavailable.",
        ) from error

    try:
        result = response.json()
    except ValueError as error:
        raise HTTPException(
            status_code=502,
            detail="The school report analysis service returned invalid data.",
        ) from error

    if not isinstance(result, dict):
        raise HTTPException(
            status_code=502,
            detail="The school report analysis service returned invalid data.",
        )
    notes = result.get("notes")
    if not isinstance(notes, dict) or not notes:
        raise HTTPException(
            status_code=422,
            detail="No grades could be extracted from this report.",
        )

    # Persist the extracted grades so they appear in the student's results
    # (bulletin table, average and charts). Re-uploading a subject updates it
    # in place rather than creating a duplicate row.
    term_label = datetime.now().strftime("Bulletin importé · %m/%Y")
    saved_notes: dict[str, float] = {}
    for subject, grade in notes.items():
        try:
            grade_value = float(grade)
        except (TypeError, ValueError):
            continue
        subject_name = str(subject).strip()[:100]
        if not subject_name:
            continue
        existing = (
            db.query(SchoolResult)
            .filter(
                SchoolResult.user_id == current_user.id,
                func.lower(SchoolResult.subject) == subject_name.lower(),
            )
            .first()
        )
        if existing:
            existing.grade = grade_value
            existing.max_grade = 20.0
            existing.term = term_label
        else:
            db.add(
                SchoolResult(
                    user_id=current_user.id,
                    subject=subject_name,
                    grade=grade_value,
                    max_grade=20.0,
                    term=term_label,
                )
            )
        saved_notes[subject_name] = grade_value
    db.commit()

    return SchoolReportAnalysisOut(
        jobId=uuid.uuid4().hex,
        status="saved",
        notes=saved_notes or notes,
        validated=True,
    )
