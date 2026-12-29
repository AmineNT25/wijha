"""First-login provisioning rules in service.get_current_user (item 8 fix).

The Supabase token verification is monkeypatched so we control the decoded
payload (sub, email, user_metadata). We check that the server ignores the
client-supplied role, requires a valid age, and refuses minors (no self-set
consent).
"""
import pytest
from fastapi import HTTPException

import service
from models import Profile, User, UserRole


def _call(db_session, monkeypatch, *, email="new@test.ma", metadata=None):
    payload = {
        "sub": "supabase-" + email,
        "email": email,
        "user_metadata": metadata or {},
    }
    monkeypatch.setattr(service, "_verify_supabase_token", lambda token: payload)
    return service.get_current_user(token="fake-token", db=db_session)


def test_adulte_provisionne_comme_eleve_role_client_ignore(db_session, monkeypatch):
    # Le client ment (role "parent") : il est ignoré, l'âge adulte passe.
    user = _call(
        db_session,
        monkeypatch,
        metadata={"role": "parent", "age": 20, "parental_consent": True, "full_name": "Sara"},
    )
    assert user.role == UserRole.CHILD
    assert user.parental_consent is False  # jamais pris du client
    profile = db_session.query(Profile).filter(Profile.user_id == user.id).first()
    assert profile.age == 20


def test_mineur_refuse(db_session, monkeypatch):
    with pytest.raises(HTTPException) as exc:
        _call(db_session, monkeypatch, metadata={"age": 15, "parental_consent": True})
    assert exc.value.status_code == 403


def test_age_manquant_refuse(db_session, monkeypatch):
    with pytest.raises(HTTPException) as exc:
        _call(db_session, monkeypatch, metadata={"full_name": "Sans âge"})
    assert exc.value.status_code == 400


@pytest.mark.parametrize("age", ["abc", 200, 0, -3])
def test_age_invalide_refuse(db_session, monkeypatch, age):
    with pytest.raises(HTTPException) as exc:
        _call(db_session, monkeypatch, metadata={"age": age})
    assert exc.value.status_code == 400


def test_eleve_majeur_persiste(db_session, monkeypatch):
    user = _call(db_session, monkeypatch, email="major@test.ma", metadata={"age": 18})
    assert db_session.query(User).filter(User.email == "major@test.ma").first() is not None
    assert user.role == UserRole.CHILD
