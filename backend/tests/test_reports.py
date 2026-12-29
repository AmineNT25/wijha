"""Import et confirmation des bulletins (/api/v1/school-reports[/confirm]).

L'appel HTTP sortant vers le service IA (httpx.AsyncClient) est simulé : le
service renvoie des notes fictives déjà sur 20. On vérifie que l'import ne
sauvegarde rien (status review_required) et que la confirmation valide puis
enregistre les notes de l'utilisateur courant.
"""
import io

import pytest

import reports_router


class FakeResponse:
    def __init__(self, payload):
        self._payload = payload
        self.status_code = 200

    def raise_for_status(self):
        return None

    def json(self):
        return self._payload


class FakeAsyncClient:
    """Minimal async context manager standing in for httpx.AsyncClient."""

    payload = {"notes": {"Mathématiques": 15.0, "Physique": 12.0}}

    def __init__(self, *args, **kwargs):
        pass

    async def __aenter__(self):
        return self

    async def __aexit__(self, *args):
        return False

    async def post(self, *args, **kwargs):
        return FakeResponse(self.payload)


@pytest.fixture
def mock_llm(monkeypatch):
    monkeypatch.setenv("LLM_API_BASE_URL", "http://llm.test")
    monkeypatch.setattr(reports_router.httpx, "AsyncClient", FakeAsyncClient)


def _upload(client):
    return client.post(
        "/api/v1/school-reports",
        files={"file": ("bulletin.pdf", io.BytesIO(b"%PDF-1.4 fake"), "application/pdf")},
    )


def test_import_renvoie_review_required_sans_sauvegarder(client, mock_llm):
    reponse = _upload(client)
    assert reponse.status_code == 200
    corps = reponse.json()
    assert corps["status"] == "review_required"
    assert corps["validated"] is False
    assert corps["notes"] == {"Mathématiques": 15.0, "Physique": 12.0}
    assert corps["maxGrade"] == 20.0
    assert corps["existingSubjects"] == []

    # Rien n'a été enregistré.
    assert client.get("/auth/results").json() == []


def test_upload_limite_de_debit_renvoie_429(client, mock_llm, monkeypatch):
    monkeypatch.setenv("REPORT_RATE_LIMIT", "1")
    assert _upload(client).status_code == 200
    reponse = _upload(client)
    assert reponse.status_code == 429
    assert reponse.headers.get("Retry-After")
    assert "bulletins" in reponse.json()["detail"]  # message fr (langue du profil)


def test_import_signale_les_matieres_existantes(client, mock_llm):
    client.post(
        "/auth/results",
        json={"subject": "Mathématiques", "grade": 9.0, "max_grade": 20.0, "term": "T1"},
    )
    corps = _upload(client).json()
    assert corps["existingSubjects"] == ["Mathématiques"]
    # Toujours rien de sauvegardé automatiquement : la note reste à 9.
    rows = client.get("/auth/results").json()
    assert len(rows) == 1 and rows[0]["grade"] == 9.0


def test_confirm_enregistre_les_notes(client):
    reponse = client.post(
        "/api/v1/school-reports/confirm",
        json={
            "grades": [
                {"subject": "Mathématiques", "grade": 15.0, "max_grade": 20.0},
                {"subject": "Anglais", "grade": 8.0, "max_grade": 10.0},
            ]
        },
    )
    assert reponse.status_code == 200
    corps = reponse.json()
    assert corps["status"] == "saved"
    assert corps["validated"] is True
    assert corps["saved"] == {"Mathématiques": 15.0, "Anglais": 8.0}

    rows = client.get("/auth/results").json()
    assert {r["subject"] for r in rows} == {"Mathématiques", "Anglais"}


def test_confirm_remplace_une_matiere_existante(client):
    client.post(
        "/auth/results",
        json={"subject": "Mathématiques", "grade": 9.0, "max_grade": 20.0, "term": "T1"},
    )
    client.post(
        "/api/v1/school-reports/confirm",
        json={"grades": [{"subject": "mathématiques", "grade": 18.0, "max_grade": 20.0}]},
    )
    rows = client.get("/auth/results").json()
    assert len(rows) == 1
    assert rows[0]["grade"] == 18.0


@pytest.mark.parametrize(
    "grade,max_grade",
    [(25.0, 20.0), (-1.0, 20.0), (5.0, 0.0)],
)
def test_confirm_rejette_notes_hors_bornes(client, grade, max_grade):
    reponse = client.post(
        "/api/v1/school-reports/confirm",
        json={"grades": [{"subject": "Maths", "grade": grade, "max_grade": max_grade}]},
    )
    assert reponse.status_code == 422


def test_confirm_rejette_liste_vide(client):
    reponse = client.post("/api/v1/school-reports/confirm", json={"grades": []})
    assert reponse.status_code == 422


# --- Item 7: /20 normalisation in the reports average -------------------------

from types import SimpleNamespace


@pytest.mark.parametrize(
    "grade,max_grade,expected",
    [
        (15.0, 20.0, 15.0),
        (8.0, 10.0, 16.0),   # 8/10 -> 16/20
        (15.0, 0.0, None),   # zero max grade is skipped
        (None, 20.0, None),  # missing grade is skipped
        (15.0, None, None),  # missing max grade is skipped
    ],
)
def test_grade_on_20(grade, max_grade, expected):
    result = SimpleNamespace(grade=grade, max_grade=max_grade)
    assert reports_router._grade_on_20(result) == expected


def test_rapport_moyenne_normalisee_sur_20(client):
    # 8/10 -> 16 and 15/20 -> 15, moyenne = 15.5/20.
    client.post(
        "/auth/results",
        json={"subject": "Physique", "grade": 8.0, "max_grade": 10.0, "term": "T1"},
    )
    client.post(
        "/auth/results",
        json={"subject": "Maths", "grade": 15.0, "max_grade": 20.0, "term": "T1"},
    )
    reports = client.get("/reports").json()
    monthly = next(r for r in reports if r["id"] == "monthly")
    assert "15.50/20" in monthly["summary"]
