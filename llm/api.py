"""API WIJHA : expose le moteur d'orientation au front-end.

Lancement :  uvicorn api:app --reload --port 8000
Documentation interactive : http://localhost:8000/docs
"""
import hmac
import os
import tempfile
from typing import Literal

from fastapi import Depends, FastAPI, File, HTTPException, Security, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from fastapi.security import APIKeyHeader
from pydantic import BaseModel, Field

from src.ai_explainer import conseils_secours, generer_conseils
from src.bulletin_analyzer import analyser_bulletin_pdf
from src.chatbot import envoyer_message, repondre_flux
from src.data_loader import charger_metiers_par_filiere
from src.scoring import recommander

app = FastAPI(title="WIJHA – IA d'orientation", version="0.1")

# Shared-secret authentication. The backend (and only the backend) is expected
# to call the protected endpoints with the X-LLM-API-Key header. /sante stays
# open so that infrastructure health checks keep working.
API_KEY_HEADER = "X-LLM-API-Key"
_api_key_scheme = APIKeyHeader(name=API_KEY_HEADER, auto_error=False)


def exiger_cle_api(cle_fournie: str | None = Security(_api_key_scheme)) -> None:
    """Reject the request unless it carries the shared secret.

    Fails closed: if LLM_API_KEY is unset in the environment, every protected
    endpoint is refused rather than left open.
    """
    cle_attendue = os.getenv("LLM_API_KEY")
    if not cle_attendue:
        raise HTTPException(
            status_code=503,
            detail="LLM API authentication is not configured.",
        )
    if not cle_fournie or not hmac.compare_digest(cle_fournie, cle_attendue):
        raise HTTPException(
            status_code=401,
            detail="Invalid or missing API key.",
        )


def _origines_cors() -> list[str]:
    """Comma-separated allowlist from CORS_ALLOWED_ORIGINS (empty by default)."""
    brut = os.getenv("CORS_ALLOWED_ORIGINS", "")
    return [origine.strip() for origine in brut.split(",") if origine.strip()]


# No wildcard: only the origins explicitly listed in CORS_ALLOWED_ORIGINS are
# allowed. With the variable unset the list is empty and no cross-origin
# browser request is permitted.
app.add_middleware(
    CORSMiddleware,
    allow_origins=_origines_cors(),
    allow_methods=["*"],
    allow_headers=["*"],
)

MESSAGE_SECOURS_CHAT = (
    "Je suis momentanément indisponible. Tu peux relire tes recommandations "
    "ou réessayer dans un instant. Rappel : je donne des pistes, "
    "c'est toi qui décides."
)

# Localised fallback shown when the model is unavailable.
MESSAGES_SECOURS_CHAT = {
    "fr": MESSAGE_SECOURS_CHAT,
    "en": (
        "I'm briefly unavailable. You can review your recommendations or try "
        "again in a moment. Remember: I offer suggestions — you decide."
    ),
    "ar": (
        "أنا غير متاح مؤقتاً. يمكنك مراجعة توصياتك أو المحاولة بعد قليل. "
        "تذكّر: أنا أقدّم اقتراحات، والقرار لك."
    ),
}


class DemandeRecommandation(BaseModel):
    notes: dict[str, float] = Field(default_factory=dict)
    interets: dict[str, float] = Field(default_factory=dict)
    niveau: str = "lycee"    # "college", "lycee" ou "superieur"
    priorites: list[str] = Field(default_factory=list)
    nombre: int = 3
    avec_explication: bool = True


class DemandeChat(BaseModel):
    question: str
    historique: list[dict[str, str]] = Field(default_factory=list)
    profil: dict | None = None
    language: Literal["fr", "en", "ar"] = "fr"


