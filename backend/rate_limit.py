"""Per-user, cross-instance rate limiting backed by the shared database.

Each limited action records a row in ``rate_limit_hits``. Because the counter
lives in the database (not in process memory), the limit holds no matter which
backend instance serves the request. The 429 message is localised FR/EN/AR.
"""
import os
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException
from sqlalchemy.orm import Session

from models import RateLimitHit

CHAT = "chat"
REPORT_UPLOAD = "report_upload"

_MESSAGES = {
    CHAT: {
        "fr": "Tu as envoyé trop de messages. Réessaie dans un petit moment.",
        "en": "You've sent too many messages. Please try again in a moment.",
        "ar": "لقد أرسلت عدداً كبيراً من الرسائل. يرجى المحاولة بعد قليل.",
    },
    REPORT_UPLOAD: {
        "fr": "Tu as importé trop de bulletins récemment. Réessaie plus tard.",
        "en": "You've uploaded too many reports recently. Please try again later.",
        "ar": "لقد رفعت عدداً كبيراً من الكشوف مؤخراً. يرجى المحاولة لاحقاً.",
    },
}

_DEFAULT_LIMITS = {
    CHAT: ("CHAT_RATE_LIMIT", "15", "CHAT_RATE_WINDOW_SECONDS", "60"),
    REPORT_UPLOAD: ("REPORT_RATE_LIMIT", "5", "REPORT_RATE_WINDOW_SECONDS", "600"),
}


def _limit_and_window(action: str) -> tuple[int, int]:
    limit_var, limit_def, window_var, window_def = _DEFAULT_LIMITS[action]
    try:
        limit = int(os.getenv(limit_var, limit_def))
    except ValueError:
        limit = int(limit_def)
    try:
        window = int(os.getenv(window_var, window_def))
    except ValueError:
        window = int(window_def)
    return max(1, limit), max(1, window)


def enforce_rate_limit(
    db: Session,
    user_id: int,
    action: str,
    language: str = "fr",
) -> None:
    """Raise HTTP 429 when the user exceeds the limit; otherwise record a hit.

    The check and the record happen in the shared database, so concurrent
    instances see the same counter.
    """
    limit, window = _limit_and_window(action)
    now = datetime.now(timezone.utc)
    cutoff = now - timedelta(seconds=window)

    recent = (
        db.query(RateLimitHit)
        .filter(
            RateLimitHit.user_id == user_id,
            RateLimitHit.action == action,
            RateLimitHit.created_at >= cutoff,
        )
        .count()
    )
    if recent >= limit:
        messages = _MESSAGES.get(action, {})
        detail = messages.get(language) or messages.get("en") or "Too many requests."
        raise HTTPException(
            status_code=429,
            detail=detail,
            headers={"Retry-After": str(window)},
        )

    db.add(RateLimitHit(user_id=user_id, action=action, created_at=now))
    db.commit()
