"use client";

import React, { useState } from "react";
import { localized } from "@/data/spacesCopy";
import type { Language } from "@/types/career";
import type {
  DemoSchool,
  DemoSession,
  DemoSnapshot,
  DemoStudent,
  SchoolLevel,
} from "@/types/demo";
import { DemoConfirmDialog, DemoModal } from "./DemoModal";

interface DemoCohortPanelProps {
  language: Language;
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
}

const LEVELS: SchoolLevel[] = ["Primaire", "Collège", "Lycée", "Université"];

export function DemoCohortPanel({
  language,
  snapshot,
  session,
  selectedStudentId,
  onSelectStudent,
  busy,
  onCreateStudent,
  onUpdateStudent,
  onDeleteStudent,
  onCreateSchool,
  onUpdateSchool,
  onDeleteSchool,
}: DemoCohortPanelProps) {
  const canWrite = Boolean(session);
  const schoolById = new Map(snapshot.schools.map((s) => [s.id, s]));
  const parentUsers = snapshot.users.filter((u) => u.role === "parent");

  const [studentModal, setStudentModal] = useState<{
    mode: "create" | "edit";
    target?: DemoStudent;
  } | null>(null);
  const [deleteStudentTarget, setDeleteStudentTarget] = useState<DemoStudent | null>(null);

  const [schoolModal, setSchoolModal] = useState<{
    mode: "create" | "edit";
    target?: DemoSchool;
  } | null>(null);
  const [deleteSchoolTarget, setDeleteSchoolTarget] = useState<DemoSchool | null>(null);

  // Student form state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("15");
  const [schoolId, setSchoolId] = useState("");
  const [schoolLevel, setSchoolLevel] = useState<SchoolLevel>("Lycée");
  const [preferredLanguage, setPreferredLanguage] = useState<Language>("fr");
  const [parentUserId, setParentUserId] = useState("");
  const [formError, setFormError] = useState("");

  // School form state
  const [schoolName, setSchoolName] = useState("");
  const [schoolCity, setSchoolCity] = useState("");
  const [schoolLevelType, setSchoolLevelType] = useState("Lycée");
  const [schoolFormError, setSchoolFormError] = useState("");

  const openCreateStudent = () => {
    setFormError("");
    setFullName("");
    setEmail("");
    setAge("15");
    setSchoolId(snapshot.schools[0]?.id ?? "");
    setSchoolLevel("Lycée");
    setPreferredLanguage("fr");
    setParentUserId(parentUsers[0]?.id ?? "");
    setStudentModal({ mode: "create" });
  };

  const openEditStudent = (st: DemoStudent) => {
    setFormError("");
    setFullName(st.fullName);
    setEmail(st.email);
    setAge(st.age ? String(st.age) : "");
    setSchoolId(st.schoolId ?? "");
    setSchoolLevel(st.schoolLevel);
    setPreferredLanguage(st.preferredLanguage);
    setParentUserId(st.parentUserId ?? "");
    setStudentModal({ mode: "edit", target: st });
  };

  const submitStudent = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError("");
    if (fullName.trim().length < 2) {
      setFormError(localized(language, "Nom trop court.", "Name is too short.", "الاسم قصير جداً."));
      return;
    }
    const payload = {
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      age: age ? Number(age) : null,
      schoolId: schoolId || null,
      schoolLevel,
      preferredLanguage,
      parentUserId: parentUserId || null,
    };
    const ok =
      studentModal?.mode === "edit" && studentModal.target
        ? await onUpdateStudent(studentModal.target.id, payload)
        : await onCreateStudent(payload);
    if (ok) setStudentModal(null);
  };

  const openCreateSchool = () => {
    setSchoolFormError("");
    setSchoolName("");
    setSchoolCity("");
    setSchoolLevelType("Lycée");
    setSchoolModal({ mode: "create" });
  };

  const openEditSchool = (school: DemoSchool) => {
    setSchoolFormError("");
    setSchoolName(school.name);
    setSchoolCity(school.city);
    setSchoolLevelType(school.levelType);
    setSchoolModal({ mode: "edit", target: school });
  };

  const submitSchool = async (event: React.FormEvent) => {
    event.preventDefault();
    setSchoolFormError("");
    if (schoolName.trim().length < 2 || schoolCity.trim().length < 2) {
      setSchoolFormError(
        localized(language, "Renseignez le nom et la ville.", "Name and city are required.", "يرجى إدخال الاسم والمدينة."),
      );
      return;
    }
    const payload = {
      name: schoolName.trim(),
      city: schoolCity.trim(),
      levelType: schoolLevelType.trim(),
    };
    const ok =
      schoolModal?.mode === "edit" && schoolModal.target
        ? await onUpdateSchool(schoolModal.target.id, payload)
        : await onCreateSchool(payload);
    if (ok) setSchoolModal(null);
  };

  const maxLevelCount = Math.max(
    1,
    ...snapshot.stats.educationLevelDistribution.map((x) => x.count),
  );

  const studentAverage = (studentId: string) => {
    const rows = snapshot.subjects.filter((s) => s.studentId === studentId);
    if (!rows.length) return null;
    const avg =
      rows.reduce((sum, r) => sum + (r.score / (r.maxScore || 20)) * 20, 0) /
      rows.length;
    return Math.round(avg * 10) / 10;
  };

  return (
    <section className="demo-cohort-section">
      <div className="section-heading horizontal demo-cohort-heading">
        <div>
          <p className="overline">
            {localized(
              language,
              "Vue partagée · Temps réel",
              "Shared overview · Live",
              "نظرة مشتركة · مباشر",
            )}
          </p>
          <h2>
            {localized(
              language,
              "Indicateurs globaux de la démonstration",
              "Global demo statistics & directory",
              "إحصائيات العرض المباشر والدليل",
            )}
          </h2>
        </div>
        {canWrite ? (
          <div className="demo-inline-actions">
            <button
              className="demo-btn-ghost"
              disabled={busy}
              onClick={openCreateSchool}
              type="button"
            >
              + {localized(language, "École", "School", "مدرسة")}
            </button>
            <button
              className="primary-button demo-compact-btn"
              disabled={busy}
              onClick={openCreateStudent}
              type="button"
            >
              + {localized(language, "Élève", "Student", "تلميذ")}
            </button>
          </div>
        ) : null}
      </div>

      <div className="stats-grid">
        <article className="stat-card">
          <h2>{localized(language, "Total élèves", "Total students", "مجموع التلاميذ")}</h2>
          <strong>{snapshot.stats.totalStudents}</strong>
          <p>
            {localized(language, "Moyenne cohorte", "Cohort average", "معدل المجموعة")}:{" "}
            {snapshot.stats.cohortAverage.toLocaleString(language, {
              maximumFractionDigits: 1,
            })}{" "}
            / 20
          </p>
          <div className="stat-track">
            <span style={{ width: `${Math.min(snapshot.stats.totalStudents * 15, 100)}%` }} />
          </div>
        </article>
        <article className="stat-card">
          <h2>{localized(language, "Utilisateurs démo", "Demo users", "المستخدمون التجريبيون")}</h2>
          <strong>{snapshot.stats.totalUsers}</strong>
          <p>
            {snapshot.stats.totalParents}{" "}
            {localized(language, "parent(s) · 1 admin", "parent(s) · 1 admin", "ولي أمر · 1 مشرف")}
          </p>
          <div className="stat-track">
            <span style={{ width: `${Math.min(snapshot.stats.totalUsers * 12, 100)}%` }} />
          </div>
        </article>
        <article className="stat-card">
          <h2>{localized(language, "Écoles liées", "Linked schools", "المدارس المرتبطة")}</h2>
          <strong>{snapshot.stats.totalSchools}</strong>
          <p>
            {snapshot.stats.educationLevelDistribution.length}{" "}
            {localized(language, "niveaux scolaires", "education levels", "مستويات دراسية")}
          </p>
          <div className="stat-track goal-track">
            <span style={{ width: `${Math.min(snapshot.stats.totalSchools * 20, 100)}%` }} />
          </div>
        </article>
        <article className="stat-card">
          <h2>{localized(language, "Recommandations", "Career links", "التوصيات المهنية")}</h2>
          <strong>{snapshot.stats.totalRecommendations}</strong>
          <p>
            {snapshot.stats.totalFavorites}{" "}
            {localized(language, "favoris actifs", "active favorites", "مفضلة نشطة")}
          </p>
          <div className="stat-track">
            <span style={{ width: `${Math.min(snapshot.stats.totalRecommendations * 6, 100)}%` }} />
          </div>
        </article>
      </div>

      <div className="demo-cohort-grid">
        <article className="panel demo-students-panel">
          <div className="design-panel-heading">
            <h2>{localized(language, "Élèves de la démo", "Demo students", "تلاميذ العرض")}</h2>
            <p>
              {localized(
                language,
                "Cliquez sur un élève pour afficher ses graphiques personnels.",
                "Click a student to inspect their personal charts.",
                "انقر على تلميذ لعرض مخططاته الشخصية.",
              )}
            </p>
          </div>

          <div className="demo-table-scroll">
            <table className="demo-table">
              <thead>
                <tr>
                  <th>{localized(language, "Élève", "Student", "التلميذ")}</th>
                  <th>{localized(language, "Niveau", "Level", "المستوى")}</th>
                  <th>{localized(language, "École", "School", "المدرسة")}</th>
                  <th>{localized(language, "Moy.", "Avg", "المعدل")}</th>
                  <th>{localized(language, "Actions", "Actions", "إجراءات")}</th>
                </tr>
              </thead>
              <tbody>
                {snapshot.students.map((st) => {
                  const school = st.schoolId ? schoolById.get(st.schoolId) : null;
                  const avg = studentAverage(st.id);
                  const active = st.id === selectedStudentId;
                  return (
                    <tr className={active ? "is-active" : ""} key={st.id}>
                      <td>
                        <button
                          className="demo-link-button"
                          onClick={() => onSelectStudent(st.id)}
                          type="button"
                        >
                          <strong>{st.fullName}</strong>
                          <small>{st.email}</small>
                        </button>
                      </td>
                      <td>
                        <span className="demo-level-badge">{st.schoolLevel}</span>
                      </td>
                      <td>{school ? `${school.name} (${school.city})` : "—"}</td>
                      <td>{avg !== null ? `${avg}/20` : "—"}</td>
                      <td>
                        {canWrite ? (
                          <div className="demo-row-actions">
                            <button
                              aria-label={`Edit ${st.fullName}`}
                              className="demo-mini-btn"
                              disabled={busy}
                              onClick={() => openEditStudent(st)}
                              type="button"
                            >
                              {localized(language, "Éditer", "Edit", "تعديل")}
                            </button>
                            <button
                              aria-label={`Delete ${st.fullName}`}
                              className="demo-mini-btn danger"
                              disabled={busy}
                              onClick={() => setDeleteStudentTarget(st)}
                              type="button"
                            >
                              {localized(language, "Suppr.", "Delete", "حذف")}
                            </button>
                          </div>
                        ) : (
                          <span className="demo-muted-xs">
                            {localized(language, "Lecture", "View", "قراءة")}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {snapshot.students.length === 0 ? (
                  <tr>
                    <td className="demo-empty-cell" colSpan={5}>
                      {localized(
                        language,
                        "Aucun élève enregistré.",
                        "No demo students yet.",
                        "لا يوجد تلاميذ بعد.",
                      )}
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </article>

        <article className="panel">
          <div className="design-panel-heading">
            <h2>
              {localized(
                language,
                "Répartition par niveau",
                "Educational level distribution",
                "التوزيع حسب المستوى الدراسي",
              )}
            </h2>
            <p>
              {localized(
                language,
                "Calculée en direct depuis la base partagée",
                "Computed live from the shared database",
                "محسوب مباشرة من قاعدة البيانات المشتركة",
              )}
            </p>
          </div>
          {snapshot.stats.educationLevelDistribution.length ? (
            <div className="skill-bars">
              {snapshot.stats.educationLevelDistribution.map((entry) => (
                <div className="skill-bar" key={entry.level}>
                  <b>{entry.count}</b>
                  <span
                    style={{
                      height: `${Math.max(10, (entry.count / maxLevelCount) * 100)}%`,
                    }}
                  />
                  <small>{entry.level}</small>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-state">
              {localized(language, "Aucune donnée.", "No data yet.", "لا توجد بيانات.")}
            </p>
          )}
        </article>

        <article className="panel">
          <div className="design-panel-heading">
            <h2>
              {localized(
                language,
                "Intérêts moyens (cohorte)",
                "Shared interests distribution",
                "توزيع الاهتمامات (المجموعة)",
              )}
            </h2>
            <p>
              {localized(
                language,
                "Score moyen sur 100 par domaine",
                "Average score out of 100 across all students",
                "المتوسط من 100 لجميع التلاميذ",
              )}
            </p>
          </div>
          <div className="design-subject-list">
            {snapshot.stats.interestDistribution.slice(0, 5).map((item) => (
              <div className="design-subject-row" key={item.category}>
                <span>{item.category}</span>
                <div className="subject-track">
                  <span style={{ width: `${item.avgScore}%` }} />
                </div>
                <b>{item.avgScore}</b>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <div className="design-panel-heading">
            <h2>
              {localized(language, "Écoles enregistrées", "Schools directory", "دليل المدارس")}
            </h2>
            <p>
              {localized(
                language,
                "Relations actives avec les profils élèves",
                "Linked to demo student profiles",
                "مرتبطة بملفات التلاميذ",
              )}
            </p>
          </div>
          <ul className="demo-school-list">
            {snapshot.stats.schoolDistribution.map((item) => {
              const school = schoolById.get(item.schoolId);
              if (!school) return null;
              return (
                <li key={item.schoolId}>
                  <div>
                    <strong>{item.name}</strong>
                    <small>
                      {item.city} · {item.count}{" "}
                      {localized(language, "élève(s)", "student(s)", "تلميذ")}
                    </small>
                  </div>
                  {canWrite ? (
                    <div className="demo-row-actions">
                      <button
                        className="demo-mini-btn"
                        onClick={() => openEditSchool(school)}
                        type="button"
                      >
                        {localized(language, "Éditer", "Edit", "تعديل")}
                      </button>
                      <button
                        className="demo-mini-btn danger"
                        onClick={() => setDeleteSchoolTarget(school)}
                        type="button"
                      >
                        ×
                      </button>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </article>

        <article className="panel">
          <div className="design-panel-heading">
            <h2>
              {localized(
                language,
                "Activité partagée récente",
                "Recent live guidance activity",
                "آخر الأنشطة المشتركة",
              )}
            </h2>
            <p>
              {localized(
                language,
                "Historique en direct des modifications",
                "Live log of changes across connected visitors",
                "سجل مباشر للتعديلات بين الزوار",
              )}
            </p>
          </div>
          <ul className="demo-activity-list">
            {snapshot.activity.slice(0, 6).map((item) => (
              <li key={item.id}>
                <span className={`demo-act-dot ${item.action}`} />
                <div>
                  <strong>{item.actorName}</strong> {item.action} {item.entityType}:{" "}
                  <span>{item.entityLabel}</span>
                </div>
              </li>
            ))}
          </ul>
        </article>
      </div>

      {/* Create / Edit Student Modal */}
      <DemoModal
        language={language}
        onClose={() => setStudentModal(null)}
        open={Boolean(studentModal)}
        title={
          studentModal?.mode === "edit"
            ? localized(language, "Modifier l’élève", "Edit demo student", "تعديل التلميذ")
            : localized(language, "Ajouter un élève fictif", "Add fictional student", "إضافة تلميذ افتراضي")
        }
      >
        <form className="demo-form" onSubmit={(e) => void submitStudent(e)}>
          <label>
            <span>{localized(language, "Nom complet", "Full name", "الاسم الكامل")}</span>
            <input
              minLength={2}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Amine Tazi"
              required
              value={fullName}
            />
          </label>
          <label>
            <span>{localized(language, "E-mail fictif", "Fictional email", "بريد افتراضي")}</span>
            <input
              onChange={(e) => setEmail(e.target.value)}
              placeholder="amine.demo@demo.wijha.local"
              required
              type="email"
              value={email}
            />
          </label>
          <div className="demo-form-grid">
            <label>
              <span>{localized(language, "Âge", "Age", "العمر")}</span>
              <input
                max={99}
                min={6}
                onChange={(e) => setAge(e.target.value)}
                type="number"
                value={age}
              />
            </label>
            <label>
              <span>{localized(language, "Niveau", "School level", "المستوى")}</span>
              <select
                onChange={(e) => setSchoolLevel(e.target.value as SchoolLevel)}
                value={schoolLevel}
              >
                {LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="demo-form-grid">
            <label>
              <span>{localized(language, "École", "School", "المدرسة")}</span>
              <select
                onChange={(e) => setSchoolId(e.target.value)}
                value={schoolId}
              >
                <option value="">—</option>
                {snapshot.schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.city})
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>{localized(language, "Langue", "Language", "اللغة")}</span>
              <select
                onChange={(e) => setPreferredLanguage(e.target.value as Language)}
                value={preferredLanguage}
              >
                <option value="fr">FR</option>
                <option value="en">EN</option>
                <option value="ar">AR</option>
              </select>
            </label>
          </div>
          <label>
            <span>{localized(language, "Parent lié (optionnel)", "Linked parent (optional)", "ولي الأمر (اختياري)")}</span>
            <select
              onChange={(e) => setParentUserId(e.target.value)}
              value={parentUserId}
            >
              <option value="">—</option>
              {parentUsers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName}
                </option>
              ))}
            </select>
          </label>
          {formError ? <p className="demo-form-error">{formError}</p> : null}
          <div className="demo-modal-actions">
            <button
              className="demo-btn-ghost"
              onClick={() => setStudentModal(null)}
              type="button"
            >
              {localized(language, "Annuler", "Cancel", "إلغاء")}
            </button>
            <button className="primary-button" disabled={busy} type="submit">
              {studentModal?.mode === "edit"
                ? localized(language, "Enregistrer", "Save changes", "حفظ التغييرات")
                : localized(language, "Créer l’élève", "Create student", "إنشاء التلميذ")}
            </button>
          </div>
        </form>
      </DemoModal>

      {/* Delete Student Confirmation */}
      <DemoConfirmDialog
        busy={busy}
        confirmLabel={localized(language, "Supprimer", "Delete student", "حذف التلميذ")}
        language={language}
        message={localized(
          language,
          `Supprimer « ${deleteStudentTarget?.fullName ?? ""} » ainsi que ses notes, intérêts, recommandations et objectifs liés ?`,
          `Delete "${deleteStudentTarget?.fullName ?? ""}" along with linked grades, interests, recommendations, and goals?`,
          `هل تريد حذف "${deleteStudentTarget?.fullName ?? ""}" مع جميع النقط والاهتمامات والتوصيات والأهداف المرتبطة؟`,
        )}
        onClose={() => setDeleteStudentTarget(null)}
        onConfirm={async () => {
          if (!deleteStudentTarget) return;
          const ok = await onDeleteStudent(deleteStudentTarget.id);
          if (ok) setDeleteStudentTarget(null);
        }}
        open={Boolean(deleteStudentTarget)}
        title={localized(language, "Confirmer la suppression", "Confirm deletion", "تأكيد الحذف")}
      />

      {/* Create / Edit School Modal */}
      <DemoModal
        language={language}
        onClose={() => setSchoolModal(null)}
        open={Boolean(schoolModal)}
        title={
          schoolModal?.mode === "edit"
            ? localized(language, "Modifier l’école", "Edit school", "تعديل المدرسة")
            : localized(language, "Ajouter une école", "Add school", "إضافة مدرسة")
        }
      >
        <form className="demo-form" onSubmit={(e) => void submitSchool(e)}>
          <label>
            <span>{localized(language, "Nom", "Name", "الاسم")}</span>
            <input
              minLength={2}
              onChange={(e) => setSchoolName(e.target.value)}
              placeholder="Lycée Descartes Démo"
              required
              value={schoolName}
            />
          </label>
          <div className="demo-form-grid">
            <label>
              <span>{localized(language, "Ville", "City", "المدينة")}</span>
              <input
                minLength={2}
                onChange={(e) => setSchoolCity(e.target.value)}
                placeholder="Marrakech"
                required
                value={schoolCity}
              />
            </label>
            <label>
              <span>{localized(language, "Type", "Level type", "النوع")}</span>
              <select
                onChange={(e) => setSchoolLevelType(e.target.value)}
                value={schoolLevelType}
              >
                {LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {schoolFormError ? <p className="demo-form-error">{schoolFormError}</p> : null}
          <div className="demo-modal-actions">
            <button
              className="demo-btn-ghost"
              onClick={() => setSchoolModal(null)}
              type="button"
            >
              {localized(language, "Annuler", "Cancel", "إلغاء")}
            </button>
            <button className="primary-button" disabled={busy} type="submit">
              {localized(language, "Enregistrer", "Save", "حفظ")}
            </button>
          </div>
        </form>
      </DemoModal>

      <DemoConfirmDialog
        busy={busy}
        confirmLabel={localized(language, "Supprimer", "Delete school", "حذف المدرسة")}
        language={language}
        message={localized(
          language,
          `Supprimer l’école « ${deleteSchoolTarget?.name ?? ""} » ? Les élèves liés resteront enregistrés sans école.`,
          `Delete "${deleteSchoolTarget?.name ?? ""}"? Linked students will remain with no school assigned.`,
          `هل تريد حذف مدرسة "${deleteSchoolTarget?.name ?? ""}"؟`,
        )}
        onClose={() => setDeleteSchoolTarget(null)}
        onConfirm={async () => {
          if (!deleteSchoolTarget) return;
          const ok = await onDeleteSchool(deleteSchoolTarget.id);
          if (ok) setDeleteSchoolTarget(null);
        }}
        open={Boolean(deleteSchoolTarget)}
        title={localized(language, "Confirmer la suppression", "Confirm deletion", "تأكيد الحذف")}
      />
    </section>
  );
}
