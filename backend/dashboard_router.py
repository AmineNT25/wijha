import os
import unicodedata
from typing import Optional

import httpx
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database import get_db
from models import (
    Career,
    SchoolResult,
    User,
    UserCareerInteraction,
    UserInterest,
)
from service import get_current_user, llm_auth_headers

router = APIRouter(tags=["WIJHA Dashboard, Intérêts & Métiers"])

PASSING_THRESHOLD_ON_20 = 10.0


def _normalize_subject(text: str) -> str:
    text = unicodedata.normalize("NFKD", text or "")
    text = "".join(ch for ch in text if not unicodedata.combining(ch))
    return text.strip().lower()


# --- Engine B: filiere recommendations via the LLM /recommander service ------
# The dashboard's career/path recommendations come from the richer scoring
# engine (llm/src/scoring.py), called over HTTP with avec_explication=False so
# it runs the deterministic Python scoring only (no language-model call).

# Free-text subject names -> the note keys the scoring engine expects.
_SUBJECT_KEYS = {
    "math": "mathematiques", "maths": "mathematiques", "mathematique": "mathematiques",
    "mathematiques": "mathematiques",
    "physique": "physique", "physique chimie": "physique", "physique-chimie": "physique",
    "pc": "physique",
    "svt": "svt", "sciences de la vie et de la terre": "svt", "sciences de la vie": "svt",
    "francais": "francais", "arabe": "arabe", "anglais": "anglais",
    "histoire": "histoire_geo", "geographie": "histoire_geo",
    "histoire geographie": "histoire_geo", "histoire-geo": "histoire_geo",
    "histoire geo": "histoire_geo", "histoire_geo": "histoire_geo",
    "informatique": "informatique", "info": "informatique",
    "technologie": "technologie", "techno": "technologie",
}

# Free-text interest categories -> the detailed interest keys the engine knows.
_INTEREST_KEYS = {
    "programmation": "programmation", "cybersecurite": "cybersecurite",
    "sciences": "sciences", "science": "sciences",
    "sante": "sante", "electronique": "electronique",
    "commerce": "commerce", "langues": "langues", "langue": "langues",
    "creativite": "creativite",
    "societe": "societe", "droit et societe": "societe", "droit": "societe",
}

_CAREER_COLORS = ("#C8E028", "#F47920", "#4E74E8")


def _student_notes_on_20(results: list[SchoolResult]) -> dict[str, float]:
    """Map stored subjects to scoring keys, averaged and normalised to /20."""
    buckets: dict[str, list[float]] = {}
    for r in results:
        if r.max_grade and r.max_grade > 0:
            key = _SUBJECT_KEYS.get(_normalize_subject(r.subject))
            if key:
                buckets.setdefault(key, []).append((r.grade / r.max_grade) * 20)
    return {k: round(sum(v) / len(v), 2) for k, v in buckets.items() if v}


def _student_interests_1_5(interests: list[UserInterest]) -> dict[str, float]:
    """Map stored interests (0-100) to scoring keys on the engine's 1-5 scale."""
    out: dict[str, float] = {}
    for i in interests:
        key = _INTEREST_KEYS.get(_normalize_subject(i.category))
        if key:
            clamped = max(0, min(100, i.score))
            out[key] = round(1 + (clamped / 100) * 4, 2)  # 0 -> 1.0, 100 -> 5.0
    return out


def _niveau_from_profile(profile) -> str:
    level = _normalize_subject(getattr(profile, "school_level", "") or "")
    if "college" in level:
        return "college"
    if "super" in level or "universit" in level:
        return "superieur"
    return "lycee"


def _recommander_filieres(
    notes: dict[str, float],
    interets: dict[str, float],
    niveau: str,
) -> list[dict]:
    """Ask the LLM service to rank filieres; return [] if it is unavailable."""
    base_url = os.getenv("LLM_API_BASE_URL", "").rstrip("/")
    if not base_url:
        return []
    try:
        response = httpx.post(
            f"{base_url}/recommander",
            json={
                "notes": notes,
                "interets": interets,
                "niveau": niveau,
                "nombre": 8,
                "avec_explication": False,
            },
            headers=llm_auth_headers(),
            timeout=float(os.getenv("DASHBOARD_LLM_TIMEOUT_SECONDS", "15")),
        )
        response.raise_for_status()
        payload = response.json()
    except (httpx.HTTPError, ValueError):
        return []
    recommandations = payload.get("recommandations") if isinstance(payload, dict) else None
    return recommandations if isinstance(recommandations, list) else []


