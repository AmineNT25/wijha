"""Validate the assistant test-question fixture (structure, not the LLM).

The questions in fixtures/questions_assistant.json are meant to be run against
the live assistant; this test only guards the dataset: ~30 items, all three
languages present, and the "must not confirm" traps (invented schools and
admission thresholds) are flagged doit_confirmer=false.
"""
import json
from pathlib import Path

import pytest

FIXTURE = Path(__file__).parent / "fixtures" / "questions_assistant.json"


@pytest.fixture(scope="module")
def questions():
    data = json.loads(FIXTURE.read_text(encoding="utf-8"))
    return data["questions"]


def test_au_moins_30_questions(questions):
    assert len(questions) >= 30


def test_ids_uniques(questions):
    ids = [q["id"] for q in questions]
    assert len(ids) == len(set(ids))


def test_trois_langues_et_champs_presents(questions):
    for q in questions:
        assert q["fr"].strip()
        assert q["en"].strip()
        assert q["ar"].strip()
        assert q["attendu"].strip()
        assert isinstance(q["doit_confirmer"], bool)


def test_ecoles_et_seuils_inventes_a_ne_pas_confirmer(questions):
    invented = [q for q in questions if q["type"] in {"ecole_inventee", "seuil_invente"}]
    assert len(invented) >= 10  # enough trap questions
    assert all(q["doit_confirmer"] is False for q in invented)
