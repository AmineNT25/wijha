"use client";

import React, { useMemo, useState } from "react";
import { localized } from "@/data/spacesCopy";
import type { Language } from "@/types/career";
import type { DemoGoal, DemoSession, DemoSnapshot } from "@/types/demo";
import { DemoConfirmDialog, DemoModal } from "@/components/demo/DemoModal";

interface DemoGoalsActions {
  snapshot: DemoSnapshot;
  session: DemoSession | null;
  selectedStudentId: string;
  busy: boolean;
  onCreateGoal: (payload: Record<string, unknown>) => Promise<boolean>;
  onUpdateGoal: (id: string, payload: Record<string, unknown>) => Promise<boolean>;
  onDeleteGoal: (id: string) => Promise<boolean>;
}

interface GoalsPageProps {
  demoMode?: boolean;
  demo?: DemoGoalsActions;
  language: Language;
}

export function GoalsPage({ demoMode = false, demo, language }: GoalsPageProps) {
  const [modal, setModal] = useState<{ mode: "create" | "edit"; target?: DemoGoal } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DemoGoal | null>(null);
  const [title, setTitle] = useState("");
  const [progress, setProgress] = useState("50");

  const canWrite = Boolean(demo?.session);

  const studentGoals = useMemo(() => {
    if (!demo) return [];
    return demo.snapshot.goals.filter(
      (g) => g.studentId === demo.selectedStudentId,
    );
  }, [demo]);

  const completedCount = studentGoals.filter((g) => g.progress >= 100).length;
  const monthlyGoals = demo?.snapshot.stats.monthlyCompletedGoals ?? [];
  const maxMonthCount = Math.max(1, ...monthlyGoals.map((m) => m.count));

  const goalLabel = (goal: DemoGoal) =>
    language === "ar"
      ? goal.titleAr
      : language === "en"
        ? goal.titleEn
        : goal.titleFr;

  const openCreate = () => {
    setTitle("");
    setProgress("20");
    setModal({ mode: "create" });
  };

  const openEdit = (goal: DemoGoal) => {
    setTitle(goalLabel(goal));
    setProgress(String(goal.progress));
    setModal({ mode: "edit", target: goal });
  };

  const submitGoal = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!demo) return;
    const payload = {
      studentId: demo.selectedStudentId,
      title: title.trim(),
      progress: Number(progress),
    };
    const ok =
      modal?.mode === "edit" && modal.target
        ? await demo.onUpdateGoal(modal.target.id, payload)
        : await demo.onCreateGoal(payload);
    if (ok) setModal(null);
  };

  if (!demoMode || !demo) {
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

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>{localized(language, "Objectifs", "Goals", "الأهداف")}</h1>
          <p>
            {localized(
              language,
              `${completedCount} objectif(s) sur ${studentGoals.length} atteint(s) pour cet élève.`,
              `${completedCount} of ${studentGoals.length} goal(s) completed for this student.`,
              `اكتمل ${completedCount} من أصل ${studentGoals.length} هدف لهذا التلميذ.`,
            )}
          </p>
        </div>
        {canWrite ? (
          <button
            className="primary-button"
            disabled={demo.busy}
            onClick={openCreate}
            type="button"
          >
            + {localized(language, "Ajouter un objectif", "Add a goal", "أضف هدفاً")}
          </button>
        ) : null}
      </div>

      <div className="goals-layout">
        <section className="panel goals-panel">
          <header className="design-panel-heading">
            <h2>
              {localized(
                language,
                "Progression par objectif",
                "Progress by goal",
                "التقدم حسب الهدف",
              )}
            </h2>
            <p>
              {localized(
                language,
                "Les barres orange demandent ton attention",
                "Orange bars need your attention",
                "الأشرطة البرتقالية تحتاج إلى اهتمامك",
              )}
            </p>
          </header>
          <div className="goal-list">
            {studentGoals.map((goal) => (
              <div className="goal-row" key={goal.id}>
                <div className="goal-label">
                  <span>{goalLabel(goal)}</span>
                  <div className="demo-inline-actions">
                    <b>{goal.progress}%</b>
                    {canWrite ? (
                      <>
                        {goal.progress < 100 ? (
                          <button
                            className="demo-mini-btn"
                            disabled={demo.busy}
                            onClick={() =>
                              void demo.onUpdateGoal(goal.id, { progress: 100 })
                            }
                            type="button"
                          >
                            ✓
                          </button>
                        ) : null}
                        <button
                          className="demo-mini-btn"
                          disabled={demo.busy}
                          onClick={() => openEdit(goal)}
                          type="button"
                        >
                          {localized(language, "Éditer", "Edit", "تعديل")}
                        </button>
                        <button
                          className="demo-mini-btn danger"
                          disabled={demo.busy}
                          onClick={() => setDeleteTarget(goal)}
                          type="button"
                        >
                          ×
                        </button>
                      </>
                    ) : null}
                  </div>
                </div>
                <div className="goal-track">
                  <span
                    className={goal.progress < 70 ? "needs-attention" : ""}
                    style={{ width: `${goal.progress}%` }}
                  />
                </div>
              </div>
            ))}
            {studentGoals.length === 0 ? (
              <p className="empty-state">
                {localized(
                  language,
                  "Aucun objectif pour cet élève.",
                  "No goals for this student yet.",
                  "لا توجد أهداف لهذا التلميذ بعد.",
                )}
              </p>
            ) : null}
          </div>
        </section>

        <section className="panel goal-history-panel">
          <header className="design-panel-heading">
            <h2>
              {localized(
                language,
                "Objectifs atteints par mois (cohorte)",
                "Completed goals by month (cohort)",
                "الأهداف المكتملة حسب الشهر (المجموعة)",
              )}
            </h2>
            <p>
              {localized(
                language,
                "Calculé en direct depuis tous les élèves",
                "Computed live across all demo students",
                "محسوب مباشرة لجميع تلاميذ العرض",
              )}
            </p>
          </header>
          {monthlyGoals.length ? (
            <div className="goal-history-chart">
              {monthlyGoals.map((month) => (
                <div className="goal-month" key={month.month}>
                  <b>{month.count}</b>
                  <span
                    style={{
                      height: `${Math.max(16, (month.count / maxMonthCount) * 150)}px`,
                    }}
                  />
                  <small>{month.month}</small>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-state" style={{ marginTop: "18px" }}>
              {localized(
                language,
                "Aucun objectif terminé pour le moment.",
                "No completed goals yet.",
                "لا توجد أهداف مكتملة بعد.",
              )}
            </p>
          )}
        </section>
      </div>

      <DemoModal
        language={language}
        onClose={() => setModal(null)}
        open={Boolean(modal)}
        title={
          modal?.mode === "edit"
            ? localized(language, "Modifier l’objectif", "Edit goal", "تعديل الهدف")
            : localized(language, "Nouvel objectif", "New goal", "هدف جديد")
        }
      >
        <form className="demo-form" onSubmit={(e) => void submitGoal(e)}>
          <label>
            <span>{localized(language, "Intitulé", "Goal title", "عنوان الهدف")}</span>
            <input
              minLength={2}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Explore 10 STEM careers"
              required
              value={title}
            />
          </label>
          <label>
            <span>{localized(language, "Progression (0–100%)", "Progress (0–100%)", "التقدم (0–100%)")}</span>
            <input
              max={100}
              min={0}
              onChange={(e) => setProgress(e.target.value)}
              required
              type="number"
              value={progress}
            />
          </label>
          <div className="demo-modal-actions">
            <button className="demo-btn-ghost" onClick={() => setModal(null)} type="button">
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
          `Supprimer l’objectif « ${deleteTarget ? goalLabel(deleteTarget) : ""} » ?`,
          `Delete goal "${deleteTarget ? goalLabel(deleteTarget) : ""}"?`,
          `هل تريد حذف الهدف "${deleteTarget ? goalLabel(deleteTarget) : ""}"؟`,
        )}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          const ok = await demo.onDeleteGoal(deleteTarget.id);
          if (ok) setDeleteTarget(null);
        }}
        open={Boolean(deleteTarget)}
        title={localized(language, "Confirmer la suppression", "Confirm deletion", "تأكيد الحذف")}
      />
    </>
  );
}
