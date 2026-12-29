"""Tableau de bord et intérêts (/dashboard/summary, /interests, /api/v1/dashboard)."""

import dashboard_router


class _FakeRecommanderResponse:
    status_code = 200

    def raise_for_status(self):
        return None

    def json(self):
        return {
            "recommandations": [
                {
                    "id": "sciences_maths",
                    "nom": "Sciences mathématiques",
                    "score": 88,
                    "metiers": [{"nom": "Ingénieur"}, {"nom": "Data scientist"}],
                },
                # Insufficient-data filiere (score None) must be dropped.
                {"id": "autre", "nom": "Autre", "score": None, "metiers": []},
            ]
        }


def test_dashboard_careers_depuis_moteur_filieres(client, monkeypatch):
    monkeypatch.setenv("LLM_API_BASE_URL", "http://llm.test")
    captured = {}

    def fake_post(url, **kwargs):
        captured["url"] = url
        captured["json"] = kwargs.get("json")
        captured["headers"] = kwargs.get("headers")
        return _FakeRecommanderResponse()

    monkeypatch.setattr(dashboard_router.httpx, "post", fake_post)

    client.post(
        "/auth/results",
        json={"subject": "Mathématiques", "grade": 16.0, "max_grade": 20.0, "term": "S1"},
    )
    corps = client.get("/api/v1/dashboard").json()

    assert captured["url"] == "http://llm.test/recommander"
    assert captured["json"]["avec_explication"] is False
    assert captured["json"]["notes"]["mathematiques"] == 16.0

    careers = corps["careers"]
    assert len(careers) == 1  # the None-score filiere is dropped
    assert careers[0]["title"] == "Sciences mathématiques"
    assert careers[0]["match"] == 88
    assert "Ingénieur" in careers[0]["description"]
    assert corps["discoveredCareers"] == 1


def test_dashboard_sans_llm_renvoie_zero_careers(client, monkeypatch):
    monkeypatch.delenv("LLM_API_BASE_URL", raising=False)
    corps = client.get("/api/v1/dashboard").json()
    assert corps["careers"] == []


def test_dashboard_summary_vide(client):
    reponse = client.get("/dashboard/summary")
    assert reponse.status_code == 200
    corps = reponse.json()
    assert corps["full_name"] == "Amina Test"
    assert corps["role"] == "child"
    assert corps["average_on_20"] == 0.0
    assert corps["can_advance"] is False
    assert corps["subjects_count"] == 0
    assert corps["interests"] == []


def test_upsert_puis_lecture_interets(client):
    payload = {
        "interests": [
            {"category": "Programmation", "score": 80},
            {"category": "Sciences", "score": 60},
        ]
    }
    reponse = client.put("/interests", json=payload)
    assert reponse.status_code == 200
    assert len(reponse.json()) == 2

    # Un deuxième PUT sur la même catégorie met à jour sans dupliquer.
    client.put("/interests", json={"interests": [{"category": "Programmation", "score": 95}]})
    interets = client.get("/interests").json()
    assert len(interets) == 2
    prog = next(i for i in interets if i["category"] == "Programmation")
    assert prog["score"] == 95


def test_interet_score_hors_bornes_rejete(client):
    reponse = client.put("/interests", json={"interests": [{"category": "X", "score": 150}]})
    assert reponse.status_code == 422


def test_dashboard_reflete_notes_et_interets(client):
    client.post(
        "/auth/results",
        json={"subject": "Mathématiques", "grade": 14.0, "max_grade": 20.0, "term": "S1"},
    )
    client.put("/interests", json={"interests": [{"category": "Sciences", "score": 70}]})

    corps = client.get("/dashboard/summary").json()
    assert corps["average_on_20"] == 14.0
    assert corps["can_advance"] is True
    assert corps["subjects_count"] == 1
    assert len(corps["interests"]) == 1
