
import pytest

import src.knowledge_base as kb
from src.knowledge_base import verifier_article


def test_cosinus():
    assert kb._cosinus([1.0, 0.0], [1.0, 0.0]) == pytest.approx(1.0)
    assert kb._cosinus([1.0, 0.0], [0.0, 1.0]) == pytest.approx(0.0)
    assert kb._cosinus([0.0, 0.0], [1.0, 1.0]) == 0.0


def test_recherche_semantique_classe_par_similarite(monkeypatch):
    a = {"titre": "A", "contenu": "alpha"}
    b = {"titre": "B", "contenu": "beta"}
    monkeypatch.setattr(kb, "_get_index", lambda: [(a, [1.0, 0.0]), (b, [0.0, 1.0])])
    monkeypatch.setattr(kb, "generer_embedding", lambda q: [0.1, 0.9])
    res = kb.rechercher_connaissances_semantique("peu importe la langue", 2)
    assert res[0] is b  # question la plus proche de B


def test_fallback_mots_cles_si_embeddings_indisponibles(monkeypatch):
    def boom():
        raise RuntimeError("pas de clé API")

    monkeypatch.setattr(kb, "_get_index", boom)
    # Question française présente dans la base : le repli mots-clés trouve des docs.
    res = kb.rechercher_connaissances(
        "Comment choisir une filière après le tronc commun ?", 5
    )
    assert isinstance(res, list)
    assert len(res) > 0


def creer_article(**modifications):
    article = {
        "titre": "Article test",
        "contenu": "Contenu de test",
        "source": None,
        "type_source": "complementaire",
        "date_verification": None,
        "statut": "a_verifier",
    }
    article.update(modifications)
    return article


def test_article_a_verifier_valide():
    article = creer_article()
    verifier_article(article, "test.json")


def test_article_verifie_sans_source_refuse():
    article = creer_article(statut="verifiee")
    with pytest.raises(ValueError, match="source"):
        verifier_article(article, "test.json")


def test_type_source_invalide_refuse():
    article = creer_article(type_source="inconnue")
    with pytest.raises(ValueError, match="Type de source invalide"):
        verifier_article(article, "test.json")


def test_date_invalide_refuse():
    article = creer_article(date_verification="15/12/2026")
    with pytest.raises(ValueError, match="Date invalide"):
        verifier_article(article, "test.json")


def test_article_verifie_complet_accepte():
    article = creer_article(
        source="https://exemple.ma/document",
        type_source="officielle",
        date_verification="2026-12-15",
        statut="verifiee",
    )
    verifier_article(article, "test.json")