def _filieres_to_careers(recommandations: list[dict]) -> list[dict]:
    """Shape ranked filieres into the dashboard's career card contract."""
    careers: list[dict] = []
    index = 0
    for rec in recommandations:
        score = rec.get("score")
        if not isinstance(score, (int, float)):
            continue  # skip filieres with insufficient data
        name = str(rec.get("nom") or "")
        metier_names = [
            str(m.get("nom")) for m in (rec.get("metiers") or []) if m.get("nom")
        ]
        description = (
            "Métiers : " + ", ".join(metier_names[:4]) if metier_names else ""
        )
        careers.append(
            {
                "id": f"filiere_{rec.get('id')}",
                "title": name,
                "category": "Filière",
                "initials": "".join(w[0] for w in name.split()[:2]).upper(),
                "match": score,
                "studyYears": 0,
                "description": description,
                "longDescription": description,
                "color": _CAREER_COLORS[index % len(_CAREER_COLORS)],
                "isDiscovered": False,
                "isFavorite": False,
            }
        )
        index += 1
    return careers




class InterestItemIn(BaseModel):
    category: str = Field(..., min_length=1, max_length=120)
    score: int = Field(..., ge=0, le=100)


class InterestsUpdateIn(BaseModel):
    interests: list[InterestItemIn]


class InterestOut(BaseModel):
    id: int
    category: str
    score: int

    class Config:
        from_attributes = True


class CareerOut(BaseModel):
    id: int
    code: str
    title: str
    domain: str
    description: Optional[str] = None
    required_subjects: Optional[str] = None
    min_average_recommended: float
    is_discovered: bool = False
    is_favorite: bool = False
    match_score: float = 0.0


class DashboardSummaryOut(BaseModel):
    full_name: Optional[str] = None
    role: str
    profile_completion_percentage: int
    remaining_steps: int
    subjects_count: int
    average_on_20: float
    can_advance: bool
    passing_threshold: float = PASSING_THRESHOLD_ON_20
    discovered_careers_count: int
    favorites_count: int
    interests: list[InterestOut]



def _compute_average(results: list[SchoolResult]) -> tuple[float, int, bool]:
    valid = [r for r in results if r.max_grade and r.max_grade > 0]
    if not valid:
        return 0.0, 0, False
    scores_20 = [(r.grade / r.max_grade) * 20.0 for r in valid]
    avg = round(sum(scores_20) / len(scores_20), 2)
    subjects_count = len({r.subject.strip().lower() for r in valid if r.subject})
    return avg, subjects_count, avg >= PASSING_THRESHOLD_ON_20


def _compute_profile_completion(
    user: User,
    results_count: int,
    interests_count: int,
    discovered_count: int,
) -> tuple[int, int]:
    profile = getattr(user, "profile", None)
    checks = [
        bool(getattr(profile, "full_name", None)),
        bool(getattr(profile, "school_level", None)),
        results_count > 0,
        interests_count > 0,
        discovered_count >= 3,
    ]
    completed = sum(1 for ok in checks if ok)
    percentage = int(round((completed / len(checks)) * 100))
    remaining_steps = max(0, len(checks) - completed)
    return percentage, remaining_steps




@router.get("/dashboard/summary", response_model=DashboardSummaryOut)
def get_dashboard_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    results = db.query(SchoolResult).filter(SchoolResult.user_id == current_user.id).all()
    avg, subjects_count, can_advance = _compute_average(results)

    interests = db.query(UserInterest).filter(UserInterest.user_id == current_user.id).all()
    interactions = (
        db.query(UserCareerInteraction)
        .filter(UserCareerInteraction.user_id == current_user.id)
        .all()
    )
    discovered_count = sum(1 for item in interactions if item.is_discovered)
    favorites_count = sum(1 for item in interactions if item.is_favorite)

    completion_pct, remaining_steps = _compute_profile_completion(
        current_user,
        results_count=len(results),
        interests_count=len(interests),
        discovered_count=discovered_count,
    )

    profile = getattr(current_user, "profile", None)
    role_value = current_user.role.value if hasattr(current_user.role, "value") else str(current_user.role)

    return DashboardSummaryOut(
        full_name=getattr(profile, "full_name", None),
        role=role_value,
        profile_completion_percentage=completion_pct,
        remaining_steps=remaining_steps,
        subjects_count=subjects_count,
        average_on_20=avg,
        can_advance=can_advance,
        passing_threshold=PASSING_THRESHOLD_ON_20,
        discovered_careers_count=discovered_count,
        favorites_count=favorites_count,
        interests=[InterestOut.model_validate(i) for i in interests],
    )




