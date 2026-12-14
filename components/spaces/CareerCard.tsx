"use client";

import React from "react";
import { careerLabel, localized } from "@/data/spacesCopy";
import type { Career, Language } from "@/types/career";

interface CareerCardProps {
  career: Career;
  language: Language;
  onSelect: (career: Career) => void;
}

export function CareerCard({ career, language, onSelect }: CareerCardProps) {
  const translatedCareer = careerLabel(career, language);

  return (
    <article className="career-card">
      <div className="career-image" style={{ background: career.color }}>
        <span>{career.initials}</span>
        <small>{translatedCareer.category}</small>
      </div>
      <div className="career-body">
        <div className="match-row">
          <span>
            {career.match}% {localized(language, "compatible", "match", "توافق")}
          </span>
          <small>
            {career.studyYears}{" "}
            {localized(language, "ans d’études", "years of study", "سنوات دراسة")}
          </small>
        </div>
        <h3>{translatedCareer.title}</h3>
        <p>{translatedCareer.description}</p>
        <button onClick={() => onSelect(career)} type="button">
          {localized(
            language,
            "Découvrir ce métier",
            "Explore this career",
            "اكتشف هذه المهنة",
          )}
        </button>
      </div>
    </article>
  );
}
