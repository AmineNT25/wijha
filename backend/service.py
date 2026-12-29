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
        full_name = str(metadata.get("full_name") or email.split("@")[0]).strip()[:150]

        # Role is server-controlled: the client-supplied role in user_metadata
        # is NOT trusted. Every self-service account is provisioned as a student
        # (CHILD). Parent accounts will be created through the parent-
        # verification flow (not built yet).
        role = UserRole.CHILD

        # Age is required for student accounts and validated server-side, so a
        # blank or invalid age can no longer slip past the consent check.
        age_raw = metadata.get("age")
        try:
            age_value = int(age_raw)
        except (TypeError, ValueError):
            age_value = None
        if age_value is None or not (6 <= age_value <= 99):
            raise HTTPException(
                status_code=400,
                detail="A valid age is required to create a student account.",
            )

        # Consent is never trusted from client metadata. A minor needs consent
        # granted by a verified parent; that flow does not exist yet, so a minor
        # account is refused for now (fail closed) rather than self-authorised.
        if age_value < 18:
            raise HTTPException(
                status_code=403,
                detail=(
                    "Parental consent is required for a minor and can only be "
                    "granted by a parent."
                ),
            )

        user = User(
            email=email.lower(),
            hashed_password="supabase-auth",
            role=role,
            parental_consent=False,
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
