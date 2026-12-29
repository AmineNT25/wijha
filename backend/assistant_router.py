import os
from datetime import datetime
from typing import List, Literal
import httpx
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database import get_db
from models import AssistantMessage, SchoolResult, User, UserInterest
from rate_limit import CHAT, enforce_rate_limit
from service import get_current_user, llm_auth_headers

router = APIRouter(prefix="/assistant", tags=["WIJHA Assistant IA"])
compat_router = APIRouter(prefix="/api/v1/assistant", tags=["WIJHA Assistant IA"])


class ChatMessageIn(BaseModel):
    message: str = Field(..., min_length=1, max_length=1000)
    language: Literal["fr", "en", "ar"] = "fr"


class ChatMessageOut(BaseModel):
    reply: str
    mode: str  # "ai" ou "fallback"


class HistoryItemOut(BaseModel):
    id: int
    role: str
    content: str
    created_at: datetime

    class Config:
        from_attributes = True


@router.get("/history", response_model=List[HistoryItemOut])
def get_chat_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(AssistantMessage)
        .filter(AssistantMessage.user_id == current_user.id)
        .order_by(AssistantMessage.created_at.asc())
        .all()
    )


@router.post("/chat", response_model=ChatMessageOut)
def chat_with_assistant(
    payload: ChatMessageIn,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    enforce_rate_limit(db, current_user.id, CHAT, payload.language)

    results = db.query(SchoolResult).filter(SchoolResult.user_id == current_user.id).all()
    interests = db.query(UserInterest).filter(UserInterest.user_id == current_user.id).all()
    profile = current_user.profile
    # Fetch only the 20 most recent messages in SQL, then restore chronological
    # order for the model (oldest first).
    recent = (
        db.query(AssistantMessage)
        .filter(AssistantMessage.user_id == current_user.id)
        .order_by(AssistantMessage.created_at.desc())
        .limit(20)
        .all()
    )
    conversation = [
        {"role": item.role, "content": item.content}
        for item in reversed(recent)
    ]
    profile_context = {
        "prenom": profile.full_name.split()[0] if profile and profile.full_name else "Élève",
        "age": profile.age if profile else None,
        "niveau": profile.school_level if profile else None,
        "notes_sur_20": {
            result.subject: round(result.grade / result.max_grade * 20, 2)
            for result in results
            if result.max_grade and result.max_grade > 0
        },
        "interets_sur_5": {
            interest.category: round(interest.score / 20, 2)
            for interest in interests
        },
        "language": payload.language,
    }

    llm_base_url = os.getenv("LLM_API_BASE_URL", "").rstrip("/")
    if llm_base_url:
        try:
            response = httpx.post(
                f"{llm_base_url}/chat",
                json={
                    "question": payload.message,
                    "historique": conversation,
                    "profil": profile_context,
                    "language": payload.language,
                },
                headers=llm_auth_headers(),
                timeout=float(os.getenv("LLM_REQUEST_TIMEOUT_SECONDS", "190")),
            )
            response.raise_for_status()
        except httpx.TimeoutException as error:
            raise HTTPException(
                status_code=504,
                detail="The career guide took too long to respond.",
            ) from error
        except httpx.HTTPError as error:
            raise HTTPException(
                status_code=503,
                detail="The career guide service is unavailable.",
            ) from error

        try:
            llm_result = response.json()
        except ValueError as error:
            raise HTTPException(
                status_code=502,
                detail="The career guide returned an invalid response.",
            ) from error

        reply = llm_result.get("reponse")
        if not isinstance(reply, str) or not reply.strip():
            raise HTTPException(
                status_code=502,
                detail="The career guide returned an empty response.",
            )
        mode = "fallback" if llm_result.get("secours") else "ai"
    else:
        reply = {
            "fr": "Le guide IA n’est pas encore connecté. Réessaie un peu plus tard.",
            "en": "The AI guide is not connected yet. Please try again later.",
            "ar": "مرشد الذكاء الاصطناعي غير متصل حالياً. يرجى المحاولة لاحقاً.",
        }[payload.language]
        mode = "fallback"

    db.add(
        AssistantMessage(
            user_id=current_user.id,
            role="user",
            content=payload.message,
        )
    )
    assistant_msg = AssistantMessage(
        user_id=current_user.id,
        role="assistant",
        content=reply,
    )
    db.add(assistant_msg)
    db.commit()

    return ChatMessageOut(reply=reply, mode=mode)


compat_router.add_api_route(
    "/messages",
    chat_with_assistant,
    methods=["POST"],
    response_model=ChatMessageOut,
)
