import unicodedata
from typing import Optional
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
from service import get_current_user

router = APIRouter(tags=["WIJHA Dashboard, Intérêts & Métiers"])

PASSING_THRESHOLD_ON_20 = 10.0


def _normalize_subject(text: str) -> str:
    text = unicodedata.normalize("NFKD", text or "")
    text = "".join(ch for ch in text if not unicodedata.combining(ch))
    return text.strip().lower()


def _match_score(
    career: "Career",
    subject_avg: dict[str, float],
    overall_avg: float,
) -> float:
    """Heuristic compatibility (0-100) from the student's grades.

    Combines how the student performs in the career's required subjects with
    their overall average, plus a small bonus when the average clears the
    career's recommended minimum. Returns a sensible value even with no grades.
    """
    required = [
        s.strip() for s in (career.required_subjects or "").split(",") if s.strip()
    ]
    matched: list[float] = []
    for req in required:
        req_n = _normalize_subject(req)
        for subject_n, value in subject_avg.items():
            if req_n and (req_n in subject_n or subject_n in req_n):
                matched.append(value)
                break

    overall_fit = (overall_avg / 20.0) if overall_avg else 0.5
    subject_fit = (sum(matched) / len(matched) / 20.0) if matched else overall_fit

    raw = 0.65 * subject_fit + 0.35 * overall_fit
    if overall_avg and overall_avg >= career.min_average_recommended:
        raw += 0.05

    # No artificial floor: a poor fit should surface as a genuinely low score
    # (only the 0.98 ceiling is kept, to avoid implying a perfect match).
    return float(round(min(0.98, max(0.0, raw)) * 100))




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

    results = (
        db.query(SchoolResult)
        .filter(SchoolResult.user_id == current_user.id)
        .all()
    )
    subject_scores: dict[str, list[float]] = {}
    for result in results:
        if result.max_grade and result.max_grade > 0:
            subject_scores.setdefault(_normalize_subject(result.subject), []).append(
                (result.grade / result.max_grade) * 20
            )
    subject_avg = {
        name: sum(scores) / len(scores)
        for name, scores in subject_scores.items()
        if scores
    }
    overall_avg = _compute_average(results)[0]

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
                match_score=_match_score(c, subject_avg, overall_avg),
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

    subject_avg = {
        _normalize_subject(name): sum(scores) / len(scores)
        for name, scores in subject_scores.items()
        if scores
    }
    overall_avg = round(
        sum(result.grade / result.max_grade * 20 for result in results if result.max_grade > 0)
        / max(1, sum(1 for result in results if result.max_grade > 0)),
        2,
    )
    ranked_careers = sorted(
        (
            (_match_score(career, subject_avg, overall_avg), career)
            for career in db.query(Career).all()
        ),
        key=lambda pair: pair[0],
        reverse=True,
    )

    profile = current_user.profile
    full_name = profile.full_name if profile else ""
    completion, _ = _compute_profile_completion(
        current_user,
        results_count=len(results),
        interests_count=len(interests),
        discovered_count=len(discovered_ids),
    )
    colors = ("#C8E028", "#F47920", "#4E74E8")

    return {
        "user": {
            "id": str(current_user.id),
            "firstName": full_name.split()[0] if full_name else "WIJHA",
            "age": profile.age if profile else None,
        },
        "profileCompletion": completion,
        "average": overall_avg,
        "discoveredCareers": len(discovered_ids),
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
        "careers": [
            {
                "id": f"career_{career.id}",
                "title": career.title,
                "category": career.domain,
                "initials": "".join(
                    word[0] for word in career.title.split()[:2]
                ).upper(),
                "match": score,
                "studyYears": 0,
                "description": career.description or "",
                "longDescription": career.description or "",
                "color": colors[index % len(colors)],
                "isDiscovered": career.id in discovered_ids,
                "isFavorite": career.id in favorite_ids,
            }
            for index, (score, career) in enumerate(ranked_careers)
        ],
    }