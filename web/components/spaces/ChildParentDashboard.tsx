"use client";

import React, { useMemo, useState } from "react";
import {
  arabicInterests,
  careerLabel,
  localized,
  subjectLabel,
} from "@/data/spacesCopy";
import type { DashboardData, Language } from "@/types/career";
import type { DemoInterest, DemoSession, DemoSnapshot } from "@/types/demo";
import { DemoCohortPanel } from "@/components/demo/DemoCohortPanel";
import { DemoConfirmDialog, DemoModal } from "@/components/demo/DemoModal";

interface DemoDashboardActions {
  snapshot: DemoSnapshot;
  session: DemoSession | null;
  selectedStudentId: string;
  onSelectStudent: (id: string) => void;
  busy: boolean;
  onCreateStudent: (payload: Record<string, unknown>) => Promise<boolean>;
  onUpdateStudent: (id: string, payload: Record<string, unknown>) => Promise<boolean>;
  onDeleteStudent: (id: string) => Promise<boolean>;
  onCreateSchool: (payload: Record<string, unknown>) => Promise<boolean>;
  onUpdateSchool: (id: string, payload: Record<string, unknown>) => Promise<boolean>;
  onDeleteSchool: (id: string) => Promise<boolean>;
  onCreateInterest: (payload: Record<string, unknown>) => Promise<boolean>;
  onUpdateInterest: (id: string, payload: Record<string, unknown>) => Promise<boolean>;
  onDeleteInterest: (id: string) => Promise<boolean>;
}

interface ChildParentDashboardProps {
  data: DashboardData;
  demoMode?: boolean;
  demo?: DemoDashboardActions;
  language: Language;
  onNavigate: (page: "bulletins" | "careers" | "goals" | "assistant") => void;
  onRefresh?: () => void | Promise<void>;
}

const chartX = (index: number, count: number) => {
  if (count <= 1) return 304;
  return 56 + (index / (count - 1)) * 496;
};
const chartY = (value: number) => 157 - Math.max(0, Math.min(20, value)) * 6.6;

function DynamicSubjectComparisonChart({
  language,
  studentSubjects,
  cohortSubjects,
}: {
  language: Language;
  studentSubjects: { name: string; score: number }[];
  cohortSubjects: Map<string, number>;
}) {
  if (!studentSubjects.length) {
    return (
      <p className="empty-state">
        {localized(
          language,
          "Ajoutez une note dans l’onglet Bulletins pour afficher le graphique.",
          "Add a grade in School reports to render this chart.",
          "أضف نقطة في كشوف النقط لعرض هذا المخطط.",
        )}
      </p>
    );
  }

  const points = studentSubjects
    .map((s, idx) => `${chartX(idx, studentSubjects.length)},${chartY(s.score)}`)
    .join(" ");
  const cohortPoints = studentSubjects
    .map(
      (s, idx) =>
        `${chartX(idx, studentSubjects.length)},${chartY(cohortSubjects.get(s.name) ?? s.score)}`,
    )
    .join(" ");
  const area = `${chartX(0, studentSubjects.length)},157 ${points} ${chartX(studentSubjects.length - 1, studentSubjects.length)},157`;

  return (
    <>
      <svg
        aria-label={localized(
          language,
          "Notes de l’élève comparées à la moyenne de la cohorte",
          "Student grades compared with cohort average",
          "نقط التلميذ مقارنة بمعدل المجموعة",
        )}
        className="average-chart"
        preserveAspectRatio="none"
        role="img"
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
              {[20, 10, 0][index]}
            </text>
          </g>
        ))}
        {studentSubjects.length > 1 ? (
          <>
            <polygon fill="url(#average-area)" points={area} />
            <polyline className="chart-line-class" fill="none" points={cohortPoints} />
            <polyline className="chart-line-student" fill="none" points={points} />
          </>
        ) : null}
        {studentSubjects.map((s, index) => (
          <g key={s.name}>
            <circle
              className="chart-point"
              cx={chartX(index, studentSubjects.length)}
              cy={chartY(s.score)}
              r="4.5"
            />
            <text
              className="chart-month-label"
              textAnchor="middle"
              x={chartX(index, studentSubjects.length)}
              y="179"
            >
              {subjectLabel(s.name, language).slice(0, 10)}
            </text>
          </g>
        ))}
      </svg>
      <div className="chart-legend">
        <span>
          <i className="legend-student" />
          {localized(language, "Notes de l’élève", "Student scores", "نقط التلميذ")}
        </span>
        <span>
          <i className="legend-class" />
          {localized(language, "Moyenne cohorte démo", "Cohort average", "معدل المجموعة")}
        </span>
      </div>
    </>
  );
}

