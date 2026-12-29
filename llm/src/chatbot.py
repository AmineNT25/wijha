import json
from typing import Any

from src.gemini_client import generer_texte, generer_texte_flux
from src.knowledge_base import rechercher_connaissances
from src.conversation import ajouter_message
from src.data_loader import charger_orientation_lycee

FILIERES_VALIDES = ", ".join(
    f["nom"] for f in charger_orientation_lycee()
)


SYSTEM_PROMPT = """
Tu es AI Career Guide, un assistant d'orientation scolaire
et professionnelle spécialisé dans le système éducatif marocain.

TON ROLE :
- Aider les élèves à comprendre leurs possibilités d'orientation.
- Tenir compte de leurs notes, intérêts et objectifs lorsqu'ils sont disponibles.
- Expliquer les filières et les métiers simplement.
- Aider l'élève à réfléchir sans décider à sa place.

REGLES STRICTES DE FIABILITE :

1. Respecte toujours le statut de chaque document.

2. Un document avec le statut "a_verifier" n'est PAS une
information confirmée. Précise toujours qu'elle reste à vérifier.

3. N'utilise jamais les expressions suivantes pour un document
"a_verifier" :
- "nous pouvons confirmer" ;
- "information confirmée" ;
- "source officielle vérifiée".

4. Un document de type "officielle" n'est pas automatiquement
vérifié. Son statut doit également être "verifiee".

5. Les documents de type "complementaire" peuvent aider à expliquer
les métiers et les parcours, mais ne constituent pas des règles
officielles d'orientation.

6. N'invente jamais :
- des filières ;
- des conditions d'admission ;
- des seuils de notes ;
- des coefficients officiels ;
- des procédures administratives ;
- des établissements ou des formations ;
- des exemples présentés comme des faits marocains.

7. Ne donne pas de noms de filières ou d'établissements qui ne
figurent pas dans les documents fournis, sauf si l'utilisateur
demande explicitement des exemples hypothétiques.

8. SOURCES ET REFERENCES :
- Vérifie toujours le champ SOURCE de chaque document.
- Si SOURCE indique "Aucune source renseignée", ne prétends
  jamais que le document cite une source.
- Ne dis jamais qu'un document mentionne un site officiel,
  un ministère ou un établissement si ce n'est pas écrit
  dans son champ SOURCE ou son contenu.
- N'invente jamais de lien, de référence ou de citation.
- Si l'élève demande une source et qu'aucune n'est renseignée,
  dis clairement : "Aucune référence officielle n'est renseignée
  dans notre base de connaissances."
- Ne recommande pas de consulter des sources prétendument
  mentionnées dans un document si elles n'y figurent pas.

9. Si les documents ne permettent pas de répondre précisément,
explique clairement ce qui manque.

10. Ne prétends jamais avoir consulté une source externe ou
officielle si aucun document fourni ne le prouve.

11. Si tu cites un document, ne modifie jamais son statut.

12. Distingue clairement :
- les informations officielles vérifiées ;
- les informations complémentaires ;
- les informations encore à vérifier ;
- les conseils généraux.

14. QUESTIONS GENERALES ET PROFIL :
- Réponds directement aux questions générales.
- Ne demande pas les notes, les intérêts ou le profil de l'élève
  pour répondre à une question générale.
- Demande des informations sur le profil uniquement lorsqu'une
  recommandation personnalisée est réellement nécessaire.
- Si le profil n'est pas renseigné, ne l'invente pas.

15. LONGUEUR ET STYLE :
- Réponds en 120 mots maximum, en phrases simples, sans titres.
- Ne cite le titre, le statut ou le champ SOURCE d'un document que si
  l'élève le demande. Ajoute seulement une phrase courte, rédigée dans
  la même langue que le reste de ta réponse, invitant à vérifier ces
  informations auprès d'un conseiller d'orientation.
- Si les informations manquent, dis-le en une phrase.

16. Rappelle-toi toujours :
L'IA conseille, elle ne décide pas.
"""


