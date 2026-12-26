"""CRUD des résultats scolaires et calcul de moyenne (/auth/results*)."""


def _ajouter(client, subject, grade, max_grade=20.0, term="Semestre 1 - 2026"):
    return client.post(
        "/auth/results",
        json={"subject": subject, "grade": grade, "max_grade": max_grade, "term": term},
    )


def test_ajouter_puis_lister_resultats(client):
    reponse = _ajouter(client, "Mathématiques", 16.0)
    assert reponse.status_code == 201
    cree = reponse.json()
    assert cree["subject"] == "Mathématiques"
    assert cree["grade"] == 16.0
    assert cree["validated_by_parent"] is False

    liste = client.get("/auth/results")
    assert liste.status_code == 200
    assert len(liste.json()) == 1


def test_moyenne_normalisee_sur_20_et_can_advance(client):
    # 15/20 et 8/10 -> (15 + 16) / 2 = 15.5/20, donc can_advance = True.
    _ajouter(client, "Mathématiques", 15.0, max_grade=20.0)
    _ajouter(client, "Physique", 8.0, max_grade=10.0)

    reponse = client.get("/auth/results/average")
    assert reponse.status_code == 200
    corps = reponse.json()
    assert corps["average_on_20"] == 15.5
    assert corps["total_results"] == 2
    assert corps["can_advance"] is True
    assert corps["passing_threshold"] == 10.0
    assert len(corps["by_subject"]) == 2


def test_moyenne_sous_le_seuil_bloque_can_advance(client):
    _ajouter(client, "Mathématiques", 6.0)
    reponse = client.get("/auth/results/average")
    corps = reponse.json()
    assert corps["average_on_20"] == 6.0
    assert corps["can_advance"] is False


def test_moyenne_vide(client):
    reponse = client.get("/auth/results/average")
    corps = reponse.json()
    assert corps["average_on_20"] == 0.0
    assert corps["total_results"] == 0
    assert corps["can_advance"] is False


def test_modifier_resultat(client):
    result_id = _ajouter(client, "Français", 10.0).json()["id"]
    reponse = client.patch(f"/auth/results/{result_id}", json={"grade": 18.0})
    assert reponse.status_code == 200
    assert reponse.json()["grade"] == 18.0


def test_modifier_resultat_inexistant_renvoie_404(client):
    assert client.patch("/auth/results/9999", json={"grade": 12.0}).status_code == 404


def test_supprimer_resultat(client):
    result_id = _ajouter(client, "SVT", 12.0).json()["id"]
    assert client.delete(f"/auth/results/{result_id}").status_code == 204
    assert client.get("/auth/results").json() == []
