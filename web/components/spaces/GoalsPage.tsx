"use client";

import React from "react";
import { localized } from "@/data/spacesCopy";
import type { Language } from "@/types/career";

interface GoalsPageProps {
  language: Language;
}

// Goals are not yet backed by a real per-user data source. Until the backend
// exposes goals, this page shows a signed-in placeholder. See the Phase 1
// hand-off notes for what a real version needs (goals API + schema).
export function GoalsPage({ language }: GoalsPageProps) {
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>{localized(language, "Objectifs", "Goals", "الأهداف")}</h1>
          <p>
            {localized(
              language,
              "Tes objectifs personnels apparaîtront ici.",
              "Your personal goals will appear here.",
              "ستظهر أهدافك الشخصية هنا.",
            )}
          </p>
        </div>
        <button className="primary-button" disabled type="button">
          {localized(language, "Ajouter un objectif", "Add a goal", "أضف هدفاً")}
        </button>
      </div>
      <section className="panel goals-panel">
        <p className="empty-state">
          {localized(
            language,
            "Aucun objectif enregistré pour le moment.",
            "No goals saved yet.",
            "لا توجد أهداف محفوظة بعد.",
          )}
        </p>
      </section>
    </>
  );
}
