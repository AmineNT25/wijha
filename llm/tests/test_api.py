"""Tests de l'API HTTP du service IA (llm/api.py) via FastAPI TestClient.

L'appel au modèle Ollama est simulé (monkeypatch de ``src.chatbot.repondre``)
afin que la suite tourne hors-ligne, sans Ollama ni modèle téléchargé.

Les routes /chat, /recommander et /bulletin exigent le secret partagé
``LLM_API_KEY`` via l'en-tête ``X-LLM-API-Key`` ; /sante reste ouverte.
"""
import io
import os

import pytest
from fastapi.testclient import TestClient

# Le secret doit être présent dans l'environnement pour que les routes
# protégées acceptent les requêtes. Il est lu à chaque requête, donc le
# définir ici suffit.
os.environ["LLM_API_KEY"] = "test-secret-key"

import src.chatbot as chatbot
from api import app, MESSAGE_SECOURS_CHAT

client = TestClient(app)

AUTH = {"X-LLM-API-Key": "test-secret-key"}


def test_sante():
    """La route de santé reste ouverte, sans authentification."""
    reponse = client.get("/sante")
    assert reponse.status_code == 200
    assert reponse.json() == {"statut": "ok"}


def test_recommander_sans_explication():
    """Chemin purement algorithmique (scoring), déterministe, sans IA."""
    payload = {
        "notes": {"mathematiques": 18, "physique": 17, "informatique": 18},
        "interets": {"science": 5, "tech": 5},
        "niveau": "lycee",
        "nombre": 3,
        "avec_explication": False,
    }
    reponse = client.post("/recommander", json=payload, headers=AUTH)
    assert reponse.status_code == 200

    corps = reponse.json()
    assert isinstance(corps["recommandations"], list)
    assert len(corps["recommandations"]) == 3
    premiere = corps["recommandations"][0]
    assert "nom" in premiere and "score" in premiere and "metiers" in premiere
    assert corps["explication"] is None
    assert corps["source_explication"] is None


def test_recommander_niveau_inconnu_renvoie_422():
    payload = {"notes": {}, "interets": {}, "niveau": "inconnu"}
    reponse = client.post("/recommander", json=payload, headers=AUTH)
    assert reponse.status_code == 422


def test_chat_reponse_ia(monkeypatch):
    def fausse_reponse(question, profil=None, historique=None):
        return "Voici des pistes d'orientation. C'est toi qui décides."

    monkeypatch.setattr(chatbot, "repondre", fausse_reponse)

    payload = {
        "question": "Quelle filière choisir après le lycée ?",
        "historique": [],
        "profil": {"niveau": "lycee"},
        "language": "fr",
    }
    reponse = client.post("/chat", json=payload, headers=AUTH)
    assert reponse.status_code == 200

    corps = reponse.json()
    assert corps["secours"] is False
    assert corps["reponse"] == "Voici des pistes d'orientation. C'est toi qui décides."
    # L'API journalise l'échange dans l'historique renvoyé.
    assert {"role": "user", "content": payload["question"]} in corps["historique"]


def test_chat_question_vide_renvoie_422():
    payload = {"question": "   ", "historique": [], "language": "fr"}
    reponse = client.post("/chat", json=payload, headers=AUTH)
    assert reponse.status_code == 422


def test_chat_bascule_en_secours_si_modele_indisponible(monkeypatch):
    def modele_en_panne(question, profil=None, historique=None):
        raise RuntimeError("Ollama indisponible")

    monkeypatch.setattr(chatbot, "repondre", modele_en_panne)

    payload = {"question": "Bonjour", "historique": [], "language": "fr"}
    reponse = client.post("/chat", json=payload, headers=AUTH)
    assert reponse.status_code == 200

    corps = reponse.json()
    assert corps["secours"] is True
    assert corps["reponse"] == MESSAGE_SECOURS_CHAT


@pytest.mark.parametrize(
    "language,fragment",
    [("en", "briefly unavailable"), ("ar", "غير متاح")],
)
def test_chat_secours_localise(monkeypatch, language, fragment):
    monkeypatch.setattr(
        chatbot, "repondre",
        lambda *a, **k: (_ for _ in ()).throw(RuntimeError("panne")),
    )
    reponse = client.post(
        "/chat",
        json={"question": "Hello", "historique": [], "language": language},
        headers=AUTH,
    )
    assert reponse.status_code == 200
    corps = reponse.json()
    assert corps["secours"] is True
    assert fragment in corps["reponse"]


def test_chat_stream_diffuse_les_morceaux(monkeypatch):
    import api as api_module

    monkeypatch.setattr(
        api_module,
        "repondre_flux",
        lambda question, profil=None, historique=None: iter(["Bonjour ", "le monde."]),
    )
    reponse = client.post(
        "/chat/stream",
        json={"question": "Salut", "historique": [], "language": "fr"},
        headers=AUTH,
    )
    assert reponse.status_code == 200
    assert reponse.text == "Bonjour le monde."


def test_chat_stream_repli_si_echec(monkeypatch):
    import api as api_module

    def en_panne(question, profil=None, historique=None):
        if False:
            yield ""
        raise RuntimeError("panne")

    monkeypatch.setattr(api_module, "repondre_flux", en_panne)
    reponse = client.post(
        "/chat/stream",
        json={"question": "Hi", "historique": [], "language": "en"},
        headers=AUTH,
    )
    assert reponse.status_code == 200
    assert "briefly unavailable" in reponse.text


def test_chat_stream_sans_cle_401():
    reponse = client.post(
        "/chat/stream", json={"question": "Salut", "language": "fr"}
    )
    assert reponse.status_code == 401


def test_bulletin_refuse_non_pdf():
    fichier = {"fichier": ("notes.txt", io.BytesIO(b"pas un pdf"), "text/plain")}
    reponse = client.post("/bulletin", files=fichier, headers=AUTH)
    assert reponse.status_code == 422


def test_chat_sans_cle_renvoie_401():
    """Sans en-tête, la route protégée est refusée."""
    reponse = client.post("/chat", json={"question": "Bonjour", "language": "fr"})
    assert reponse.status_code == 401


def test_chat_mauvaise_cle_renvoie_401():
    reponse = client.post(
        "/chat",
        json={"question": "Bonjour", "language": "fr"},
        headers={"X-LLM-API-Key": "mauvaise-cle"},
    )
    assert reponse.status_code == 401


def test_recommander_sans_cle_renvoie_401():
    reponse = client.post(
        "/recommander", json={"notes": {}, "interets": {}, "niveau": "lycee"}
    )
    assert reponse.status_code == 401


def test_bulletin_sans_cle_renvoie_401():
    fichier = {"fichier": ("b.pdf", io.BytesIO(b"%PDF-1.4"), "application/pdf")}
    reponse = client.post("/bulletin", files=fichier)
    assert reponse.status_code == 401


def test_routes_protegees_refusees_si_cle_non_configuree(monkeypatch):
    """Si LLM_API_KEY est absente de l'environnement, tout est refusé (503)."""
    monkeypatch.delenv("LLM_API_KEY", raising=False)
    reponse = client.post(
        "/chat",
        json={"question": "Bonjour", "language": "fr"},
        headers=AUTH,
    )
    assert reponse.status_code == 503
