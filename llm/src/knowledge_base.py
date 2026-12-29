import hashlib
import json
import math
from datetime import date
from typing import Any

from src.config import DATA_DIR, KNOWLEDGE_DIR
from src.gemini_client import generer_embedding, generer_embeddings


TYPES_SOURCE_VALIDES = {"officielle", "complementaire"}
STATUTS_VALIDES = {"verifiee", "a_verifier"}

# Mots trop courants pour servir à la recherche d'un document
MOTS_VIDES = {
    "une", "des", "les", "que", "qui", "quoi", "est", "sont", "pour",
    "dans", "avec", "sur", "par", "pas", "mon", "ton", "son", "mes",
    "ses", "aux", "ces", "cet", "cette", "comment", "quel", "quelle",
    "fait", "faire", "plus", "mais", "donc", "aussi", "parle", "moi",
    "du", "de", "la", "le", "un", "et", "ou", "en",
}


def verifier_article(
    article: dict[str, Any],
    nom_fichier: str,
) -> None:
    """Vérifie la structure et les métadonnées d'un article."""

    if not isinstance(article.get("titre"), str) or not article["titre"].strip():
        raise ValueError(
            f"Le titre est obligatoire dans {nom_fichier}."
        )

    if not isinstance(article.get("contenu"), str) or not article["contenu"].strip():
        raise ValueError(
            f"Le contenu est obligatoire dans {nom_fichier}."
        )

    source = article.get("source")
    if source is not None and not isinstance(source, str):
        raise ValueError(
            f"La source doit être un texte ou null dans {nom_fichier}."
        )

    type_source = article.get("type_source")
    if type_source not in TYPES_SOURCE_VALIDES:
        raise ValueError(
            f"Type de source invalide dans {nom_fichier}. "
            f"Valeurs acceptées : {TYPES_SOURCE_VALIDES}."
        )

    statut = article.get("statut")
    if statut not in STATUTS_VALIDES:
        raise ValueError(
            f"Statut invalide dans {nom_fichier}. "
            f"Valeurs acceptées : {STATUTS_VALIDES}."
        )

    date_verification = article.get("date_verification")

    if date_verification is not None:
        if not isinstance(date_verification, str):
            raise ValueError(
                f"La date de vérification doit être un texte ou null "
                f"dans {nom_fichier}."
            )

        try:
            date.fromisoformat(date_verification)
        except ValueError as erreur:
            raise ValueError(
                f"Date invalide dans {nom_fichier}. "
                "Utilise le format AAAA-MM-JJ."
            ) from erreur

    if statut == "verifiee":
        if not source or not source.strip():
            raise ValueError(
                f"Un article vérifié doit avoir une source dans "
                f"{nom_fichier}."
            )

        if not date_verification:
            raise ValueError(
                f"Un article vérifié doit avoir une date de "
                f"vérification dans {nom_fichier}."
            )


def charger_connaissances() -> list[dict[str, Any]]:
    """Charge et vérifie les articles JSON du dossier de connaissances."""

    if not KNOWLEDGE_DIR.exists():
        return []

    connaissances = []

    for chemin in sorted(KNOWLEDGE_DIR.glob("*.json")):
        try:
            with chemin.open("r", encoding="utf-8-sig") as fichier:
                donnees = json.load(fichier)

            if not isinstance(donnees, list):
                raise ValueError(
                    f"{chemin.name} doit contenir une liste JSON."
                )

            for article in donnees:
                if not isinstance(article, dict):
                    raise ValueError(
                        f"Un article de {chemin.name} doit être un objet JSON."
                    )

                verifier_article(article, chemin.name)
                connaissances.append(article)

        except json.JSONDecodeError as erreur:
            raise ValueError(
                f"JSON invalide dans {chemin.name} : {erreur}"
            ) from erreur

    return connaissances


# ==============================
# RECHERCHE SEMANTIQUE (EMBEDDINGS MULTILINGUES)
# ==============================

# Cache disque des vecteurs, indexé par empreinte du contenu (invalidé
# automatiquement si un article change).
_CACHE_EMBEDDINGS = DATA_DIR / "embeddings_cache.json"
_INDEX: list[tuple[dict[str, Any], list[float]]] | None = None


