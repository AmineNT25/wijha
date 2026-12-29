"use client";

import React, { useState } from "react";
import { careerLabel, localized, spaceCopy } from "@/data/spacesCopy";
import type { Career, DashboardData, Language } from "@/types/career";
import { CareerCard } from "./CareerCard";

interface CareersPageProps {
  data: DashboardData;
  language: Language;
}

const categoryFilters = [
  { id: "all", fr: "Toutes", en: "All", ar: "الكل", terms: [] },
  { id: "technology", fr: "Informatique", en: "Technology", ar: "التقنية", terms: ["tech", "logic", "software", "data", "informatique", "données", "numérique"] },
  { id: "health", fr: "Santé", en: "Health", ar: "الصحة", terms: ["health", "santé", "psych", "médec", "biology", "biolog", "vivant"] },
  { id: "industry", fr: "Industrie", en: "Industry", ar: "الصناعة", terms: ["industry", "industrie", "energy", "énergie", "environnement"] },
  { id: "design", fr: "Design", en: "Design", ar: "التصميم", terms: ["design", "création", "interaction", "architect"] },
];

export function CareersPage({ data, language }: CareersPageProps) {
  const t = spaceCopy[language];
  const [query, setQuery] = useState("");
  const [selectedCareer, setSelectedCareer] = useState<Career | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("all");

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

  const activeCareer = selectedCareer
    ? data.careers.find((c) => c.id === selectedCareer.id) ?? null
    : null;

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
        <div className="careers-search">
          <input
            aria-label={t.search}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.search}
            type="search"
            value={query}
          />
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
            onSelect={(picked) => setSelectedCareer(picked)}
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
    </>
  );
}
