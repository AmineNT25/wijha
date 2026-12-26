"""Idempotent seed data for the WIJHA backend.

Currently seeds the careers catalogue so the authenticated /spaces dashboard
and Careers page have careers to rank and recommend. Safe to run on every
startup: it only inserts when the table is empty.
"""

from sqlalchemy.orm import Session

from models import Career


CAREERS: list[dict] = [
    {
        "code": "IL",
        "title": "Ingénieur logiciel",
        "domain": "Numérique",
        "description": "Concevoir, développer et maintenir des applications et des systèmes informatiques.",
        "required_subjects": "Mathématiques,Informatique,Physique-Chimie",
        "min_average_recommended": 14.0,
    },
    {
        "code": "DS",
        "title": "Data scientist",
        "domain": "Numérique & données",
        "description": "Transformer des données complexes en analyses et en modèles utiles à la décision.",
        "required_subjects": "Mathématiques,Informatique",
        "min_average_recommended": 14.0,
    },
    {
        "code": "IE",
        "title": "Ingénieur environnement",
        "domain": "Sciences & environnement",
        "description": "Imaginer des solutions concrètes pour protéger les ressources naturelles.",
        "required_subjects": "Sciences,Physique-Chimie,SVT",
        "min_average_recommended": 13.0,
    },
    {
        "code": "AR",
        "title": "Architecte",
        "domain": "Création & espace",
        "description": "Concevoir des espaces adaptés aux besoins des personnes et des villes.",
        "required_subjects": "Mathématiques,Arts",
        "min_average_recommended": 13.0,
    },
    {
        "code": "ME",
        "title": "Médecin",
        "domain": "Santé",
        "description": "Prévenir, diagnostiquer et soigner pour accompagner la santé des patients.",
        "required_subjects": "SVT,Physique-Chimie,Sciences",
        "min_average_recommended": 15.0,
    },
    {
        "code": "BI",
        "title": "Biologiste",
        "domain": "Sciences du vivant",
        "description": "Étudier le vivant pour mieux comprendre la santé et les écosystèmes.",
        "required_subjects": "SVT,Sciences",
        "min_average_recommended": 13.0,
    },
    {
        "code": "PS",
        "title": "Psychologue",
        "domain": "Humain & société",
        "description": "Écouter, comprendre et accompagner les personnes à chaque étape de leur vie.",
        "required_subjects": "SVT,Français,Philosophie",
        "min_average_recommended": 12.0,
    },
    {
        "code": "DI",
        "title": "Designer d'interaction",
        "domain": "Création numérique",
        "description": "Créer des expériences numériques simples, utiles et accessibles.",
        "required_subjects": "Arts,Informatique",
        "min_average_recommended": 12.0,
    },
    {
        "code": "PR",
        "title": "Professeur",
        "domain": "Éducation",
        "description": "Transmettre des savoirs et accompagner la réussite des élèves.",
        "required_subjects": "Français,Histoire-Géographie",
        "min_average_recommended": 12.0,
    },
    {
        "code": "JU",
        "title": "Juriste",
        "domain": "Droit & société",
        "description": "Conseiller et défendre en s'appuyant sur le droit et l'argumentation.",
        "required_subjects": "Français,Histoire-Géographie,Philosophie",
        "min_average_recommended": 13.0,
    },
]


def seed_careers(db: Session) -> None:
    """Insert the careers catalogue if it is empty (idempotent)."""
    if db.query(Career).count() > 0:
        return
    for payload in CAREERS:
        db.add(Career(**payload))
    db.commit()