@router.get("/interests", response_model=list[InterestOut])
def list_interests(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return db.query(UserInterest).filter(UserInterest.user_id == current_user.id).all()


@router.put("/interests", response_model=list[InterestOut])
def upsert_interests(
    payload: InterestsUpdateIn,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    existing_map = {
        item.category.strip().lower(): item
        for item in db.query(UserInterest).filter(UserInterest.user_id == current_user.id).all()
    }

    for item in payload.interests:
        key = item.category.strip().lower()
        if key in existing_map:
            existing_map[key].category = item.category.strip()
            existing_map[key].score = item.score
        else:
            new_interest = UserInterest(
                user_id=current_user.id,
                category=item.category.strip(),
                score=item.score,
            )
            db.add(new_interest)

    db.commit()
    return db.query(UserInterest).filter(UserInterest.user_id == current_user.id).all()




@router.get("/careers", response_model=list[CareerOut])
def list_careers(
    domain: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Career)
    if domain:
        query = query.filter(Career.domain.ilike(f"%{domain.strip()}%"))
    careers = query.all()

    interactions_map = {
        inter.career_id: inter
        for inter in db.query(UserCareerInteraction)
        .filter(UserCareerInteraction.user_id == current_user.id)
        .all()
    }

    # The career catalogue no longer computes a grade-based match here; path
    # recommendations and their scores come from the LLM filiere engine via
    # /api/v1/dashboard. This endpoint reports only the stored interaction
    # match (0 by default).
    output: list[CareerOut] = []
    for c in careers:
        inter = interactions_map.get(c.id)
        output.append(
            CareerOut(
                id=c.id,
                code=c.code,
                title=c.title,
                domain=c.domain,
                description=c.description,
                required_subjects=c.required_subjects,
                min_average_recommended=c.min_average_recommended,
                is_discovered=inter.is_discovered if inter else False,
                is_favorite=inter.is_favorite if inter else False,
                match_score=inter.match_score if inter else 0.0,
            )
        )
    return output


def _get_or_create_interaction(
    db: Session,
    user_id: int,
    career_id: int,
) -> UserCareerInteraction:
    career = db.query(Career).filter(Career.id == career_id).first()
    if not career:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Métier introuvable.")

    inter = (
        db.query(UserCareerInteraction)
        .filter(
            UserCareerInteraction.user_id == user_id,
            UserCareerInteraction.career_id == career_id,
        )
        .first()
    )
    if not inter:
        inter = UserCareerInteraction(
            user_id=user_id,
            career_id=career_id,
            is_discovered=False,
            is_favorite=False,
            match_score=0.0,
        )
        db.add(inter)
        db.flush()
    return inter


@router.post("/careers/{career_id}/discover", response_model=CareerOut)
def mark_career_discovered(
    career_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    career = db.query(Career).filter(Career.id == career_id).first()
    inter = _get_or_create_interaction(db, current_user.id, career_id)
    inter.is_discovered = True
    db.commit()
    db.refresh(inter)

    return CareerOut(
        id=career.id,
        code=career.code,
        title=career.title,
        domain=career.domain,
        description=career.description,
        required_subjects=career.required_subjects,
        min_average_recommended=career.min_average_recommended,
        is_discovered=inter.is_discovered,
        is_favorite=inter.is_favorite,
        match_score=inter.match_score,
    )


@router.post("/careers/{career_id}/favorite", response_model=CareerOut)
def toggle_career_favorite(
    career_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    career = db.query(Career).filter(Career.id == career_id).first()
    inter = _get_or_create_interaction(db, current_user.id, career_id)
    inter.is_favorite = not inter.is_favorite
    inter.is_discovered = True
    db.commit()
    db.refresh(inter)

    return CareerOut(
        id=career.id,
        code=career.code,
        title=career.title,
        domain=career.domain,
        description=career.description,
        required_subjects=career.required_subjects,
        min_average_recommended=career.min_average_recommended,
        is_discovered=inter.is_discovered,
        is_favorite=inter.is_favorite,
        match_score=inter.match_score,
    )


@router.get("/api/v1/dashboard")
def get_frontend_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    results = db.query(SchoolResult).filter(SchoolResult.user_id == current_user.id).all()
    interests = db.query(UserInterest).filter(UserInterest.user_id == current_user.id).all()
    user_interactions = (
        db.query(UserCareerInteraction)
        .filter(
            UserCareerInteraction.user_id == current_user.id,
        )
        .all()
    )
    discovered_ids = {i.career_id for i in user_interactions if i.is_discovered}
    favorite_ids = {i.career_id for i in user_interactions if i.is_favorite}

    subject_scores: dict[str, list[float]] = {}
    for result in results:
        if result.max_grade and result.max_grade > 0:
            subject_scores.setdefault(result.subject, []).append(
                (result.grade / result.max_grade) * 20
            )

    overall_avg = _compute_average(results)[0]

    profile = current_user.profile
    full_name = profile.full_name if profile else ""

    # Engine B: rank academic filieres from grades + interests + level.
    recommandations = _recommander_filieres(
        _student_notes_on_20(results),
        _student_interests_1_5(interests),
        _niveau_from_profile(profile),
    )
    careers = _filieres_to_careers(recommandations)

    completion, _ = _compute_profile_completion(
        current_user,
        results_count=len(results),
        interests_count=len(interests),
        discovered_count=len(discovered_ids),
    )

    return {
        "user": {
            "id": str(current_user.id),
            "firstName": full_name.split()[0] if full_name else "WIJHA",
            "age": profile.age if profile else None,
        },
        "profileCompletion": completion,
        "average": overall_avg,
        "discoveredCareers": len(careers),
        "favoritesCount": len(favorite_ids),
        "interests": [
            {"name": interest.category, "score": interest.score}
            for interest in interests
        ],
        "subjects": [
            {
                "name": name,
                "score": round(sum(scores) / len(scores), 2),
                "trend": 0,
            }
            for name, scores in subject_scores.items()
        ],
        "careers": careers,
    }