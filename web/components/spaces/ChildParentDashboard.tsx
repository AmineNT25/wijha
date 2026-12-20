"use client";

import React from "react";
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
}

const skillScores = [
  { fr: "Analyse", en: "Analysis", ar: "التحليل", score: 78 },
  { fr: "Créativité", en: "Creativity", ar: "الإبداع", score: 64 },
  { fr: "Communication", en: "Communication", ar: "التواصل", score: 70 },
  { fr: "Logique", en: "Logic", ar: "المنطق", score: 85 },
  { fr: "Équipe", en: "Teamwork", ar: "العمل الجماعي", score: 72 },
];

const studyMinutes = [
  { day: { fr: "Lun.", en: "Mon", ar: "الإثنين" }, minutes: 25 },
  { day: { fr: "Mar.", en: "Tue", ar: "الثلاثاء" }, minutes: 40 },
  { day: { fr: "Mer.", en: "Wed", ar: "الأربعاء" }, minutes: 15 },
  { day: { fr: "Jeu.", en: "Thu", ar: "الخميس" }, minutes: 50 },
  { day: { fr: "Ven.", en: "Fri", ar: "الجمعة" }, minutes: 35 },
  { day: { fr: "Sam.", en: "Sat", ar: "السبت" }, minutes: 60 },
  { day: { fr: "Dim.", en: "Sun", ar: "الأحد" }, minutes: 20 },
];

const averageHistory = [12.4, 13.2, 13.1, 14.2, 14.8, 15.6];
const classHistory = [12, 12.7, 12.9, 13.2, 13.4, 13.4];
const chartLabels = [
  { fr: "Sept.", en: "Sep", ar: "شتنبر" },
  { fr: "Nov.", en: "Nov", ar: "نونبر" },
  { fr: "Janv.", en: "Jan", ar: "يناير" },
  { fr: "Mars", en: "Mar", ar: "مارس" },
  { fr: "Avr.", en: "Apr", ar: "أبريل" },
  { fr: "Juin", en: "Jun", ar: "يونيو" },
];
const chartX = (index: number) => 52 + index * 101;
const chartY = (value: number) => 157 - (value - 10) * 13.2;
const pointString = (values: number[]) =>
  values.map((value, index) => `${chartX(index)},${chartY(value)}`).join(" ");

function AverageChart({ language }: { language: Language }) {
  const learnerPoints = pointString(averageHistory);
  const classPoints = pointString(classHistory);
  const learnerArea = `${chartX(0)},157 ${learnerPoints} ${chartX(5)},157`;

  return (
    <svg
      aria-label={localized(
        language,
        "Courbe de la moyenne de l’élève et de la moyenne de classe",
        "Student and class average trend chart",
        "مخطط تطور معدل التلميذ ومعدل القسم",
      )}
      className="average-chart"
      role="img"
      preserveAspectRatio="none"
      viewBox="0 0 606 190"
    >
      <defs>
        <linearGradient id="average-area" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#0e1e4a" stopOpacity=".14" />
          <stop offset="100%" stopColor="#0e1e4a" stopOpacity=".015" />
        </linearGradient>
      </defs>
      {[25, 91, 157].map((y, index) => (
        <g key={y}>
          <line className="chart-gridline" x1="48" x2="560" y1={y} y2={y} />
          <text className="chart-axis-label" x="16" y={y + 3}>
            {[20, 15, 10][index]}
          </text>
        </g>
      ))}
      <polygon fill="url(#average-area)" points={learnerArea} />
      <polyline
        className="chart-line-class"
        points={classPoints}
        fill="none"
      />
      <polyline
        className="chart-line-student"
        points={learnerPoints}
        fill="none"
      />
      {averageHistory.map((value, index) => (
        <circle
          className="chart-point"
          cx={chartX(index)}
          cy={chartY(value)}
          key={chartLabels[index].en}
          r="4.5"
        />
      ))}
      {chartLabels.map((label, index) => (
        <text
          className="chart-month-label"
          key={label.en}
          textAnchor="middle"
          x={chartX(index)}
          y="179"
        >
          {label[language]}
        </text>
      ))}
    </svg>
  );
}