def _texte_article(article: dict[str, Any]) -> str:
    return f"{article['titre']}\n{article['contenu']}"


def _cle_article(article: dict[str, Any]) -> str:
    return hashlib.sha1(_texte_article(article).encode("utf-8")).hexdigest()


def _charger_cache() -> dict[str, list[float]]:
    try:
        with _CACHE_EMBEDDINGS.open("r", encoding="utf-8") as fichier:
            donnees = json.load(fichier)
        return donnees if isinstance(donnees, dict) else {}
    except (OSError, json.JSONDecodeError):
        return {}


def _sauver_cache(cache: dict[str, list[float]]) -> None:
    try:
        with _CACHE_EMBEDDINGS.open("w", encoding="utf-8") as fichier:
            json.dump(cache, fichier)
    except OSError:
        pass


def _construire_index() -> list[tuple[dict[str, Any], list[float]]]:
    """Charge les articles et leurs embeddings (calculés une fois, puis mis en cache)."""
    articles = charger_connaissances()
    if not articles:
        return []

    cache = _charger_cache()
    manquants = [a for a in articles if _cle_article(a) not in cache]
    if manquants:
        # Un seul appel groupé pour tous les articles non encore encodés.
        vecteurs = generer_embeddings([_texte_article(a) for a in manquants])
        for article, vecteur in zip(manquants, vecteurs):
            cache[_cle_article(article)] = vecteur
        _sauver_cache(cache)

    return [(a, cache[_cle_article(a)]) for a in articles]


def _get_index() -> list[tuple[dict[str, Any], list[float]]]:
    global _INDEX
    if _INDEX is None:
        # En cas d'échec (clé absente, réseau), l'exception remonte et _INDEX
        # reste None : l'appelant bascule alors sur la recherche par mots-clés.
        _INDEX = _construire_index()
    return _INDEX


def _cosinus(a: list[float], b: list[float]) -> float:
    produit = sum(x * y for x, y in zip(a, b))
    norme_a = math.sqrt(sum(x * x for x in a))
    norme_b = math.sqrt(sum(y * y for y in b))
    if norme_a == 0 or norme_b == 0:
        return 0.0
    return produit / (norme_a * norme_b)


def rechercher_connaissances_semantique(
    question: str,
    limite: int = 5,
) -> list[dict[str, Any]]:
    """Classe les articles par similarité sémantique (embeddings multilingues).

    Fonctionne quelle que soit la langue de la question : aucune traduction
    préalable n'est nécessaire.
    """
    index = _get_index()
    if not index:
        return []
    vecteur_question = generer_embedding(question)
    scores = [(_cosinus(vecteur_question, v), article) for article, v in index]
    scores.sort(key=lambda paire: paire[0], reverse=True)
    return [article for _, article in scores[:limite]]


def _rechercher_par_mots_cles(
    question: str,
    limite: int,
) -> list[dict[str, Any]]:
    """Repli : recherche par mots-clés (base française)."""
    mots_question = {
        mot.strip("?!.,;:'\"()")
        for mot in question.lower().split()
    } - MOTS_VIDES
    resultats = []

    for article in charger_connaissances():
        texte = (article["titre"] + " " + article["contenu"]).lower()
        score = sum(1 for mot in mots_question if len(mot) > 2 and mot in texte)
        if score > 0:
            resultats.append((score, article))

    resultats.sort(key=lambda resultat: resultat[0], reverse=True)
    return [article for score, article in resultats[:limite]]


def rechercher_connaissances(
    question: str,
    limite: int = 5,
) -> list[dict[str, Any]]:
    """Recherche sémantique (embeddings), avec repli mots-clés si indisponible."""

    if not isinstance(question, str) or not question.strip():
        return []

    if not isinstance(limite, int) or isinstance(limite, bool) or limite <= 0:
        return []

    try:
        resultats = rechercher_connaissances_semantique(question, limite)
        if resultats:
            return resultats
    except Exception:
        # Pas de clé API / erreur réseau : on retombe sur les mots-clés.
        pass

    return _rechercher_par_mots_cles(question, limite)