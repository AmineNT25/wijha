"""Client Gemini partagé pour la génération de texte.

Remplace l'ancien appel local à Ollama par l'API Google Gemini
(SDK ``google-genai``). Les fonctions métier (``appeler_ollama``,
``appeler_qwen``) délèguent désormais à ``generer_texte``.
"""

from google import genai
from google.genai import types

from src.config import (
    GEMINI_API_KEY,
    GEMINI_MODEL,
    GEMINI_EMBEDDING_MODEL,
    AI_TEMPERATURE,
    AI_TIMEOUT,
)

_client = None


def _get_client():
    """Crée (une seule fois) le client Gemini."""
    global _client
    if _client is None:
        if not GEMINI_API_KEY:
            raise RuntimeError(
                "GEMINI_API_KEY est introuvable. "
                "Configurez la variable d'environnement GEMINI_API_KEY."
            )
        _client = genai.Client(
            api_key=GEMINI_API_KEY,
            http_options=types.HttpOptions(timeout=AI_TIMEOUT * 1000),
        )
    return _client


def _config(max_tokens: int, system_instruction: str | None):
    parametres = {
        "temperature": AI_TEMPERATURE,
        "max_output_tokens": max_tokens,
    }
    # Les règles (rôle, fiabilité, consignes) sont passées séparément du
    # contenu (historique + question) via system_instruction.
    if system_instruction:
        parametres["system_instruction"] = system_instruction
    # Désactive le raisonnement interne sur les modèles 2.5 pour éviter
    # les réponses tronquées et réduire la latence.
    if GEMINI_MODEL.startswith("gemini-2.5"):
        parametres["thinking_config"] = types.ThinkingConfig(thinking_budget=0)
    return types.GenerateContentConfig(**parametres)


def generer_texte(
    contents,
    max_tokens: int = 1800,
    system_instruction: str | None = None,
) -> str:
    """Envoie un prompt (texte ou tours structurés) à Gemini et renvoie le texte.

    ``contents`` peut être une chaîne (prompt simple) ou une liste de tours
    (``types.Content``) pour une conversation. Les règles éventuelles sont
    fournies via ``system_instruction``.
    """
    client = _get_client()
    try:
        reponse = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=contents,
            config=_config(max_tokens, system_instruction),
        )
    except Exception as erreur:  # noqa: BLE001
        raise RuntimeError(
            f"Impossible de contacter Gemini : {erreur}"
        ) from erreur

    return (reponse.text or "").strip()


def generer_embeddings(textes: list[str]) -> list[list[float]]:
    """Renvoie les vecteurs d'embedding (multilingues) pour une liste de textes."""
    client = _get_client()
    try:
        reponse = client.models.embed_content(
            model=GEMINI_EMBEDDING_MODEL,
            contents=textes,
        )
    except Exception as erreur:  # noqa: BLE001
        raise RuntimeError(
            f"Impossible de calculer les embeddings Gemini : {erreur}"
        ) from erreur
    return [list(e.values) for e in reponse.embeddings]


def generer_embedding(texte: str) -> list[float]:
    """Renvoie le vecteur d'embedding d'un seul texte."""
    return generer_embeddings([texte])[0]


def generer_texte_flux(
    contents,
    max_tokens: int = 1800,
    system_instruction: str | None = None,
):
    """Diffuse la réponse de Gemini morceau par morceau (streaming).

    Génère (yield) chaque fragment de texte dès qu'il est disponible.
    """
    client = _get_client()
    try:
        flux = client.models.generate_content_stream(
            model=GEMINI_MODEL,
            contents=contents,
            config=_config(max_tokens, system_instruction),
        )
        for fragment in flux:
            morceau = getattr(fragment, "text", None)
            if morceau:
                yield morceau
    except Exception as erreur:  # noqa: BLE001
        raise RuntimeError(
            f"Impossible de contacter Gemini : {erreur}"
        ) from erreur