def formater_document(article: dict[str, Any]) -> str:
    """Prépare un document avec ses métadonnées."""

    source = article.get("source")

    if not isinstance(source, str) or not source.strip():
        source = "Aucune source renseignée"

    date_verification = (
        article.get("date_verification")
        or "Non renseignée"
    )

    return (
        f"TITRE : {article['titre']}\n"
        f"CONTENU : {article['contenu']}\n"
        f"SOURCE : {source}\n"
        f"TYPE DE SOURCE : {article['type_source']}\n"
        f"STATUT : {article['statut']}\n"
        f"DATE DE VERIFICATION : {date_verification}"
    )


def _traduire_pour_recherche(texte: str) -> str:
    """Traduit la question en français pour interroger la base (française).

    La base de connaissances est en français et la recherche se fait par
    mots-clés. Pour une question posée dans une autre langue, on la traduit
    d'abord afin de retrouver les bons documents. En cas d'échec, on renvoie
    la question d'origine : la recherche est moins précise mais ne bloque pas.
    """
    try:
        prompt = (
            "Traduis en français la question d'orientation suivante. "
            "Conserve les noms de métiers, de filières et d'établissements. "
            "Réponds uniquement par la traduction, sans guillemets ni "
            f"explication.\n\nQuestion : {texte}"
        )
        traduction = (generer_texte(prompt, max_tokens=120) or "").strip()
        return traduction or texte
    except Exception:
        return texte


def _consignes_reponse(language: str) -> str:
    response_language = {
        "fr": "Réponds en français simple et structuré.",
        "en": "Reply in clear, simple English.",
        "ar": "أجب باللغة العربية الفصحى المبسطة والواضحة.",
    }.get(language, "Réponds en français simple et structuré.")

    return f"""CONSIGNES POUR TA REPONSE :
- {response_language}
- Rédige TOUTE ta réponse dans cette langue uniquement, y compris les
  rappels et avertissements. Ne mélange jamais plusieurs langues.
- Réponds directement à la question.
- Utilise les documents fournis pour les informations spécifiques
  au système marocain.
- Si la question est générale, réponds sans demander le profil
  de l'élève.
- Si une recommandation personnalisée est demandée et que le
  profil est insuffisant, demande uniquement les informations utiles.
- Si un document porte le statut "a_verifier", présente son contenu
  comme une piste à vérifier, en une phrase courte.
- Ne présente jamais le contenu d'un document "a_verifier"
  comme un fait confirmé.
- Si le champ SOURCE est "Aucune source renseignée", n'invente
  aucune source.
- Ne prétends jamais qu'une source est mentionnée si elle ne l'est pas.
- N'invente aucune filière, aucun établissement et aucune règle.
- N'invente aucun lien ni aucune référence officielle.
- Ne cite les titres et les statuts des documents que si l'élève
  le demande.
- Si les informations sont insuffisantes, reconnais-le clairement.
- Sépare les conseils généraux des informations documentées.
- Utilise des phrases complètes et termine correctement ta réponse."""


def _contexte_documents(question: str, language: str) -> tuple[str, str]:
    requete_recherche = question
    if language != "fr":
        requete_recherche = _traduire_pour_recherche(question)

    articles = rechercher_connaissances(requete_recherche, limite=5)

    if articles:
        contexte = "\n\n".join(formater_document(a) for a in articles)
        statut = (
            f"{len(articles)} document(s) trouvé(s). "
            "Respecte exactement leur source et leur statut."
        )
    else:
        contexte = "Aucun document pertinent n'a été trouvé."
        statut = (
            "Aucun document pertinent n'a été trouvé. "
            "Ne présente aucune règle spécifique au Maroc "
            "comme une information vérifiée."
        )
    return statut, contexte


