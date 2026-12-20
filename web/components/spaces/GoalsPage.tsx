"use client";

import React from "react";
import { localized } from "@/data/spacesCopy";
import type { Language } from "@/types/career";

interface GoalsPageProps {
  language: Language;
}

const goals = [
  { fr: "Terminer le questionnaire de compétences", en: "Complete the skills questionnaire", ar: "أكمل استبيان المهارات", progress: 100 },
  { fr: "Explorer 15 métiers", en: "Explore 15 careers", ar: "استكشف 15 مهنة", progress: 80 },
  { fr: "Importer les 3 bulletins", en: "Upload 3 school reports", ar: "ارفع 3 كشوف للنقط", progress: 100 },
  { fr: "Atteindre 16 de moyenne", en: "Reach an average of 16", ar: "حقق معدل 16", progress: 78 },
  { fr: "Rencontrer un conseiller d’orientation", en: "Meet a guidance counselor", ar: "قابل مستشاراً للتوجيه", progress: 40 },
  { fr: "Choisir 3 filières favorites", en: "Choose 3 favorite study paths", ar: "اختر 3 مسارات دراسية مفضلة", progress: 33 },
];

const monthlyGoals = [
  { fr: "Sept.", en: "Sep", ar: "شتنبر", count: 1 },
  { fr: "Oct.", en: "Oct", ar: "أكتوبر", count: 2 },
  { fr: "Nov.", en: "Nov", ar: "نونبر", count: 1 },
  { fr: "Déc.", en: "Dec", ar: "دجنبر", count: 1 },
];

export function GoalsPage({ language }: GoalsPageProps) {
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>{localized(language, "Objectifs", "Goals", "الأهداف")}</h1>
          <p>
            {localized(
              language,
              "5 objectifs sur 8 atteints. Continue sur cette lancée.",
              "5 of 8 goals completed. Keep up the momentum.",
              "أكملت 5 أهداف من أصل 8. واصل التقدم.",
            )}
          </p>
        </div>
        <button className="primary-button" type="button" disabled>
          {localized(language, "Ajouter un objectif", "Add a goal", "أضف هدفاً")}
        </button>
      </div>

      <div className="goals-layout">
        <section className="panel goals-panel">
          <header className="design-panel-heading">
            <h2>{localized(language, "Progression par objectif", "Progress by goal", "التقدم حسب الهدف")}</h2>
            <p>{localized(language, "Les barres orange demandent ton attention", "Orange bars need your attention", "الأشرطة البرتقالية تحتاج إلى اهتمامك")}</p>
          </header>
          <div className="goal-list">
            {goals.map((goal) => (
              <div className="goal-row" key={goal.en}>
                <div className="goal-label">
                  <span>{goal[language]}</span>
                  <b>{goal.progress}%</b>
                </div>
                <div className="goal-track">
                  <span
                    className={goal.progress < 70 ? "needs-attention" : ""}
                    style={{ width: `${goal.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="panel goal-history-panel">
          <header className="design-panel-heading">
            <h2>{localized(language, "Objectifs atteints par mois", "Goals completed by month", "الأهداف المكتملة حسب الشهر")}</h2>
            <p>{localized(language, "Nombre d’objectifs terminés", "Number of completed goals", "عدد الأهداف المكتملة")}</p>
          </header>
          <div className="goal-history-chart">
            {monthlyGoals.map((month) => (
              <div className="goal-month" key={month.en}>
                <b>{month.count}</b>
                <span style={{ height: `${month.count * 27}px` }} />
                <small>{month[language]}</small>
              </div>
            ))}
          </div>
        </section>
      </div>
      <p className="demo-caption">
        {localized(language, "Données de démonstration.", "Demo data.", "بيانات تجريبية.")}
      </p>
    </>
  );
}
