"""Route /assistant/chat : proxy du backend vers le service IA.

L'appel HTTP sortant (httpx.post vers le service LLM) est simulé, de sorte
qu'aucun service IA ni Ollama n'est requis. On couvre le chemin nominal, le
repli (fallback) et les erreurs réseau (504/503/502).
"""
from datetime import datetime, timedelta, timezone

import httpx
import pytest

import assistant_router
from models import AssistantMessage


class FauxReponse:
    def __init__(self, payload, erreur_json=False):
        self._payload = payload
        self._erreur_json = erreur_json
        self.status_code = 200

    def raise_for_status(self):
        return None

    def json(self):
        if self._erreur_json:
            raise ValueError("JSON invalide")
        return self._payload


def _patch_post(monkeypatch, fake):
    monkeypatch.setenv("LLM_API_BASE_URL", "http://llm.test")
    monkeypatch.setattr(assistant_router.httpx, "post", fake)


def test_chat_chemin_ia(client, monkeypatch):
    def fake_post(url, **kwargs):
        assert url == "http://llm.test/chat"
        # Le backend transmet bien question + profil construit.
        assert kwargs["json"]["question"] == "Quelle filière choisir ?"
        assert kwargs["json"]["profil"]["prenom"] == "Amina"
        return FauxReponse({"reponse": "Voici des pistes.", "secours": False})

    _patch_post(monkeypatch, fake_post)

    reponse = client.post(
        "/assistant/chat",
        json={"message": "Quelle filière choisir ?", "language": "fr"},
    )
    assert reponse.status_code == 200
    corps = reponse.json()
    assert corps["mode"] == "ai"
    assert corps["reply"] == "Voici des pistes."

    # L'échange est persisté et relisible via l'historique.
    historique = client.get("/assistant/history").json()
    roles = [(m["role"], m["content"]) for m in historique]
    assert ("user", "Quelle filière choisir ?") in roles
    assert ("assistant", "Voici des pistes.") in roles


def test_chat_transmet_la_cle_api(client, monkeypatch):
    """Le backend joint l'en-tête secret X-LLM-API-Key à l'appel sortant."""
    monkeypatch.setenv("LLM_API_KEY", "secret-partage")
    captures = {}

    def fake_post(url, **kwargs):
        captures["headers"] = kwargs.get("headers")
        return FauxReponse({"reponse": "Voici des pistes.", "secours": False})

    _patch_post(monkeypatch, fake_post)
    reponse = client.post("/assistant/chat", json={"message": "Bonjour", "language": "fr"})
    assert reponse.status_code == 200
    assert captures["headers"]["X-LLM-API-Key"] == "secret-partage"


def test_chat_mode_fallback_depuis_le_service_ia(client, monkeypatch):
    _patch_post(
        monkeypatch,
        lambda url, **kwargs: FauxReponse({"reponse": "Repli IA.", "secours": True}),
    )
    reponse = client.post("/assistant/chat", json={"message": "Bonjour", "language": "fr"})
    assert reponse.status_code == 200
    assert reponse.json()["mode"] == "fallback"


def test_chat_sans_service_configure(client, monkeypatch):
    # Pas de LLM_API_BASE_URL -> message de repli localisé, mode fallback.
    monkeypatch.delenv("LLM_API_BASE_URL", raising=False)
    reponse = client.post("/assistant/chat", json={"message": "Salam", "language": "ar"})
    assert reponse.status_code == 200
    corps = reponse.json()
    assert corps["mode"] == "fallback"
    assert "الذكاء الاصطناعي" in corps["reply"]


def test_chat_timeout_renvoie_504(client, monkeypatch):
    def timeout(url, **kwargs):
        raise httpx.TimeoutException("trop long")

    _patch_post(monkeypatch, timeout)
    reponse = client.post("/assistant/chat", json={"message": "Bonjour"})
    assert reponse.status_code == 504


def test_chat_erreur_reseau_renvoie_503(client, monkeypatch):
    def erreur(url, **kwargs):
        raise httpx.ConnectError("service indisponible")

    _patch_post(monkeypatch, erreur)
    reponse = client.post("/assistant/chat", json={"message": "Bonjour"})
    assert reponse.status_code == 503


