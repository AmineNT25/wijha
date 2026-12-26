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


def generer_texte(prompt: str, max_tokens: int = 1800) -> str:
    """Envoie un prompt à Gemini et renvoie le texte généré."""
    client = _get_client()

    parametres = {
        "temperature": AI_TEMPERATURE,
        "max_output_tokens": max_tokens,
    }
    # Désactive le raisonnement interne sur les modèles 2.5 pour éviter
    # les réponses tronquées et réduire la latence.
    if GEMINI_MODEL.startswith("gemini-2.5"):
        parametres["thinking_config"] = types.ThinkingConfig(thinking_budget=0)

    try:
        reponse = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(**parametres),
        )
    except Exception as erreur:  # noqa: BLE001
        raise RuntimeError(
            f"Impossible de contacter Gemini : {erreur}"
        ) from erreur

    return (reponse.text or "").strip()
