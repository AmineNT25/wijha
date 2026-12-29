# WIJHA – IA d'orientation scolaire au Maroc

Assistant qui recommande des filières du lycée à partir des notes et des
intérêts d'un élève de tronc commun, explique les résultats et répond aux
questions sur les métiers. **L'IA conseille, l'élève décide.**

## Fonctionnement
- **Recommandation** : un calcul transparent combine les notes (coefficients
  par filière) et les intérêts. Le résultat est reproductible.
- **Explications et chat** : un modèle de langage explique les résultats et
  répond à partir d'une base de connaissances (`data/connaissances/`), avec un
  statut de fiabilité pour chaque document. La recherche de documents est
  **sémantique et multilingue** (embeddings Gemini, `GEMINI_EMBEDDING_MODEL`,
  mis en cache) : une question en FR/EN/AR retrouve les bons documents sans
  traduction préalable. En l'absence de clé API, un repli par mots-clés
  s'applique.
- **Bulletins** : lecture des bulletins PDF contenant du texte (pas les photos).
- **Données** : le modèle tourne sur l'ordinateur ; rien n'est envoyé à un tiers.

## Installation
```bash
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
ollama pull qwen3.5:4b
```

## Configuration (fichier `.env`, jamais sur GitHub)
```
OLLAMA_URL=http://localhost:11434/api/generate
OLLAMA_MODEL=qwen3.5:4b
AI_TIMEOUT=180
AI_TEMPERATURE=0.2
LLM_API_KEY=change-me-shared-secret
CORS_ALLOWED_ORIGINS=
```

Copy `.env.example` to `.env`. The authenticated backend calls this service
using its private `LLM_API_BASE_URL` setting; the model endpoint is not exposed
to web or mobile clients. `/recommander`, `/chat` and `/bulletin` require the
shared secret `LLM_API_KEY` via the `X-LLM-API-Key` header (sent by the
backend); if the key is unset the service refuses those requests. Browser
access is limited to the origins listed in `CORS_ALLOWED_ORIGINS` (empty by
default).

## Lancement
```bash
uvicorn api:app --host 127.0.0.1 --port 8001
```
Documentation des routes : http://localhost:8001/docs

## Routes principales
Toutes exigent l'en-tête `X-LLM-API-Key`, sauf `GET /sante`.
- `POST /recommander` : notes + intérêts -> filières classées et explication
- `POST /chat` et `POST /bulletin` : routes internes appelées par le backend
- `GET /sante` : vérification de santé (ouverte)

## Tests
```bash
pytest
```

## Base de connaissances
Les fiches métiers sont générées avec `python -m generer_fiches`.
Elles sont au statut `a_verifier` : elles doivent être vérifiées auprès d'une
source officielle avant d'être présentées comme confirmées.

## Limites actuelles
- Les comptes et l'authentification sont gérés par le backend ; ce service
  n'expose que des routes protégées par le secret partagé.
- Les filières, coefficients et métiers sont des hypothèses de travail à valider.
- Seuls les bulletins PDF avec texte sont lus.