def test_chat_json_invalide_renvoie_502(client, monkeypatch):
    _patch_post(monkeypatch, lambda url, **kwargs: FauxReponse(None, erreur_json=True))
    reponse = client.post("/assistant/chat", json={"message": "Bonjour"})
    assert reponse.status_code == 502


def test_chat_reponse_vide_renvoie_502(client, monkeypatch):
    _patch_post(monkeypatch, lambda url, **kwargs: FauxReponse({"reponse": "   "}))
    reponse = client.post("/assistant/chat", json={"message": "Bonjour"})
    assert reponse.status_code == 502


def test_chat_message_vide_rejete_par_validation(client):
    reponse = client.post("/assistant/chat", json={"message": "", "language": "fr"})
    assert reponse.status_code == 422


def test_chat_limite_de_debit_renvoie_429(client, monkeypatch):
    monkeypatch.setenv("CHAT_RATE_LIMIT", "2")
    monkeypatch.delenv("LLM_API_BASE_URL", raising=False)  # fallback path -> 200
    for _ in range(2):
        assert (
            client.post("/assistant/chat", json={"message": "Salut", "language": "fr"}).status_code
            == 200
        )
    reponse = client.post("/assistant/chat", json={"message": "Salut", "language": "ar"})
    assert reponse.status_code == 429
    assert "الرسائل" in reponse.json()["detail"]  # message traduit (ar)
    assert reponse.headers.get("Retry-After")


class _FakeStream:
    def __init__(self, chunks):
        self._chunks = chunks

    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False

    def raise_for_status(self):
        return None

    def iter_text(self):
        for chunk in self._chunks:
            yield chunk


def test_chat_stream_diffuse_et_enregistre(client, monkeypatch):
    monkeypatch.setenv("LLM_API_BASE_URL", "http://llm.test")
    captured = {}

    def fake_stream(method, url, **kwargs):
        captured["url"] = url
        captured["headers"] = kwargs.get("headers")
        return _FakeStream(["Voici ", "des pistes."])

    monkeypatch.setattr(assistant_router.httpx, "stream", fake_stream)
    reponse = client.post("/assistant/chat/stream", json={"message": "Salut", "language": "fr"})
    assert reponse.status_code == 200
    assert captured["url"] == "http://llm.test/chat/stream"
    assert reponse.text == "Voici des pistes."

    # Enregistré une seule fois, à la fin.
    historique = [(m["role"], m["content"]) for m in client.get("/assistant/history").json()]
    assert ("user", "Salut") in historique
    assert ("assistant", "Voici des pistes.") in historique
    assert sum(1 for role, _ in historique if role == "assistant") == 1


def test_chat_stream_repli_sans_service(client, monkeypatch):
    monkeypatch.delenv("LLM_API_BASE_URL", raising=False)
    reponse = client.post("/assistant/chat/stream", json={"message": "Salam", "language": "ar"})
    assert reponse.status_code == 200
    assert "الذكاء الاصطناعي" in reponse.text
    historique = [(m["role"], m["content"]) for m in client.get("/assistant/history").json()]
    assert ("user", "Salam") in historique


def test_chat_historique_limite_a_20_en_ordre_chronologique(client, db_session, seed_user, monkeypatch):
    base = datetime(2026, 1, 1, 12, 0, 0, tzinfo=timezone.utc)
    for i in range(25):
        db_session.add(
            AssistantMessage(
                user_id=seed_user.id,
                role="user",
                content=f"msg{i}",
                created_at=base + timedelta(seconds=i),
            )
        )
    db_session.commit()

    captured = {}

    def fake_post(url, **kwargs):
        captured["hist"] = kwargs["json"]["historique"]
        return FauxReponse({"reponse": "ok", "secours": False})

    _patch_post(monkeypatch, fake_post)
    reponse = client.post("/assistant/chat", json={"message": "Nouvelle", "language": "fr"})
    assert reponse.status_code == 200
    hist = captured["hist"]
    assert len(hist) == 20  # seules les 20 plus récentes
    assert hist[0]["content"] == "msg5"  # ordre chronologique restauré
    assert hist[-1]["content"] == "msg24"
