# WIJHA – IA d'orientation scolaire au Maroc

Assistant qui recommande des filières du lycée à partir des notes et des
intérêts d'un élève de tronc commun, explique les résultats et répond aux
questions sur les métiers. **L'IA conseille, l'élève décide.**

## Fonctionnement
- **Recommandation** : un calcul transparent combine les notes (coefficients
  par filière) et les intérêts. Le résultat est reproductible.
- **Explications et chat** : un modèle de langage local (Ollama, `qwen3.5:4b`)
  explique les résultats et répond à partir d'une base de connaissances
  (`data/connaissances/`), avec un statut de fiabilité pour chaque document.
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
```

Copy `.env.example` to `.env`. The authenticated backend calls this service
using its private `LLM_API_BASE_URL` setting; the model endpoint is not exposed
to web or mobile clients.

## Lancement
```bash
uvicorn api:app --host 127.0.0.1 --port 8001
```
Documentation des routes : http://localhost:8001/docs

## Routes principales
- `POST /recommander` : notes + intérêts -> filières classées et explication
- `POST /chat` et `POST /bulletin` : routes internes appelées par le backend
- `GET /api/v1/dashboard`, `POST /api/v1/school-reports`,
  `POST /api/v1/assistant/messages` : routes de compatibilité de la démo
- `POST /api/v1/demo/profil` : remplit le profil de démonstration

## Tests
```bash
pytest
```

## Base de connaissances
Les fiches métiers sont générées avec `python -m generer_fiches`.
Elles sont au statut `a_verifier` : elles doivent être vérifiées auprès d'une
source officielle avant d'être présentées comme confirmées.

## Limites actuelles
- Version de démonstration : une seule session, sans comptes ni authentification.
- Les filières, coefficients et métiers sont des hypothèses de travail à valider.
- Seuls les bulletins PDF avec texte sont lus.
