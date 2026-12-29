import os

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from jwt import PyJWKClient
from sqlalchemy.orm import Session

from database import get_db
from models import Profile, SupabaseUserMap, User, UserRole


oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/session")
_jwks_clients: dict[str, PyJWKClient] = {}


def llm_auth_headers() -> dict[str, str]:
    """Shared-secret header sent to the LLM service (empty if unconfigured).

    The LLM service rejects protected calls unless they carry the matching
    X-LLM-API-Key header, so the backend attaches it to every outbound call.
    """
    api_key = os.getenv("LLM_API_KEY", "")
    return {"X-LLM-API-Key": api_key} if api_key else {}


def _verify_supabase_token(token: str) -> dict:
    supabase_url = (os.getenv("SUPABASE_URL") or "").rstrip("/")
    if not supabase_url:
        raise HTTPException(
            status_code=500,
            detail="Supabase authentication is not configured on the backend.",
        )

    jwt_secret = os.getenv("SUPABASE_JWT_SECRET")
    issuer = f"{supabase_url}/auth/v1"
    try:
        if jwt_secret:
            payload = jwt.decode(
                token,
                jwt_secret,
                algorithms=["HS256"],
                audience="authenticated",
                issuer=issuer,
            )
        else:
            jwks_url = f"{issuer}/.well-known/jwks.json"
            client = _jwks_clients.setdefault(jwks_url, PyJWKClient(jwks_url))
            signing_key = client.get_signing_key_from_jwt(token)
            payload = jwt.decode(
                token,
                signing_key.key,
                algorithms=[signing_key.algorithm_name],
                audience="authenticated",
                issuer=issuer,
            )
        if payload.get("role") != "authenticated":
            raise HTTPException(status_code=401, detail="Invalid Supabase token.")
        return payload
    except HTTPException:
        raise
    except (jwt.PyJWTError, TimeoutError, OSError) as error:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired Supabase access token.",
            headers={"WWW-Authenticate": "Bearer"},
        ) from error


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    credentials_exception = HTTPException(
        status_code=401,
        detail="Invalid or expired Supabase access token.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    payload = _verify_supabase_token(token)
    supabase_user_id = payload.get("sub")
    email = payload.get("email")
    if not supabase_user_id or not isinstance(email, str) or not email:
        raise credentials_exception

    mapping = (
        db.query(SupabaseUserMap)
        .filter(SupabaseUserMap.supabase_user_id == supabase_user_id)
        .first()
    )
    user = (
        db.query(User).filter(User.id == mapping.user_id).first()
        if mapping
        else None
    )
    if user is None:
        user = db.query(User).filter(User.email == email.lower()).first()

    if user is None:
        metadata = payload.get("user_metadata") or {}
        role_value = metadata.get("role", "child")
        role = UserRole.PARENT if role_value == "parent" else UserRole.CHILD
        full_name = str(metadata.get("full_name") or email.split("@")[0]).strip()[:150]
        age = metadata.get("age")
        try:
            age_value = int(age) if age is not None else None
        except (TypeError, ValueError):
            age_value = None
        parental_consent = bool(metadata.get("parental_consent", False))
        if role == UserRole.CHILD and age_value is not None and age_value < 18:
            if not parental_consent:
                raise HTTPException(
                    status_code=403,
                    detail="Parental consent is required for a minor.",
                )

        user = User(
            email=email.lower(),
            hashed_password="supabase-auth",
            role=role,
            parental_consent=parental_consent,
        )
        db.add(user)
        db.flush()
        db.add(
            Profile(
                user_id=user.id,
                full_name=full_name,
                age=age_value,
                school_level=metadata.get("school_level"),
                preferred_language=metadata.get("preferred_language", "fr"),
            )
        )

    if mapping is None:
        db.add(
            SupabaseUserMap(
                supabase_user_id=supabase_user_id,
                user_id=user.id,
            )
        )
    db.commit()
    db.refresh(user)
    return user