def section_filieres(resultats):
    """Section 5 écrite par Python : noms et scores exacts, sans invention."""
    lignes = [
        "### 5. Réfléchir à mon orientation",
        "",
        "Voici les filières proposées par le calcul, à partir de tes notes "
        "et de tes intérêts :",
        "",
    ]
    for rang, r in enumerate(resultats, start=1):
        lignes.append(f"{rang}. {r['nom']} : {r['score']}/100")
    lignes += [
        "",
        "Ce sont des pistes à explorer avec ta famille et tes professeurs. "
        "C'est toi qui décides.",
    ]
    return "\n".join(lignes)


def remplacer_section_5(texte, resultats):
    """Remplace la section 5 du modèle par la version calculée par Python."""
    debut = texte.find("### 5.")
    if debut == -1:
        return texte
    return texte[:debut].rstrip() + "\n\n" + section_filieres(resultats)


@app.get("/sante")
def sante():
    return {"statut": "ok"}


@app.post("/recommander", dependencies=[Depends(exiger_cle_api)])
def api_recommander(d: DemandeRecommandation):
    try:
        resultats = recommander(
            d.notes, d.interets, niveau=d.niveau,
            nombre=d.nombre, priorites=d.priorites or None,
        )
    except NotImplementedError as e:
        raise HTTPException(status_code=501, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

    for r in resultats:
        r["metiers"] = [
            {"nom": m["nom"], "competences": m.get("competences", [])}
            for m in charger_metiers_par_filiere(r["id"])
        ]

    explication, source = None, None
    if d.avec_explication:
        try:
            explication = generer_conseils(
                d.notes, d.interets, resultats, d.priorites
            )
            explication = remplacer_section_5(explication, resultats)
            source = "ia"
        except Exception:
            explication = conseils_secours(d.interets, resultats, d.priorites)
            source = "secours"

    return {"recommandations": resultats,
            "explication": explication,
            "source_explication": source}


@app.post("/chat", dependencies=[Depends(exiger_cle_api)])
def api_chat(d: DemandeChat):
    historique = list(d.historique)
    profil = dict(d.profil or {})
    profil["language"] = d.language
    try:
        reponse = envoyer_message(d.question, historique, profil)
        return {"reponse": reponse, "historique": historique, "secours": False}
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception:
        return {"reponse": MESSAGES_SECOURS_CHAT.get(d.language, MESSAGE_SECOURS_CHAT),
                "historique": d.historique, "secours": True}


@app.post("/chat/stream", dependencies=[Depends(exiger_cle_api)])
def api_chat_stream(d: DemandeChat):
    if not d.question or not d.question.strip():
        raise HTTPException(status_code=422, detail="La question ne peut pas être vide.")

    profil = dict(d.profil or {})
    profil["language"] = d.language
    secours = MESSAGES_SECOURS_CHAT.get(d.language, MESSAGE_SECOURS_CHAT)

    def generer():
        envoye = False
        try:
            for morceau in repondre_flux(d.question.strip(), profil, list(d.historique)):
                if morceau:
                    envoye = True
                    yield morceau
        except Exception:
            pass
        if not envoye:
            # Rien n'a pu être généré : repli localisé.
            yield secours

    return StreamingResponse(generer(), media_type="text/plain; charset=utf-8")


@app.post("/bulletin", dependencies=[Depends(exiger_cle_api)])
async def api_bulletin(fichier: UploadFile = File(...)):
    if not (fichier.filename or "").lower().endswith(".pdf"):
        raise HTTPException(status_code=422, detail="Le fichier doit être un PDF.")
    contenu = await fichier.read()
    if len(contenu) > 5 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="PDF trop volumineux (5 Mo max).")

    chemin = None
    try:
        with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as tmp:
            tmp.write(contenu)
            chemin = tmp.name
        resultat = analyser_bulletin_pdf(chemin)
    except Exception:
        raise HTTPException(status_code=422, detail="Bulletin illisible.")
    finally:
        if chemin and os.path.exists(chemin):
            os.remove(chemin)

    # Le texte brut du bulletin n'est pas renvoyé (données personnelles).
    resultat.pop("texte_extrait", None)
    resultat["a_verifier_par_eleve_et_parent"] = True
    return resultat