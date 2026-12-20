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
  const topCareer = data.careers[0];

  return (
    <>
      <section className="dashboard-heading">
        <div>
          <p className="overline">
            {localized(
              language,
              "Ton espace",
              "Your space",
              "مساحتك",
            )}
          </p>
          <h1>{t.greeting}, {data.user.firstName}</h1>
          <p className="hero-copy">{t.subtitle}</p>
        </div>
        <div className="dashboard-actions">
          <button
            className="secondary-button"
            onClick={() => onNavigate("school")}
            type="button"
          >
            {t.addReport}
          </button>
          <button
            className="primary-button"
            onClick={() => onNavigate("careers")}
            type="button"
          >
            {t.explore}
          </button>
        </div>
      </section>

      <section
        className="stats-grid"
        aria-label={localized(language, "Indicateurs clés", "Key indicators", "المؤشرات الرئيسية")}
      >
        <StatCard
          label={localized(language, "Moyenne générale", "Overall average", "المعدل العام")}
          value={`${data.average}/20`}
          note={localized(language, "Résultats enregistrés", "Recorded results", "النتائج المسجلة")}
        />
        <StatCard
          label={t.discoveries}
          value={`${data.discoveredCareers}`}
          note={localized(language, "Métiers explorés", "Careers explored", "المهن المستكشفة")}
        />
        <StatCard
          label={localized(language, "Meilleure compatibilité", "Best match", "أفضل توافق")}
          value={topCareer ? `${topCareer.match}%` : "—"}
          note={topCareer?.title ?? localized(language, "À découvrir", "To explore", "للاستكشاف")}
        />
        <StatCard
          label={t.progress}
          value={`${data.profileCompletion}%`}
          note={localized(language, "Profil complété", "Profile complete", "اكتمال الملف")}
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
            {data.interests.length ? data.interests.map((interest, index) => (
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
            )) : (
              <p className="empty-state">
                {localized(language, "Tes intérêts apparaîtront ici.", "Your interests will appear here.", "ستظهر اهتماماتك هنا.")}
              </p>
            )}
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
            {data.subjects.length ? data.subjects.slice(0, 6).map((subject) => (
              <div className="subject-row" key={subject.name}>
                <span>{subjectLabel(subject.name, language)}</span>
                <div className="subject-track">
                  <span style={{ width: `${subject.score * 5}%` }} />
                </div>
                <strong>{subject.score}</strong>
              </div>
            )) : (
              <p className="empty-state">
                {localized(language, "Ajoute un bulletin pour voir tes résultats.", "Upload a report to see your results.", "أضف بيان النقط لعرض نتائجك.")}
              </p>
            )}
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
          {data.careers.length ? data.careers.slice(0, 3).map((career) => (
            <CareerCard
              career={career}
              key={career.id}
              language={language}
              onSelect={() => onNavigate("careers")}
            />
          )) : (
            <p className="empty-state">
              {localized(language, "Explore des métiers pour découvrir tes pistes.", "Explore careers to find your options.", "استكشف المهن للتعرف على مساراتك.")}
            </p>
          )}
        </div>
      </section>
    </>
  );
}
