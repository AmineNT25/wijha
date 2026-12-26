"""Tests de l'API HTTP du service IA (llm/api.py) via FastAPI TestClient.

L'appel au modèle Ollama est simulé (monkeypatch de ``src.chatbot.repondre``)
afin que la suite tourne hors-ligne, sans Ollama ni modèle téléchargé.
"""
import io

import pytest
from fastapi.testclient import TestClient

import src.chatbot as chatbot
from api import app, MESSAGE_SECOURS_CHAT

client = TestClient(app)


def test_sante():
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
    reponse = client.post("/recommander", json=payload)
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
    reponse = client.post("/recommander", json=payload)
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
    reponse = client.post("/chat", json=payload)
    assert reponse.status_code == 200

    corps = reponse.json()
    assert corps["secours"] is False
    assert corps["reponse"] == "Voici des pistes d'orientation. C'est toi qui décides."
    # L'API journalise l'échange dans l'historique renvoyé.
    assert {"role": "user", "content": payload["question"]} in corps["historique"]


def test_chat_question_vide_renvoie_422():
    payload = {"question": "   ", "historique": [], "language": "fr"}
    reponse = client.post("/chat", json=payload)
    assert reponse.status_code == 422


def test_chat_bascule_en_secours_si_modele_indisponible(monkeypatch):
    def modele_en_panne(question, profil=None, historique=None):
        raise RuntimeError("Ollama indisponible")

    monkeypatch.setattr(chatbot, "repondre", modele_en_panne)

    payload = {"question": "Bonjour", "historique": [], "language": "fr"}
    reponse = client.post("/chat", json=payload)
    assert reponse.status_code == 200

    corps = reponse.json()
    assert corps["secours"] is True
    assert corps["reponse"] == MESSAGE_SECOURS_CHAT


def test_bulletin_refuse_non_pdf():
    fichier = {"fichier": ("notes.txt", io.BytesIO(b"pas un pdf"), "text/plain")}
    reponse = client.post("/bulletin", files=fichier)
    assert reponse.status_code == 422


def test_assistant_messages_demo(monkeypatch):
    """Adaptateur front (frontend_routes.py) : {"message"} -> {"reply"}."""
    monkeypatch.setattr(
        chatbot, "repondre",
        lambda question, profil=None, historique=None: "Réponse de démo.",
    )
    reponse = client.post("/api/v1/assistant/messages", json={"message": "Salut"})
    assert reponse.status_code == 200
    assert reponse.json() == {"reply": "Réponse de démo."}
