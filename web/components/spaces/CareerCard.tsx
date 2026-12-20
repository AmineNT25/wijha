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
      <div className="career-body">
        <div className="career-card-heading">
          <span>{translatedCareer.category}</span>
          <span>
            {career.match}% {localized(language, "compatible", "match", "توافق")}
          </span>
        </div>
        <h3>{translatedCareer.title}</h3>
        <p>{translatedCareer.description}</p>
        <div className="career-match-track">
          <span style={{ width: `${career.match}%` }} />
        </div>
        <small className="career-study">
          {career.studyYears}{" "}
          {localized(language, "ans d’études indicatifs", "indicative study years", "سنوات دراسة تقريبية")}
        </small>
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