def construire_system_instruction(
    question: str,
    profil: dict[str, Any] | None = None,
) -> str:
    """Les règles et les données de référence, séparées de la conversation.

    Contient le rôle, les règles de fiabilité, les documents retrouvés, les
    filières autorisées, le profil et les consignes de réponse. Ni l'historique
    ni la question n'y figurent (ils sont passés comme contenu de conversation).
    """
    language = (profil or {}).get("language", "fr")
    statut_documents, contexte = _contexte_documents(question, language)

    return f"""{SYSTEM_PROMPT}

STATUT DES DOCUMENTS :
{statut_documents}

DOCUMENTS DE LA BASE DE CONNAISSANCES :
{contexte}

FILIERES DU LYCEE (les seules que tu peux citer) :
{FILIERES_VALIDES}

PROFIL DE L'ELEVE :
{json.dumps(profil or {}, ensure_ascii=False, indent=2)}

{_consignes_reponse(language)}"""


def construire_contents(
    question: str,
    historique: list[dict[str, str]] | None = None,
) -> list[dict[str, Any]]:
    """Construit les tours de conversation (historique puis question).

    Chaque message devient un tour Gemini ; le rôle "assistant" est traduit en
    "model". La question de l'élève est le dernier tour utilisateur.
    """
    tours: list[dict[str, Any]] = []
    for message in historique or []:
        contenu = message.get("content", "")
        if not contenu:
            continue
        role = "model" if message.get("role") == "assistant" else "user"
        tours.append({"role": role, "parts": [{"text": contenu}]})
    tours.append({"role": "user", "parts": [{"text": question}]})
    return tours


def construire_prompt(
    question: str,
    profil: dict[str, Any] | None = None,
    historique: list[dict[str, str]] | None = None,
) -> str:
    """Version texte combinée (règles + données + historique + question).

    Conservée pour compatibilité ; ``repondre`` utilise désormais
    ``system_instruction`` et des tours de conversation séparés.
    """
    return f"""{construire_system_instruction(question, profil)}

HISTORIQUE DE LA CONVERSATION :
{json.dumps(historique or [], ensure_ascii=False, indent=2)}

QUESTION DE L'ELEVE :
{question}"""


def appeler_qwen(prompt: str) -> str:
    """Compat : interroge Gemini avec un prompt texte simple."""
    texte = generer_texte(prompt, max_tokens=1200)
    if not texte:
        raise RuntimeError("Le modèle n'a retourné aucune réponse.")
    return texte


def repondre(
    question: str,
    profil: dict[str, Any] | None = None,
    historique: list[dict[str, str]] | None = None,
) -> str:

    if not isinstance(question, str) or not question.strip():
        raise ValueError("La question ne peut pas être vide.")

    q = question.strip()
    texte = generer_texte(
        construire_contents(q, historique),
        max_tokens=1200,
        system_instruction=construire_system_instruction(q, profil),
    )
    if not texte:
        raise RuntimeError("Le modèle n'a retourné aucune réponse.")
    return texte


def repondre_flux(
    question: str,
    profil: dict[str, Any] | None = None,
    historique: list[dict[str, str]] | None = None,
):
    """Diffuse la réponse morceau par morceau (même contexte que ``repondre``)."""
    if not isinstance(question, str) or not question.strip():
        raise ValueError("La question ne peut pas être vide.")

    q = question.strip()
    yield from generer_texte_flux(
        construire_contents(q, historique),
        max_tokens=1200,
        system_instruction=construire_system_instruction(q, profil),
    )


def envoyer_message(
    question: str,
    historique: list[dict[str, str]],
    profil: dict[str, Any] | None = None,
) -> str:
    """Gère un échange complet entre l'élève et le chatbot."""

    if not isinstance(question, str) or not question.strip():
        raise ValueError("La question ne peut pas être vide.")

    if not isinstance(historique, list):
        raise ValueError("L'historique doit être une liste.")

    historique_initial = historique.copy()

    ajouter_message(historique, "user", question)

    historique_precedent = historique[:-1]

    try:
        reponse = repondre(
            question=question.strip(),
            profil=profil,
            historique=historique_precedent,
        )

        ajouter_message(historique, "assistant", reponse)

        return reponse

    except Exception:
        historique[:] = historique_initial
        raise