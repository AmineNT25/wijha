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
from rate_limit import REPORT_UPLOAD, enforce_rate_limit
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
    # Extracted grades are returned on a /20 scale; the review screen may edit
    # both the grade and its max before confirming.
    maxGrade: float = 20.0
    # Subjects already saved for this user that a confirmation would overwrite.
    existingSubjects: list[str] = Field(default_factory=list)
    validated: bool = False


class GradeIn(BaseModel):
    subject: str = Field(..., min_length=1, max_length=100)
    grade: float
    max_grade: float = 20.0


class ConfirmReportIn(BaseModel):
    grades: list[GradeIn] = Field(..., min_length=1)
    term: str | None = None


class ConfirmReportOut(BaseModel):
    status: str = "saved"
    saved: dict[str, float] = Field(default_factory=dict)
    validated: bool = True


def _grade_on_20(result: SchoolResult) -> float | None:
    """Normalise a stored grade to a /20 scale.

    Returns None when the grade is missing or the max grade is missing/zero,
    so such rows are skipped rather than skewing the average.
    """
    grade = getattr(result, "grade", None)
    max_grade = getattr(result, "max_grade", None)
    if grade is None or not max_grade or max_grade <= 0:
        return None
    return grade / max_grade * 20


def _build_reports(current_user: User, db: Session) -> List[ReportOut]:
    results = db.query(SchoolResult).filter(SchoolResult.user_id == current_user.id).all()
    interests = db.query(UserInterest).filter(UserInterest.user_id == current_user.id).all()
    interactions = (
        db.query(UserCareerInteraction)
        .filter(UserCareerInteraction.user_id == current_user.id)
        .all()
    )

    notes = [value for r in results if (value := _grade_on_20(r)) is not None]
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
    profile = getattr(current_user, "profile", None)
    language = getattr(profile, "preferred_language", None) or "fr"
    enforce_rate_limit(db, current_user.id, REPORT_UPLOAD, language)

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

    # Return the extracted grades for review WITHOUT saving anything. The
    # student edits/confirms them via POST /api/v1/school-reports/confirm.
    extracted: dict[str, float] = {}
    for subject, grade in notes.items():
        try:
            grade_value = float(grade)
        except (TypeError, ValueError):
            continue
        subject_name = str(subject).strip()[:100]
        if subject_name:
            extracted[subject_name] = grade_value

    if not extracted:
        raise HTTPException(
            status_code=422,
            detail="No grades could be extracted from this report.",
        )

    # Flag subjects the student already has saved: confirming will replace them.
    existing_rows = (
        db.query(SchoolResult.subject)
        .filter(SchoolResult.user_id == current_user.id)
        .all()
    )
    existing_lower = {row[0].lower() for row in existing_rows}
    existing_subjects = [s for s in extracted if s.lower() in existing_lower]

    return SchoolReportAnalysisOut(
        jobId=uuid.uuid4().hex,
        status="review_required",
        notes=extracted,
        maxGrade=20.0,
        existingSubjects=existing_subjects,
        validated=False,
    )


@compat_router.post(
    "/school-reports/confirm",
    response_model=ConfirmReportOut,
)
def confirm_school_report(
    payload: ConfirmReportIn,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Validate the reviewed grades and save them for the current user.

    Each subject must be non-empty, max_grade must be positive, and the grade
    must lie between 0 and its max_grade. Re-uploading a subject updates it in
    place (case-insensitive) rather than creating a duplicate row.
    """
    term_label = payload.term or datetime.now().strftime("Bulletin importé · %m/%Y")
    cleaned: list[tuple[str, float, float]] = []
    seen: set[str] = set()
    for item in payload.grades:
        subject_name = item.subject.strip()[:100]
        if not subject_name:
            raise HTTPException(status_code=422, detail="Subject name is required.")
        if item.max_grade <= 0:
            raise HTTPException(
                status_code=422,
                detail=f"Max grade for « {subject_name} » must be greater than 0.",
            )
        if not (0 <= item.grade <= item.max_grade):
            raise HTTPException(
                status_code=422,
                detail=(
                    f"Grade for « {subject_name} » must be between 0 and "
                    f"{item.max_grade:g}."
                ),
            )
        if subject_name.lower() in seen:
            raise HTTPException(
                status_code=422,
                detail=f"Subject « {subject_name} » appears more than once.",
            )
        seen.add(subject_name.lower())
        cleaned.append((subject_name, float(item.grade), float(item.max_grade)))

    saved: dict[str, float] = {}
    for subject_name, grade_value, max_grade_value in cleaned:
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
            existing.max_grade = max_grade_value
            existing.term = term_label
            existing.validated_by_parent = False
        else:
            db.add(
                SchoolResult(
                    user_id=current_user.id,
                    subject=subject_name,
                    grade=grade_value,
                    max_grade=max_grade_value,
                    term=term_label,
                )
            )
        saved[subject_name] = grade_value
    db.commit()

    return ConfirmReportOut(status="saved", saved=saved, validated=True)
