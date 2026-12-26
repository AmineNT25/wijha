"use client";

import React, { useMemo, useState } from "react";
import { careerLabel, localized, spaceCopy } from "@/data/spacesCopy";
import type { Career, DashboardData, Language } from "@/types/career";
import type { DemoCareer, DemoSession, DemoSnapshot } from "@/types/demo";
import { CareerCard } from "./CareerCard";
import { DemoConfirmDialog, DemoModal } from "@/components/demo/DemoModal";

interface DemoCareerActions {
  snapshot: DemoSnapshot;
  session: DemoSession | null;
  selectedStudentId: string;
  busy: boolean;
  onCreateCareer: (payload: Record<string, unknown>) => Promise<boolean>;
  onUpdateCareer: (id: string, payload: Record<string, unknown>) => Promise<boolean>;
  onDeleteCareer: (id: string) => Promise<boolean>;
  onUpsertRecommendation: (payload: {
    studentId: string;
    careerId: string;
    isDiscovered?: boolean;
    isFavorite?: boolean;
    match?: number;
  }) => Promise<boolean>;
}

interface CareersPageProps {
  data: DashboardData;
  language: Language;
  demoMode?: boolean;
  demo?: DemoCareerActions;
}

const categoryFilters = [
  { id: "all", fr: "Toutes", en: "All", ar: "الكل", terms: [] },
  { id: "technology", fr: "Informatique", en: "Technology", ar: "التقنية", terms: ["tech", "logic", "software", "data", "informatique", "données", "numérique"] },
  { id: "health", fr: "Santé", en: "Health", ar: "الصحة", terms: ["health", "santé", "psych", "médec", "biology", "biolog", "vivant"] },
  { id: "industry", fr: "Industrie", en: "Industry", ar: "الصناعة", terms: ["industry", "industrie", "energy", "énergie", "environnement"] },
  { id: "design", fr: "Design", en: "Design", ar: "التصميم", terms: ["design", "création", "interaction", "architect"] },
];

