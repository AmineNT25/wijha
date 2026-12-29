"""Tableau de bord et intérêts (/dashboard/summary, /interests)."""

from types import SimpleNamespace

import dashboard_router


def test_match_score_mauvais_profil_sous_35():
    """Sans le plancher de 35 %, un profil faible obtient un score bas."""
    career = SimpleNamespace(
        required_subjects="Mathématiques,Physique",
        min_average_recommended=14,
    )
    subject_avg = {"mathematiques": 5.0, "physique": 4.0}
    score = dashboard_router._match_score(career, subject_avg, overall_avg=5.0)
    assert score < 35


def test_match_score_bon_profil_eleve():
    career = SimpleNamespace(
        required_subjects="Mathématiques,Physique",
        min_average_recommended=14,
    )
    subject_avg = {"mathematiques": 18.0, "physique": 17.0}
    score = dashboard_router._match_score(career, subject_avg, overall_avg=17.5)
    assert score >= 85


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