export function ChildParentDashboard({
  data,
  language,
  onNavigate,
}: ChildParentDashboardProps) {
  const topCareer = data.careers[0];
  const interests = data.interests.length
    ? data.interests.slice(0, 4)
    : [
        { name: "Sciences & environnement", score: 40 },
        { name: "Technologie", score: 30 },
        { name: "Arts", score: 15 },
        { name: "Social", score: 15 },
      ];
  const totalInterestScore =
    interests.reduce((total, interest) => total + interest.score, 0) || 1;
  const colors = ["#102251", "#c8e028", "#f47920", "#8d94b2"];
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
        <button
          className="primary-button"
          onClick={() => onNavigate("bulletins")}
          type="button"
        >
          {localized(language, "Importer un bulletin", "Upload a report", "رفع كشف النقط")}
        </button>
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
          <strong>{data.average.toLocaleString(language, { maximumFractionDigits: 1 })} / 20</strong>
          <p>+0,8 {localized(language, "depuis le dernier trimestre", "since last term", "منذ الدورة الماضية")}</p>
          <div className="stat-track"><span style={{ width: `${Math.min(data.average * 5, 100)}%` }} /></div>
        </article>
        <article className="stat-card">
          <h2>{localized(language, "Carrières explorées", "Careers explored", "المهن المستكشفة")}</h2>
          <strong>{data.discoveredCareers} {localized(language, "métiers", "careers", "مهنة")}</strong>
          <p>4 {localized(language, "ajoutées aux favoris", "added to favorites", "مضافة إلى المفضلة")}</p>
          <div className="stat-track"><span style={{ width: "72%" }} /></div>
        </article>
        <article className="stat-card">
          <h2>{localized(language, "Meilleure compatibilité", "Best match", "أفضل توافق")}</h2>
          <strong>{topCareer?.match ?? 0} %</strong>
          <p>{topCareer ? careerLabel(topCareer, language).title : "—"}</p>
          <div className="stat-track"><span style={{ width: `${topCareer?.match ?? 0}%` }} /></div>
        </article>
        <article className="stat-card">
          <h2>{localized(language, "Objectifs atteints", "Goals completed", "الأهداف المكتملة")}</h2>
          <strong>5 / 8</strong>
          <p>3 {localized(language, "restent à terminer", "still to complete", "متبقية")}</p>
          <div className="stat-track goal-track"><span style={{ width: "62.5%" }} /></div>
        </article>
      </section>

      <div className="insights-grid">
        <section className="panel trend-panel">
          <header className="design-panel-heading">
            <h2>{localized(language, "Évolution de la moyenne", "Average progress", "تطور المعدل")}</h2>
            <p>{localized(language, "Ta moyenne comparée à celle de la classe, sur l’année", "Your average compared with the class over the year", "معدلك مقارنة بمعدل القسم خلال السنة")}</p>
          </header>
          <AverageChart language={language} />
          <div className="chart-legend">
            <span><i className="legend-student" />{localized(language, "Ta moyenne", "Your average", "معدلك")}</span>
            <span><i className="legend-class" />{localized(language, "Moyenne de la classe", "Class average", "معدل القسم")}</span>
          </div>
        </section>

        <section className="panel interest-chart-panel">
          <header className="design-panel-heading">
            <h2>{localized(language, "Centres d’intérêt", "Interests", "الاهتمامات")}</h2>
            <p>{localized(language, "Répartition issue de ton questionnaire", "Based on your questionnaire", "حسب إجاباتك على الاستبيان")}</p>
          </header>
          <div className="interest-chart-content">
            <div className="interest-donut" role="img" aria-label={localized(language, "Répartition des centres d’intérêt", "Interest distribution", "توزيع الاهتمامات")} style={{ background: `conic-gradient(${interestGradient})` }}>
              <span><strong>{interests.length}</strong>{localized(language, "domaines", "areas", "مجالات")}</span>
            </div>
            <ul className="interest-legend">
              {interests.map((interest, index) => (
                <li key={interest.name}>
                  <i style={{ backgroundColor: colors[index % colors.length] }} />
                  <span>{language === "ar" ? arabicInterests[interest.name] ?? interest.name : interest.name}</span>
                  <b>{Math.round((interest.score / totalInterestScore) * 100)}%</b>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="panel subject-panel">
          <header className="design-panel-heading">
            <h2>{localized(language, "Notes par matière", "Grades by subject", "النقط حسب المادة")}</h2>
            <p>{localized(language, "Dernier trimestre, sur 20", "Latest term, out of 20", "الدورة الأخيرة، من 20")}</p>
          </header>
          <div className="design-subject-list">
            {data.subjects.slice(0, 6).map((subject) => (
              <div className="design-subject-row" key={subject.name}>
                <span>{subjectLabel(subject.name, language)}</span>
                <div className="subject-track"><span style={{ width: `${subject.score * 5}%` }} /></div>
                <b>{subject.score}</b>
              </div>
            ))}
          </div>
        </section>

        <section className="panel skills-panel">
          <header className="design-panel-heading">
            <h2>{localized(language, "Compétences", "Skills", "المهارات")}</h2>
            <p>{localized(language, "Score sur 100, selon tes réponses", "Score out of 100, based on your answers", "النتيجة من 100 حسب إجاباتك")}</p>
          </header>
          <div className="skill-bars">
            {skillScores.map((skill) => (
              <div className="skill-bar" key={skill.en}>
                <b>{skill.score}</b>
                <span style={{ height: `${skill.score}%` }} />
                <small>{skill[language]}</small>
              </div>
            ))}
          </div>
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
                <i><span style={{ width: `${career.match}%` }} /></i>
              </button>
            ))}
          </div>
          <button className="text-button" onClick={() => onNavigate("careers")} type="button">
            {localized(language, "Voir toutes les carrières", "Explore all careers", "عرض جميع المهن")}
          </button>
        </section>

        <section className="panel study-panel">
          <header className="design-panel-heading">
            <h2>{localized(language, "Temps d’étude cette semaine", "Study time this week", "وقت الدراسة هذا الأسبوع")}</h2>
            <p>{localized(language, "Total : 4 h 05, en minutes par jour", "Total: 4 h 05, in minutes per day", "المجموع: 4 س و5 د، بالدقائق يومياً")}</p>
          </header>
          <div className="study-chart">
            {studyMinutes.map((entry) => (
              <div className="study-bar" key={entry.day.en}>
                <b>{entry.minutes}</b>
                <span className={entry.day.en === "Sat" ? "highlight" : ""} style={{ height: `${(entry.minutes / 60) * 100}%` }} />
                <small>{entry.day[language]}</small>
              </div>
            ))}
          </div>
        </section>

        <section className="panel assistant-tip-panel">
          <header className="design-panel-heading">
            <h2>{localized(language, "Conseil de l’assistant", "A note from your guide", "نصيحة من المساعد")}</h2>
            <p>{localized(language, "Basé sur tes notes et tes intérêts", "Based on your grades and interests", "بناءً على نتائجك واهتماماتك")}</p>
          </header>
          <p className="assistant-tip">
            {localized(
              language,
              "Tes résultats en mathématiques et en logique sont un point fort. Explore des parcours liés à l’informatique ou aux données.",
              "Your results in mathematics and logic are a strength. Explore pathways in computing or data.",
              "نتائجك في الرياضيات والمنطق من نقاط قوتك. استكشف مسارات مرتبطة بالمعلوميات والبيانات.",
            )}
          </p>
          <button className="secondary-button" onClick={() => onNavigate("assistant")} type="button">
            {localized(language, "Poser une question", "Ask a question", "اطرح سؤالاً")}
          </button>
        </section>
      </div>

      <p className="demo-caption">
        {localized(language, "Données de démonstration. Les graphiques et objectifs sont des exemples.", "Demo data. Charts and goals are examples.", "بيانات تجريبية. الرسوم والأهداف أمثلة توضيحية.")}
      </p>
    </>
  );
}
