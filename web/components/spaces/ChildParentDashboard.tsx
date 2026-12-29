"use client";

import React, { useMemo, useState } from "react";
import {
  arabicInterests,
  careerLabel,
  localized,
  subjectLabel,
} from "@/data/spacesCopy";
import type { DashboardData, Language } from "@/types/career";

interface ChildParentDashboardProps {
  data: DashboardData;
  language: Language;
  onNavigate: (page: "bulletins" | "careers" | "goals" | "assistant") => void;
  onRefresh?: () => void | Promise<void>;
}

export function ChildParentDashboard({
  data,
  language,
  onNavigate,
  onRefresh,
}: ChildParentDashboardProps) {
  const [refreshing, setRefreshing] = useState(false);
  const handleRefresh = async () => {
    if (!onRefresh || refreshing) return;
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  };

  const topCareer = data.careers[0];
  const topInterest = data.interests[0];
  const interests = data.interests.slice(0, 6);
  const totalInterestScore =
    interests.reduce((total, interest) => total + interest.score, 0) || 1;
  const colors = ["#102251", "#c8e028", "#f47920", "#8d94b2", "#28447D", "#6E7D18"];
  const interestGradient = interests
    .map((interest, index) => {
      const start =
        (interests
          .slice(0, index)
          .reduce((total, item) => total + item.score, 0) /
          totalInterestScore) *
        100;
      const end = start + (interest.score / totalInterestScore) * 100;
      return `${colors[index % colors.length]} ${start}% ${end}%`;
    })
    .join(", ");

  const exploredPct = data.careers.length
    ? Math.min(100, Math.round((data.discoveredCareers / data.careers.length) * 100))
    : 0;

  const avgDelta = useMemo(() => {
    if (!data.subjects.length) return 0;
    const avgTrend =
      data.subjects.reduce((sum, s) => sum + s.trend, 0) / data.subjects.length;
    return Math.round(avgTrend * 10) / 10;
  }, [data.subjects]);

  return (
    <>
      <section className="dashboard-heading">
        <div>
          <h1>
            {localized(language, "Bonjour", "Hello", "مرحباً")},{" "}
            {data.user.firstName}
          </h1>
          <p className="hero-copy">
            {localized(
              language,
              "Voici l’évolution de ton parcours et les pistes qui te correspondent.",
              "Here is your progress and a few paths that may fit you.",
              "إليك تطور مسارك وبعض المسارات التي قد تناسبك.",
            )}
          </p>
        </div>
        <div className="dashboard-heading-actions">
          {onRefresh ? (
            <button
              className="secondary-button"
              disabled={refreshing}
              onClick={() => void handleRefresh()}
              title={localized(
                language,
                "Actualiser après l’import d’un nouveau bulletin",
                "Refresh after uploading a new report",
                "التحديث بعد رفع كشف جديد",
              )}
              type="button"
            >
              {refreshing
                ? localized(language, "Actualisation…", "Refreshing…", "جارٍ التحديث…")
                : localized(language, "Actualiser", "Refresh", "تحديث")}
            </button>
          ) : null}
          <button
            className="primary-button"
            onClick={() => onNavigate("bulletins")}
            type="button"
          >
            {localized(language, "Importer un bulletin", "Upload a report", "رفع كشف النقط")}
          </button>
        </div>
      </section>

      <section
        className="stats-grid"
        aria-label={localized(
          language,
          "Indicateurs clés",
          "Key indicators",
          "المؤشرات الرئيسية",
        )}
      >
        <article className="stat-card">
          <h2>{localized(language, "Moyenne générale", "Overall average", "المعدل العام")}</h2>
          <strong>
            {data.average.toLocaleString(language, { maximumFractionDigits: 1 })} / 20
          </strong>
          <p>
            {data.subjects.length
              ? `${avgDelta >= 0 ? "+" : ""}${avgDelta.toLocaleString(language, { maximumFractionDigits: 1 })} ${localized(language, "tendance moyenne", "average trend", "متوسط التطور")}`
              : localized(language, "Aucune note enregistrée", "No grades recorded yet", "لا توجد نقط بعد")}
          </p>
          <div className="stat-track">
            <span style={{ width: `${Math.min(data.average * 5, 100)}%` }} />
          </div>
        </article>
        <article className="stat-card">
          <h2>{localized(language, "Carrières explorées", "Careers explored", "المهن المستكشفة")}</h2>
          <strong>
            {data.discoveredCareers} {localized(language, "métiers", "careers", "مهنة")}
          </strong>
          <p>
            {data.favoritesCount}{" "}
            {localized(language, "ajoutées aux favoris", "added to favorites", "مضافة إلى المفضلة")}
          </p>
          <div className="stat-track">
            <span style={{ width: `${exploredPct}%` }} />
          </div>
        </article>
        <article className="stat-card">
          <h2>{localized(language, "Meilleure compatibilité", "Best match", "أفضل توافق")}</h2>
          <strong>{topCareer?.match ?? 0} %</strong>
          <p>{topCareer ? careerLabel(topCareer, language).title : "—"}</p>
          <div className="stat-track">
            <span style={{ width: `${topCareer?.match ?? 0}%` }} />
          </div>
        </article>
        <article className="stat-card">
          <h2>{localized(language, "Objectifs atteints", "Goals completed", "الأهداف المكتملة")}</h2>
          <strong>—</strong>
          <p>{localized(language, "Aucun objectif enregistré", "No goals saved yet", "لا توجد أهداف محفوظة بعد")}</p>
          <div className="stat-track goal-track">
            <span style={{ width: "0%" }} />
          </div>
        </article>
      </section>

      <div className="insights-grid">
        <section className="panel trend-panel">
          <header className="design-panel-heading">
            <h2>
              {localized(
                language,
                "Comparaison des résultats",
                "Grades vs cohort average",
                "مقارنة النقط بمعدل المجموعة",
              )}
            </h2>
            <p>
              {localized(
                language,
                "Calculé en direct à partir des matières enregistrées",
                "Calculated live from saved subject results",
                "محسوب مباشرة من النقط المحفوظة",
              )}
            </p>
          </header>
          <p className="empty-state">
            {localized(
              language,
              "L’historique des moyennes apparaîtra quand des bulletins seront enregistrés.",
              "Grade history will appear when school reports are saved.",
              "سيظهر سجل المعدلات بعد حفظ كشوف النقط.",
            )}
          </p>
        </section>

        <section className="panel interest-chart-panel">
          <header className="design-panel-heading">
            <div>
              <h2>{localized(language, "Centres d’intérêt", "Interests", "الاهتمامات")}</h2>
              <p>
                {localized(
                  language,
                  "Répartition de tes centres d’intérêt",
                  "Distribution of your interests",
                  "توزيع اهتماماتك",
                )}
              </p>
            </div>
          </header>
          <div className="interest-chart-content">
            {interests.length ? (
              <>
                <div
                  aria-label={localized(language, "Répartition des centres d’intérêt", "Interest distribution", "توزيع الاهتمامات")}
                  className="interest-donut"
                  role="img"
                  style={{ background: `conic-gradient(${interestGradient})` }}
                >
                  <span>
                    <strong>{interests.length}</strong>
                    {localized(language, "domaines", "areas", "مجالات")}
                  </span>
                </div>
                <ul className="interest-legend">
                  {interests.map((interest, index) => (
                    <li key={interest.name}>
                      <i style={{ backgroundColor: colors[index % colors.length] }} />
                      <span>
                        {language === "ar"
                          ? arabicInterests[interest.name] ?? interest.name
                          : interest.name}
                      </span>
                      <b>{Math.round((interest.score / totalInterestScore) * 100)}%</b>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="empty-state">
                {localized(
                  language,
                  "Aucun centre d’intérêt enregistré.",
                  "No interests saved yet.",
                  "لم تُحفظ أي اهتمامات بعد.",
                )}
              </p>
            )}
          </div>
        </section>

        <section className="panel subject-panel">
          <header className="design-panel-heading">
            <h2>{localized(language, "Notes par matière", "Grades by subject", "النقط حسب المادة")}</h2>
            <p>{localized(language, "Dernières notes, sur 20", "Latest saved grades, out of 20", "أحدث النقط، من 20")}</p>
          </header>
          <div className="design-subject-list">
            {data.subjects.slice(0, 6).map((subject) => (
              <div className="design-subject-row" key={subject.name}>
                <span>{subjectLabel(subject.name, language)}</span>
                <div className="subject-track">
                  <span style={{ width: `${Math.min(100, subject.score * 5)}%` }} />
                </div>
                <b>{subject.score}</b>
              </div>
            ))}
            {data.subjects.length === 0 ? (
              <p className="empty-state">
                {localized(language, "Aucune note.", "No grades yet.", "لا توجد نقط بعد.")}
              </p>
            ) : null}
          </div>
        </section>

        <section className="panel skills-panel">
          <header className="design-panel-heading">
            <h2>{localized(language, "Progression des objectifs", "Goal progress", "تقدم الأهداف")}</h2>
            <p>{localized(language, "Objectifs de l’élève actif (%)", "Active student goals (%)", "أهداف التلميذ النشط (%)")}</p>
          </header>
          <p className="empty-state">
            {localized(
              language,
              "Ajoutez des objectifs pour suivre la progression.",
              "Add goals to visualize progress.",
              "أضف أهدافاً لتتبع التقدم.",
            )}
          </p>
        </section>

        <section className="panel recommended-panel">
          <header className="design-panel-heading">
            <h2>{localized(language, "Carrières recommandées", "Recommended careers", "المهن المقترحة")}</h2>
            <p>{localized(language, "Compatibilité avec ton profil", "Match with your profile", "التوافق مع ملفك")}</p>
          </header>
          <div className="recommended-list">
            {data.careers.slice(0, 4).map((career) => (
              <button key={career.id} onClick={() => onNavigate("careers")} type="button">
                <span>{careerLabel(career, language).title}</span>
                <b>{career.match}%</b>
                <i>
                  <span style={{ width: `${career.match}%` }} />
                </i>
              </button>
            ))}
          </div>
          <button className="text-button" onClick={() => onNavigate("careers")} type="button">
            {localized(language, "Voir toutes les carrières", "Explore all careers", "عرض جميع المهن")}
          </button>
        </section>

        <section className="panel assistant-tip-panel">
          <header className="design-panel-heading">
            <h2>{localized(language, "Conseil de l’assistant", "A note from your guide", "نصيحة من المساعد")}</h2>
            <p>{localized(language, "Calculé à partir des données actuelles", "Computed from live profile data", "محسوبة من البيانات الحالية")}</p>
          </header>
          <p className="assistant-tip">
            {topCareer
              ? localized(
                  language,
                  `Moyenne actuelle : ${data.average}/20. Votre intérêt principal (${topInterest?.name ?? "—"}) correspond bien à la piste « ${careerLabel(topCareer, language).title} » (${topCareer.match}%).`,
                  `Current average: ${data.average}/20. Your top interest (${topInterest?.name ?? "—"}) aligns well with "${careerLabel(topCareer, language).title}" (${topCareer.match}% match).`,
                  `المعدل الحالي: ${data.average}/20. اهتمامك الأبرز (${topInterest?.name ?? "—"}) يناسب مسار "${careerLabel(topCareer, language).title}" (${topCareer.match}%).`,
                )
              : localized(
                  language,
                  "Discute avec l’assistant pour explorer tes pistes.",
                  "Chat with the assistant to explore possible pathways.",
                  "تحدث مع المساعد لاستكشاف المسارات الممكنة.",
                )}
          </p>
          <button className="secondary-button" onClick={() => onNavigate("assistant")} type="button">
            {localized(language, "Poser une question", "Ask a question", "اطرح سؤالاً")}
          </button>
        </section>
      </div>
    </>
  );
}
