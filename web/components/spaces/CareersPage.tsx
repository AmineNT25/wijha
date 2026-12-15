"use client";

import React, { useState } from "react";
import { careerLabel, localized, spaceCopy } from "@/data/spacesCopy";
import type { Career, DashboardData, Language } from "@/types/career";
import { CareerCard } from "./CareerCard";

interface CareersPageProps {
  data: DashboardData;
  language: Language;
}

export function CareersPage({ data, language }: CareersPageProps) {
  const t = spaceCopy[language];
  const [query, setQuery] = useState("");
  const [selectedCareer, setSelectedCareer] = useState<Career | null>(null);

  const careers = data.careers.filter((career) =>
    `${careerLabel(career, language).title} ${careerLabel(career, language).category}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );

  return (
    <>
      <div className="page-heading careers-heading">
        <div>
          <p className="overline">
            {localized(
              language,
              "Bibliothèque des métiers",
              "Career library",
              "دليل المهن",
            )}
          </p>
          <h1>{t.careerTitle}</h1>
          <p>{t.careerHint}</p>
        </div>
        <input
          aria-label={t.search}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t.search}
          type="search"
          value={query}
        />
      </div>

      <div className="career-grid full">
        {careers.map((career) => (
          <CareerCard
            career={career}
            key={career.id}
            language={language}
            onSelect={setSelectedCareer}
          />
        ))}
      </div>

      {selectedCareer && (
        <div className="career-detail">
          <button
            aria-label={localized(language, "Fermer", "Close", "إغلاق")}
            onClick={() => setSelectedCareer(null)}
            type="button"
          >
            {localized(language, "Fermer", "Close", "إغلاق")}
          </button>
          <p className="overline">
            {careerLabel(selectedCareer, language).category}
          </p>
          <h2>{careerLabel(selectedCareer, language).title}</h2>
          <p>
            {language === "ar"
              ? careerLabel(selectedCareer, language).description
              : selectedCareer.longDescription}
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
            <strong>{selectedCareer.match}%</strong>
          </div>
          <small>
            {localized(
              language,
              "Cette suggestion est une piste de découverte basée sur ton profil actuel. Elle évoluera avec toi.",
              "This suggestion is based on your current profile and will evolve with you.",
              "هذا الاقتراح مبني على ملفك الحالي وسيتطور معك.",
            )}
          </small>
        </div>
      )}
    </>
  );
}
