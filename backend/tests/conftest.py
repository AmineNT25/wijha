"""Configuration pytest pour le backend.

Objectif : tester l'API FastAPI sans Supabase ni PostgreSQL.
- ``DATABASE_URL`` est positionné sur SQLite **avant** tout import du backend
  (``database.py`` lève une erreur à l'import si la variable est absente, et
  ``main.py`` appelle ``create_all`` à l'import).
- ``get_db`` et ``get_current_user`` sont remplacés via ``dependency_overrides``
  pour pointer vers une base SQLite jetable et un utilisateur déjà créé.
"""
import os
import sys
from pathlib import Path

# 1) Rendre les modules du backend importables (racine = backend/).
RACINE = Path(__file__).resolve().parent.parent
if str(RACINE) not in sys.path:
    sys.path.insert(0, str(RACINE))

# 2) Fournir une base SQLite AVANT d'importer quoi que ce soit du backend.
#    load_dotenv(override=False) ne pourra pas écraser cette valeur.
os.environ.setdefault("DATABASE_URL", "sqlite://")
os.environ.setdefault("SUPABASE_URL", "https://test.supabase.co")

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

import database
import main
import models
import service
from models import Profile, User, UserRole

# Base SQLite en mémoire, partagée entre connexions (StaticPool) et
# utilisable depuis le thread worker de FastAPI (check_same_thread=False).
engine = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture
def db_session():
    models.Base.metadata.create_all(bind=engine)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        models.Base.metadata.drop_all(bind=engine)


def _creer_utilisateur(session, role=UserRole.CHILD, email="eleve@test.ma"):
    user = User(
        email=email,
        hashed_password="supabase-auth",
        role=role,
        parental_consent=True,
    )
    session.add(user)
    session.flush()
    session.add(
        Profile(
            user_id=user.id,
            full_name="Amina Test",
            age=16,
            school_level="Lycée",
            preferred_language="fr",
        )
    )
    session.commit()
    session.refresh(user)
    return user


@pytest.fixture
def seed_user(db_session):
    """Élève authentifié par défaut, avec un profil complet."""
    return _creer_utilisateur(db_session)


@pytest.fixture
def make_user(db_session):
    """Fabrique d'utilisateurs supplémentaires (ex. un parent)."""
    def _make(role=UserRole.CHILD, email="autre@test.ma"):
        return _creer_utilisateur(db_session, role=role, email=email)

    return _make


@pytest.fixture
def client(db_session, seed_user):
    """TestClient dont l'auth et la base sont simulées."""

    def override_get_db():
        yield db_session

    def override_get_current_user():
        return db_session.query(User).filter(User.id == seed_user.id).first()

    main.app.dependency_overrides[database.get_db] = override_get_db
    main.app.dependency_overrides[service.get_current_user] = override_get_current_user
    try:
        with TestClient(main.app) as test_client:
            yield test_client
    finally:
        main.app.dependency_overrides.clear()
