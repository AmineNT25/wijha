# Knowledge base — verification checklist

All **24** articles in `llm/data/connaissances/` are currently `statut: "a_verifier"`
(unverified). Each already has a `source` and a `date_verification` field (both
`null`), and the generator `llm/generer_fiches.py` emits them too — so no schema
change is needed.

**How to verify (human-in-the-loop):** for each claim below, check it against an
official source, then on that article set `source` to the official reference
(URL or document), set `date_verification` to the date checked, and only then
change `statut` from `"a_verifier"` to `"verifiee"`. Do **not** mark anything
verified without a checked official source. Leave `statut` as `"a_verifier"`
until done. (Claude has not verified or changed any status.)

**Suggested official sources**
- Ministère de l'Éducation nationale (men.gov.ma) — baccalauréat tracks and
  post-tronc-commun orientation.
- Ministère de l'Enseignement supérieur (enssup.gov.ma) and the national
  orientation portals — post-bac pathways, admission, thresholds.
- Each school/faculty's own official site — CPGE lycées, ENSA/ENSAM/EMI/ENSIAS,
  ENCG/ISCAE, FMP/FMD/FMPR, FSJES, architecture schools — for admission rules,
  concours, durations and fees.

---

## orientation.json (2)

**1. « Orientation après le tronc commun au Maroc »** (type: officielle)
- [ ] After the tronc commun, students choose a baccalauréat track based on
  results, interests and study plans. → confirm the official process/wording.

**2. « Orientation et projet professionnel »** (type: complémentaire)
- [ ] General guidance statement (no Morocco-specific facts). → confirm it makes
  no unverifiable factual claim; mostly advisory.

## orientation_superieur.json (10)

**3. « Orientation après le baccalauréat au Maroc »** (officielle)
- [ ] The list of post-bac pathways and school families: CPGE; engineering
  (ENSA, ENSAM, EMI…); business (ENCG, ISCAE…); faculties (FSJES, Lettres,
  Sciences…); medicine (FMP, FMD, FMPR…); architecture; specialised institutes.
- [ ] That admission conditions, thresholds and procedures vary by institution.

**4. « Les classes préparatoires aux grandes écoles (CPGE) »**
- [ ] CPGE last **two years** and prepare for grandes écoles entrance concours.
- [ ] The listed filières **MPSI, PCSI, PTSI, BCPST, ECS, ECT** and literary ones
  exist and are current (names/structure may have changed).
- [ ] Admission on school record, notably maths/physics/French marks.

**5. « Les écoles d'ingénieurs au Maroc (ENSA, ENSAM, EMI) »**
- [ ] Recruitment mainly after a scientific bac (sciences maths, sciences
  physiques, STE, STM) or after CPGE; admission on concours or dossier.
- [ ] Programmes generally last **five years** after the bac.
- [ ] ENSA / ENSAM / EMI are correctly named and still active.

**6. « Les études de médecine, pharmacie et dentaire au Maroc »**
- [ ] Accessible after a scientific bac, generally with strong SVT/physics/maths.
- [ ] Admission on dossier or concours depending on faculty.
- [ ] Duration **six to nine years** depending on specialty.

**7. « Les écoles de commerce et de gestion au Maroc (ENCG, ISCAE) »**
- [ ] Recruitment after the bac, often on concours or dossier.
- [ ] Duration generally **five years** after the bac.
- [ ] ENCG / ISCAE correctly named and still active.

**8. « Les facultés des sciences, lettres et sciences humaines au Maroc »**
- [ ] FSJES / Faculté des Lettres et Sciences Humaines / Faculté des Sciences
  admit bacheliers by track; licence → master → doctorat.
- [ ] Access generally open to bac holders, some filières selective.

**9. « Les écoles d'architecture au Maroc »**
- [ ] Recruitment after the bac, often on concours (drawing, creativity, general
  culture); studies generally **five years**.

**10. « Les études d'informatique au Maroc après le bac »**
- [ ] Paths at university (licence / licence pro), engineering schools (ENSA,
  **ENSIAS**, EMI) or private institutions.
- [ ] ENSIAS correctly named and still active.

**11. « Les études de droit et de sciences politiques au Maroc »**
- [ ] Mainly at FSJES or specialised schools; access generally after the bac,
  sometimes with concours.

**12. « Choisir entre CPGE, école d'ingénieurs et faculté »**
- [ ] Advisory comparison (no hard facts). → confirm it states no unverifiable
  threshold/figure.

## fiches_metiers.json (12)

For **every** métier fiche verify two claims: (a) the **associated lycée
filières** are appropriate, and (b) the **study-domain** indication is accurate
(these fiches intentionally state no school, admission condition or duration).

| # | Métier | Associated lycée filières to verify | Study domain to verify |
|---|--------|-------------------------------------|------------------------|
| 13 | Développeur informatique | Sciences mathématiques; Sciences et technologies électriques | informatique, développement logiciel |
| 14 | Ingénieur cybersécurité | Sciences mathématiques; STE; STM | informatique, réseaux et sécurité des systèmes |
| 15 | Ingénieur en intelligence artificielle | Sciences mathématiques | informatique et mathématiques appliquées |
| 16 | Ingénieur en génie électrique | STE; Sciences mathématiques | génie électrique et électronique |
| 17 | Ingénieur en génie civil | Sciences mathématiques; STM | génie civil et construction |
| 18 | Biologiste | Sciences expérimentales | biologie et sciences de la vie |
| 19 | Gestionnaire d'entreprise | Sciences économiques et gestion | gestion et économie |
| 20 | Designer graphique | Lettres et sciences humaines; STM | design et communication visuelle |
| 21 | Développeur web | Sciences mathématiques; STE | informatique et développement web |
| 22 | Analyste en sécurité informatique | Sciences mathématiques; STE; STM | informatique, réseaux et sécurité des systèmes |
| 23 | Data scientist | Sciences mathématiques; Sciences économiques et gestion | mathématiques, statistiques et informatique |
| 24 | Ingénieur en automatisation | STE; STM; Sciences mathématiques | automatisation, électronique et robotique |

(STE = Sciences et technologies électriques, STM = Sciences et technologies
mécaniques.)