export function CareersPage({
  data,
  language,
  demoMode = false,
  demo,
}: CareersPageProps) {
  const t = spaceCopy[language];
  const [query, setQuery] = useState("");
  const [selectedCareer, setSelectedCareer] = useState<Career | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [careerModal, setCareerModal] = useState<{
    mode: "create" | "edit";
    target?: DemoCareer;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DemoCareer | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [studyYears, setStudyYears] = useState("5");
  const [description, setDescription] = useState("");
  const [initialMatch, setInitialMatch] = useState("80");
  const [matchDraft, setMatchDraft] = useState<string>("");

  const canWrite = Boolean(demo?.session);

  const recMap = useMemo(() => {
    const map = new Map<string, { isFavorite: boolean; isDiscovered: boolean; match: number }>();
    if (!demo) return map;
    for (const r of demo.snapshot.recommendations) {
      if (r.studentId === demo.selectedStudentId) {
        map.set(r.careerId, {
          isFavorite: r.isFavorite,
          isDiscovered: r.isDiscovered,
          match: r.match,
        });
      }
    }
    return map;
  }, [demo]);

  const careers = data.careers.filter(
    (career) =>
      `${careerLabel(career, language).title} ${careerLabel(career, language).category}`
        .toLocaleLowerCase()
        .includes(query.toLocaleLowerCase()) &&
      (selectedCategory === "all" ||
        categoryFilters
          .find((filter) => filter.id === selectedCategory)
          ?.terms.some((term) =>
            `${career.title} ${career.category}`.toLocaleLowerCase().includes(term),
          )),
  );

  const openCreate = () => {
    setTitle("");
    setCategory("Création & technologie");
    setStudyYears("5");
    setDescription("");
    setInitialMatch("80");
    setCareerModal({ mode: "create" });
  };

  const openEdit = (careerId: string) => {
    const found = demo?.snapshot.careers.find((c) => c.id === careerId);
    if (!found) return;
    setTitle(found.title);
    setCategory(found.category);
    setStudyYears(String(found.studyYears));
    setDescription(found.description);
    setCareerModal({ mode: "edit", target: found });
  };

  const submitCareer = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!demo) return;
    const payload = {
      title: title.trim(),
      category: category.trim(),
      studyYears: Number(studyYears),
      description: description.trim(),
      longDescription: description.trim(),
      studentId: demo.selectedStudentId,
      initialMatch: Number(initialMatch),
    };
    const ok =
      careerModal?.mode === "edit" && careerModal.target
        ? await demo.onUpdateCareer(careerModal.target.id, payload)
        : await demo.onCreateCareer(payload);
    if (ok) setCareerModal(null);
  };

  const activeCareer = selectedCareer
    ? data.careers.find((c) => c.id === selectedCareer.id) ?? null
    : null;
  const activeRec = activeCareer ? recMap.get(activeCareer.id) : undefined;
  const activeDemoCareer = activeCareer
    ? demo?.snapshot.careers.find((c) => c.id === activeCareer.id)
    : undefined;

  return (
    <>
      <div className="page-heading careers-heading">
        <div>
          <h1>{localized(language, "Carrières", "Careers", "المهن")}</h1>
          <p>
            {localized(
              language,
              "Les métiers qui correspondent à ton profil, classés par compatibilité.",
              "Careers that match your profile, ranked by compatibility.",
              "مهن تناسب ملفك، مرتبة حسب التوافق.",
            )}
          </p>
        </div>
        <div className="demo-inline-actions">
          <input
            aria-label={t.search}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.search}
            type="search"
            value={query}
          />
          {demoMode && canWrite ? (
            <button
              className="primary-button demo-compact-btn"
              disabled={demo?.busy}
              onClick={openCreate}
              type="button"
            >
              + {localized(language, "Métier", "Career", "مهنة")}
            </button>
          ) : null}
        </div>
      </div>

      <div
        aria-label={localized(language, "Filtrer par domaine", "Filter by field", "تصفية حسب المجال")}
        className="career-filters"
        role="group"
      >
        {categoryFilters.map((filter) => (
          <button
            aria-pressed={selectedCategory === filter.id}
            className={selectedCategory === filter.id ? "active" : ""}
            key={filter.id}
            onClick={() => setSelectedCategory(filter.id)}
            type="button"
          >
            {filter[language]}
          </button>
        ))}
      </div>

      <div className="career-grid full">
        {careers.map((career) => (
          <CareerCard
            career={career}
            key={career.id}
            language={language}
            onSelect={(picked) => {
              setSelectedCareer(picked);
              setMatchDraft(String(picked.match));
            }}
          />
        ))}
      </div>

      {activeCareer ? (
        <div className="career-detail">
          <button
            aria-label={localized(language, "Fermer", "Close", "إغلاق")}
            onClick={() => setSelectedCareer(null)}
            type="button"
          >
            {localized(language, "Fermer", "Close", "إغلاق")}
          </button>
          <p className="overline">
            {careerLabel(activeCareer, language).category}
          </p>
          <h2>{careerLabel(activeCareer, language).title}</h2>
          <p>
            {language === "ar"
              ? careerLabel(activeCareer, language).description
              : activeCareer.longDescription}
          </p>
          <div>
            <span>
              {localized(
                language,
                "Compatibilité actuelle",
                "Current match",
                "التوافق الحالي",
              )}
            </span>
            <strong>{activeCareer.match}%</strong>
          </div>

          {demoMode && demo && canWrite ? (
            <div className="demo-career-controls">
              <div className="demo-row-actions">
                <button
                  className={activeRec?.isFavorite ? "primary-button demo-compact-btn" : "demo-btn-ghost-light"}
                  disabled={demo.busy}
                  onClick={() =>
                    void demo.onUpsertRecommendation({
                      studentId: demo.selectedStudentId,
                      careerId: activeCareer.id,
                      isDiscovered: true,
                      isFavorite: !activeRec?.isFavorite,
                    })
                  }
                  type="button"
                >
                  {activeRec?.isFavorite
                    ? localized(language, "★ Favori", "★ Favorited", "★ مفضلة")
                    : localized(language, "☆ Favori", "☆ Favorite", "☆ مفضلة")}
                </button>
                <button
                  className="demo-btn-ghost-light"
                  disabled={demo.busy}
                  onClick={() => openEdit(activeCareer.id)}
                  type="button"
                >
                  {localized(language, "Éditer", "Edit", "تعديل")}
                </button>
                {activeDemoCareer ? (
                  <button
                    className="demo-btn-danger-outline"
                    disabled={demo.busy}
                    onClick={() => setDeleteTarget(activeDemoCareer)}
                    type="button"
                  >
                    {localized(language, "Suppr.", "Delete", "حذف")}
                  </button>
                ) : null}
              </div>
              <form
                className="demo-match-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  void demo.onUpsertRecommendation({
                    studentId: demo.selectedStudentId,
                    careerId: activeCareer.id,
                    isDiscovered: true,
                    match: Number(matchDraft),
                  });
                }}
              >
                <input
                  max={100}
                  min={0}
                  onChange={(e) => setMatchDraft(e.target.value)}
                  type="number"
                  value={matchDraft}
                />
                <button
                  className="demo-btn-ghost-light"
                  disabled={demo.busy}
                  type="submit"
                >
                  {localized(language, "Mettre à jour %", "Update match %", "تحديث %")}
                </button>
              </form>
            </div>
          ) : null}

          <h3>{localized(language, "Parcours conseillé", "Suggested pathway", "المسار المقترح")}</h3>
          <p>
            {localized(
              language,
              "Baccalauréat, puis études supérieures adaptées à cette spécialité.",
              "Complete secondary school, then continue with higher education in this field.",
              "أكمل الدراسة الثانوية، ثم تابع تعليماً عالياً في هذا التخصص.",
            )}
          </p>
        </div>
      ) : null}

      {demoMode && demo ? (
        <>
          <DemoModal
            language={language}
            onClose={() => setCareerModal(null)}
            open={Boolean(careerModal)}
            title={
              careerModal?.mode === "edit"
                ? localized(language, "Modifier le métier", "Edit career", "تعديل المهنة")
                : localized(language, "Ajouter un métier", "Add career", "إضافة مهنة")
            }
          >
            <form className="demo-form" onSubmit={(e) => void submitCareer(e)}>
              <label>
                <span>{localized(language, "Titre", "Title", "العنوان")}</span>
                <input
                  minLength={2}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ingénieur IA"
                  required
                  value={title}
                />
              </label>
              <label>
                <span>{localized(language, "Domaine", "Category", "المجال")}</span>
                <input
                  minLength={2}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                  value={category}
                />
              </label>
              <div className="demo-form-grid">
                <label>
                  <span>{localized(language, "Années d’études", "Study years", "سنوات الدراسة")}</span>
                  <input
                    max={12}
                    min={0}
                    onChange={(e) => setStudyYears(e.target.value)}
                    required
                    type="number"
                    value={studyYears}
                  />
                </label>
                {careerModal?.mode === "create" ? (
                  <label>
                    <span>{localized(language, "Compatibilité (%)", "Initial match %", "نسبة التوافق")}</span>
                    <input
                      max={100}
                      min={0}
                      onChange={(e) => setInitialMatch(e.target.value)}
                      required
                      type="number"
                      value={initialMatch}
                    />
                  </label>
                ) : null}
              </div>
              <label>
                <span>{localized(language, "Description", "Description", "الوصف")}</span>
                <textarea
                  minLength={5}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  rows={3}
                  value={description}
                />
              </label>
              <div className="demo-modal-actions">
                <button className="demo-btn-ghost" onClick={() => setCareerModal(null)} type="button">
                  {localized(language, "Annuler", "Cancel", "إلغاء")}
                </button>
                <button className="primary-button" disabled={demo.busy} type="submit">
                  {localized(language, "Enregistrer", "Save", "حفظ")}
                </button>
              </div>
            </form>
          </DemoModal>

          <DemoConfirmDialog
            busy={demo.busy}
            confirmLabel={localized(language, "Supprimer", "Delete", "حذف")}
            language={language}
            message={localized(
              language,
              `Supprimer le métier « ${deleteTarget?.title ?? ""} » ?`,
              `Delete career "${deleteTarget?.title ?? ""}"?`,
              `هل تريد حذف مهنة "${deleteTarget?.title ?? ""}"؟`,
            )}
            onClose={() => setDeleteTarget(null)}
            onConfirm={async () => {
              if (!deleteTarget) return;
              const ok = await demo.onDeleteCareer(deleteTarget.id);
              if (ok) {
                setDeleteTarget(null);
                setSelectedCareer(null);
              }
            }}
            open={Boolean(deleteTarget)}
            title={localized(language, "Confirmer la suppression", "Confirm deletion", "تأكيد الحذف")}
          />
        </>
      ) : null}
    </>
  );
}