export function ChildParentDashboard({
  data,
  demoMode = false,
  demo,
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
  const [interestModal, setInterestModal] = useState<{
    mode: "create" | "edit";
    target?: DemoInterest;
  } | null>(null);
  const [deleteInterestTarget, setDeleteInterestTarget] = useState<DemoInterest | null>(null);
  const [interestCategory, setInterestCategory] = useState("");
  const [interestScore, setInterestScore] = useState("75");

  const topCareer = data.careers[0];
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

  const studentGoals = useMemo(() => {
    if (!demo) return [];
    return demo.snapshot.goals.filter(
      (g) => g.studentId === demo.selectedStudentId,
    );
  }, [demo]);
  const completedGoalsCount = studentGoals.filter((g) => g.progress >= 100).length;
  const totalGoalsCount = studentGoals.length;
  const goalsPct = totalGoalsCount
    ? Math.round((completedGoalsCount / totalGoalsCount) * 100)
    : 0;

  const totalCatalogCareers = demo?.snapshot.careers.length ?? data.careers.length;
  const exploredPct = totalCatalogCareers
    ? Math.min(100, Math.round((data.discoveredCareers / totalCatalogCareers) * 100))
    : 0;

  const cohortSubjectAverages = useMemo(() => {
    const map = new Map<string, { sum: number; count: number }>();
    if (!demo) return new Map<string, number>();
    for (const row of demo.snapshot.subjects) {
      const entry = map.get(row.subject) ?? { sum: 0, count: 0 };
      entry.sum += (row.score / (row.maxScore || 20)) * 20;
      entry.count += 1;
      map.set(row.subject, entry);
    }
    const result = new Map<string, number>();
    for (const [k, v] of map.entries()) {
      result.set(k, Math.round((v.sum / v.count) * 10) / 10);
    }
    return result;
  }, [demo]);

  const studentInterestRows = useMemo(() => {
    if (!demo) return [];
    return demo.snapshot.interests.filter(
      (i) => i.studentId === demo.selectedStudentId,
    );
  }, [demo]);

  const avgDelta = useMemo(() => {
    if (!data.subjects.length) return 0;
    const avgTrend =
      data.subjects.reduce((sum, s) => sum + s.trend, 0) / data.subjects.length;
    return Math.round(avgTrend * 10) / 10;
  }, [data.subjects]);

  const canWrite = Boolean(demo?.session);

  const openCreateInterest = () => {
    setInterestCategory("");
    setInterestScore("75");
    setInterestModal({ mode: "create" });
  };

  const openEditInterest = (item: DemoInterest) => {
    setInterestCategory(item.category);
    setInterestScore(String(item.score));
    setInterestModal({ mode: "edit", target: item });
  };

  const submitInterest = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!demo) return;
    const payload = {
      studentId: demo.selectedStudentId,
      category: interestCategory.trim(),
      score: Number(interestScore),
    };
    const ok =
      interestModal?.mode === "edit" && interestModal.target
        ? await demo.onUpdateInterest(interestModal.target.id, payload)
        : await demo.onCreateInterest(payload);
    if (ok) setInterestModal(null);
  };

  const topInterest = data.interests[0];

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
          {!demoMode && onRefresh ? (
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
            {demoMode
              ? localized(language, "Gérer les notes", "Manage grades", "إدارة النقط")
              : localized(language, "Importer un bulletin", "Upload a report", "رفع كشف النقط")}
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
          <strong>
            {demoMode
              ? `${completedGoalsCount} / ${totalGoalsCount}`
              : "—"}
          </strong>
          <p>
            {demoMode
              ? totalGoalsCount - completedGoalsCount > 0
                ? `${totalGoalsCount - completedGoalsCount} ${localized(language, "restent à terminer", "still to complete", "متبقية")}`
                : localized(language, "Tous terminés ou aucun objectif", "All completed or none yet", "مكتملة أو لا توجد أهداف")
              : localized(language, "Aucun objectif enregistré", "No goals saved yet", "لا توجد أهداف محفوظة بعد")}
          </p>
          <div className="stat-track goal-track">
            <span style={{ width: `${demoMode ? goalsPct : 0}%` }} />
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
          {demoMode ? (
            <DynamicSubjectComparisonChart
              cohortSubjects={cohortSubjectAverages}
              language={language}
              studentSubjects={data.subjects}
            />
          ) : (
            <p className="empty-state">
              {localized(
                language,
                "L’historique des moyennes apparaîtra quand des bulletins seront enregistrés.",
                "Grade history will appear when school reports are saved.",
                "سيظهر سجل المعدلات بعد حفظ كشوف النقط.",
              )}
            </p>
          )}
        </section>

        <section className="panel interest-chart-panel">
          <header className="design-panel-heading demo-panel-head-row">
            <div>
              <h2>{localized(language, "Centres d’intérêt", "Interests", "الاهتمامات")}</h2>
              <p>
                {localized(
                  language,
                  "Répartition dynamique de l’élève actif",
                  "Dynamic distribution for the active student",
                  "توزيع ديناميكي للتلميذ النشط",
                )}
              </p>
            </div>
            {demoMode && canWrite ? (
              <button
                className="demo-mini-btn"
                disabled={demo?.busy}
                onClick={openCreateInterest}
                type="button"
              >
                + {localized(language, "Ajouter", "Add", "إضافة")}
              </button>
            ) : null}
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
                  {interests.map((interest, index) => {
                    const row = studentInterestRows.find(
                      (r) => r.category === interest.name,
                    );
                    return (
                      <li key={interest.name}>
                        <i style={{ backgroundColor: colors[index % colors.length] }} />
                        <span>
                          {language === "ar"
                            ? arabicInterests[interest.name] ?? interest.name
                            : interest.name}
                        </span>
                        <b>{Math.round((interest.score / totalInterestScore) * 100)}%</b>
                        {demoMode && canWrite && row ? (
                          <span className="demo-inline-mini">
                            <button
                              aria-label={`Edit ${row.category}`}
                              className="demo-micro-btn"
                              onClick={() => openEditInterest(row)}
                              type="button"
                            >
                              ✎
                            </button>
                            <button
                              aria-label={`Delete ${row.category}`}
                              className="demo-micro-btn danger"
                              onClick={() => setDeleteInterestTarget(row)}
                              type="button"
                            >
                              ×
                            </button>
                          </span>
                        ) : null}
                      </li>
                    );
                  })}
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
          {demoMode && studentGoals.length ? (
            <div className="skill-bars">
              {studentGoals.slice(0, 5).map((goal) => (
                <div className="skill-bar" key={goal.id}>
                  <b>{goal.progress}</b>
                  <span style={{ height: `${Math.max(8, goal.progress)}%` }} />
                  <small>
                    {(language === "ar"
                      ? goal.titleAr
                      : language === "en"
                        ? goal.titleEn
                        : goal.titleFr
                    ).slice(0, 12)}
                  </small>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-state">
              {localized(
                language,
                "Ajoutez des objectifs pour suivre la progression.",
                "Add goals to visualize progress.",
                "أضف أهدافاً لتتبع التقدم.",
              )}
            </p>
          )}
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

      {demoMode && demo ? (
        <DemoCohortPanel
          busy={demo.busy}
          language={language}
          onCreateSchool={demo.onCreateSchool}
          onCreateStudent={demo.onCreateStudent}
          onDeleteSchool={demo.onDeleteSchool}
          onDeleteStudent={demo.onDeleteStudent}
          onSelectStudent={demo.onSelectStudent}
          onUpdateSchool={demo.onUpdateSchool}
          onUpdateStudent={demo.onUpdateStudent}
          selectedStudentId={demo.selectedStudentId}
          session={demo.session}
          snapshot={demo.snapshot}
        />
      ) : null}

      {demoMode && demo ? (
        <>
          <DemoModal
            language={language}
            onClose={() => setInterestModal(null)}
            open={Boolean(interestModal)}
            title={
              interestModal?.mode === "edit"
                ? localized(language, "Modifier le centre d’intérêt", "Edit interest", "تعديل الاهتمام")
                : localized(language, "Ajouter un centre d’intérêt", "Add interest", "إضافة اهتمام")
            }
          >
            <form className="demo-form" onSubmit={(e) => void submitInterest(e)}>
              <label>
                <span>{localized(language, "Domaine", "Category", "المجال")}</span>
                <input
                  minLength={2}
                  onChange={(e) => setInterestCategory(e.target.value)}
                  placeholder="Robotique & IA"
                  required
                  value={interestCategory}
                />
              </label>
              <label>
                <span>{localized(language, "Score (0–100)", "Score (0–100)", "النتيجة (0–100)")}</span>
                <input
                  max={100}
                  min={0}
                  onChange={(e) => setInterestScore(e.target.value)}
                  required
                  type="number"
                  value={interestScore}
                />
              </label>
              <div className="demo-modal-actions">
                <button className="demo-btn-ghost" onClick={() => setInterestModal(null)} type="button">
                  {localized(language, "Annuler", "Cancel", "إلغاء")}
                </button>
                <button className="primary-button" disabled={demo.busy} type="submit">
                  {localized(language, "Enregistrer", "Save", "حفظ")}
                </button>
              </div>
            </form>
          </DemoModal>

          <DemoConfirmDialog
            busy={demo.busy}
            confirmLabel={localized(language, "Supprimer", "Delete", "حذف")}
            language={language}
            message={localized(
              language,
              `Supprimer l’intérêt « ${deleteInterestTarget?.category ?? ""} » ?`,
              `Delete interest "${deleteInterestTarget?.category ?? ""}"?`,
              `هل تريد حذف الاهتمام "${deleteInterestTarget?.category ?? ""}"؟`,
            )}
            onClose={() => setDeleteInterestTarget(null)}
            onConfirm={async () => {
              if (!deleteInterestTarget) return;
              const ok = await demo.onDeleteInterest(deleteInterestTarget.id);
              if (ok) setDeleteInterestTarget(null);
            }}
            open={Boolean(deleteInterestTarget)}
            title={localized(language, "Confirmer la suppression", "Confirm deletion", "تأكيد الحذف")}
          />
        </>
      ) : null}
    </>
  );
}
