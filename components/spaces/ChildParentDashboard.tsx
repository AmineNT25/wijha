"use client";

import React from "react";
import {
  arabicInterests,
  localized,
  spaceCopy,
  subjectLabel,
} from "@/data/spacesCopy";
import type { DashboardData, Language, SpacePage } from "@/types/career";
import { CareerCard } from "./CareerCard";

function StatCard({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note: string;
}) {
  return (
    <article className="stat-card">
      <p>{label}</p>
      <strong>{value}</strong>
      <span>{note}</span>
    </article>
  );
}

interface ChildParentDashboardProps {
  data: DashboardData;
  language: Language;
  onNavigate: (page: SpacePage) => void;
}

export function ChildParentDashboard({
  data,
  language,
  onNavigate,
}: ChildParentDashboardProps) {
  const t = spaceCopy[language];

  return (
    <>
      <section className="hero">
        <div>
          <p className="overline">
            {localized(
              language,
              "Mon espace personnel",
              "My personal space",
              "مساحتي الشخصية",
            )}
          </p>
          <h1>
            {t.greeting}, {data.user.firstName}.
          </h1>
          <p className="hero-copy">{t.subtitle}</p>
          <div className="hero-actions">
            <button
              className="primary-button"
              onClick={() => onNavigate("careers")}
              type="button"
            >
              {t.explore}
            </button>
            <button
              className="secondary-button"
              onClick={() => onNavigate("assistant")}
              type="button"
            >
              {t.ask}
            </button>
          </div>
        </div>
        <div className="profile-progress">
          <div className="progress-value">
            <strong>{data.profileCompletion}%</strong>
            <span>{t.progress}</span>
          </div>
          <div className="progress-bar">
            <span style={{ width: `${data.profileCompletion}%` }} />
          </div>
          <p>
            {localized(
              language,
              "Encore 2 étapes pour enrichir tes recommandations.",
              "Two more steps to improve your recommendations.",
              "خطوتان إضافيتان لتحسين اقتراحاتك.",
            )}
          </p>
        </div>
      </section>

      <section className="stats-grid" aria-label="Aperçu du profil">
        <StatCard
          label={t.progress}
          value={`${data.profileCompletion}%`}
          note={localized(
            language,
            "+8% ce mois-ci",
            "+8% this month",
            "+8% هذا الشهر",
          )}
        />
        <StatCard
          label={t.subjects}
          value={`${data.subjects.length}`}
          note={localized(language, "2 points forts", "2 strengths", "نقطتا قوة")}
        />
        <StatCard
          label={t.discoveries}
          value={`${data.discoveredCareers}`}
          note={localized(language, "3 favoris", "3 favourites", "3 مفضلة")}
        />
      </section>

      <div className="dashboard-grid">
        <section className="panel interests-panel">
          <div className="section-heading">
            <div>
              <p className="overline">
                {localized(
                  language,
                  "Profil évolutif",
                  "Evolving profile",
                  "ملف متطور",
                )}
              </p>
              <h2>{t.interests}</h2>
              <span>{t.interestsHint}</span>
            </div>
          </div>
          <div className="interest-list">
            {data.interests.map((interest, index) => (
              <div className="interest-row" key={interest.name}>
                <span className="interest-rank">0{index + 1}</span>
                <div>
                  <strong>
                    {language === "ar"
                      ? arabicInterests[interest.name] ?? interest.name
                      : interest.name}
                  </strong>
                  <div className="mini-track">
                    <span style={{ width: `${interest.score}%` }} />
                  </div>
                </div>
                <small>{interest.score}%</small>
              </div>
            ))}
          </div>
          <button
            className="text-button"
            onClick={() => onNavigate("school")}
            type="button"
          >
            {localized(
              language,
              "Mettre à jour mes intérêts",
              "Update my interests",
              "تحديث اهتماماتي",
            )}
          </button>
        </section>

        <section className="panel school-panel">
          <div className="section-heading">
            <div>
              <p className="overline">
                {localized(language, "Cette année", "This year", "هذه السنة")}
              </p>
              <h2>
                {localized(
                  language,
                  "Progression scolaire",
                  "School progress",
                  "التقدم الدراسي",
                )}
              </h2>
              <span>
                {localized(
                  language,
                  "Résultats du dernier trimestre",
                  "Latest term results",
                  "نتائج الدورة الأخيرة",
                )}
              </span>
            </div>
            <strong className="average">{data.average}/20</strong>
          </div>
          <div className="subject-list">
            {data.subjects.slice(0, 4).map((subject) => (
              <div className="subject-row" key={subject.name}>
                <span>{subjectLabel(subject.name, language)}</span>
                <div className="subject-track">
                  <span style={{ width: `${subject.score * 5}%` }} />
                </div>
                <strong>{subject.score}</strong>
                <small className={subject.trend >= 0 ? "positive" : "negative"}>
                  {subject.trend >= 0 ? "+" : ""}
                  {subject.trend}
                </small>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="recommendations">
        <div className="section-heading horizontal">
          <div>
            <p className="overline">
              {localized(
                language,
                "Selon ton profil actuel",
                "Based on your current profile",
                "حسب ملفك الحالي",
              )}
            </p>
            <h2>{t.recommendations}</h2>
            <span>{t.recommendationsHint}</span>
          </div>
          <button
            className="text-button"
            onClick={() => onNavigate("careers")}
            type="button"
          >
            {t.viewAll}
          </button>
        </div>
        <div className="career-grid">
          {data.careers.slice(0, 3).map((career) => (
            <CareerCard
              career={career}
              key={career.id}
              language={language}
              onSelect={() => onNavigate("careers")}
            />
          ))}
        </div>
      </section>
    </>
  );
}
