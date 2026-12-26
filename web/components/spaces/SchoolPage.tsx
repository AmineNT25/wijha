"use client";

import React, { useMemo, useState } from "react";
import { localized, spaceCopy, subjectLabel } from "@/data/spacesCopy";
import { careerApi } from "@/services/careerApi";
import type {
  DashboardData,
  Language,
  SchoolReportAnalysis,
} from "@/types/career";
import type { DemoSession, DemoSnapshot, DemoSubjectResult } from "@/types/demo";
import { DemoConfirmDialog, DemoModal } from "@/components/demo/DemoModal";

interface DemoSchoolActions {
  snapshot: DemoSnapshot;
  session: DemoSession | null;
  selectedStudentId: string;
  busy: boolean;
  onCreateSubject: (payload: Record<string, unknown>) => Promise<boolean>;
  onUpdateSubject: (id: string, payload: Record<string, unknown>) => Promise<boolean>;
  onDeleteSubject: (id: string) => Promise<boolean>;
}

interface SchoolPageProps {
  data: DashboardData;
  language: Language;
  demoMode?: boolean;
  demo?: DemoSchoolActions;
  onSaved?: () => void | Promise<void>;
}

export function SchoolPage({
  data,
  language,
  demoMode = false,
  demo,
  onSaved,
}: SchoolPageProps) {
  const t = spaceCopy[language];
  const [fileName, setFileName] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<SchoolReportAnalysis | null>(null);
  const [uploadError, setUploadError] = useState("");
  const [uploadState, setUploadState] = useState<"idle" | "uploading" | "ready">(
    "idle",
  );

  const [subjectModal, setSubjectModal] = useState<{
    mode: "create" | "edit";
    target?: DemoSubjectResult;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DemoSubjectResult | null>(null);
  const [subjectName, setSubjectName] = useState("");
  const [score, setScore] = useState("15");
  const [trend, setTrend] = useState("0.5");
  const [term, setTerm] = useState("Trimestre 2 · 2025");

  const canWrite = Boolean(demo?.session);
  const canValidate =
    demo?.session?.role === "parent" || demo?.session?.role === "admin";

  const studentSubjects = useMemo(() => {
    if (!demo) return [];
    return demo.snapshot.subjects.filter(
      (item) => item.studentId === demo.selectedStudentId,
    );
  }, [demo]);

  const prepareAnalysis = async () => {
    if (!selectedFile) return;
    setUploadState("uploading");
    setUploadError("");
    try {
      setAnalysis(await careerApi.uploadSchoolReport(selectedFile));
      setUploadState("ready");
      await onSaved?.();
    } catch (reason) {
      setUploadError(
        reason instanceof Error
          ? reason.message
          : localized(language, "Une erreur est survenue.", "Something went wrong.", "حدث خطأ."),
      );
      setUploadState("idle");
    }
  };

  const openCreate = () => {
    setSubjectName("");
    setScore("15");
    setTrend("0.5");
    setTerm("Trimestre 2 · 2025");
    setSubjectModal({ mode: "create" });
  };

  const openEdit = (item: DemoSubjectResult) => {
    setSubjectName(item.subject);
    setScore(String(item.score));
    setTrend(String(item.trend));
    setTerm(item.term);
    setSubjectModal({ mode: "edit", target: item });
  };

  const submitSubject = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!demo) return;
    const payload = {
      studentId: demo.selectedStudentId,
      subject: subjectName.trim(),
      score: Number(score),
      maxScore: 20,
      trend: Number(trend),
      term: term.trim(),
    };
    const ok =
      subjectModal?.mode === "edit" && subjectModal.target
        ? await demo.onUpdateSubject(subjectModal.target.id, payload)
        : await demo.onCreateSubject(payload);
    if (ok) setSubjectModal(null);
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="overline">
            {localized(
              language,
              "Analyse scolaire",
              "School analysis",
              "التحليل الدراسي",
            )}
          </p>
          <h1>
            {localized(language, "Bulletins", "School reports", "كشوف النقط")}
          </h1>
          <p>
            {demoMode
              ? localized(
                  language,
                  "Ajoutez, modifiez ou validez des notes fictives — la moyenne et les graphiques se mettent à jour en direct.",
                  "Add, edit, or validate fictional grades — averages and charts update live for all visitors.",
                  "أضف أو عدّل أو صادق على النقط التجريبية — تتحدث المعدلات والرسوم مباشرة.",
                )
              : localized(
                  language,
                  "Importe un bulletin et vérifie les notes extraites avant de les utiliser.",
                  "Upload a report and review extracted grades before using them.",
                  "ارفع كشف النقط وراجع النقط المستخرجة قبل استخدامها.",
                )}
          </p>
        </div>
        {demoMode ? (
          canWrite ? (
            <button
              className="primary-button"
              disabled={demo?.busy}
              onClick={openCreate}
              type="button"
            >
              + {localized(language, "Ajouter une note", "Add grade", "إضافة نقطة")}
            </button>
          ) : null
        ) : (
          <button
            className="primary-button"
            onClick={() => document.getElementById("report-file")?.click()}
            type="button"
          >
            {t.addReport}
          </button>
        )}
      </div>

      <div className="school-layout">
        <section className="panel results-panel">
          <div className="section-heading horizontal">
            <div>
              <p className="overline">
                {localized(
                  language,
                  `Élève : ${data.user.firstName}`,
                  `Student: ${data.user.firstName}`,
                  `التلميذ: ${data.user.firstName}`,
                )}
              </p>
              <h2>{t.latest}</h2>
            </div>
            <strong className="average">{data.average}/20</strong>
          </div>
          <div className="result-table">
            <div className={`table-row table-head ${demoMode && canWrite ? "demo-grade-row" : ""}`}>
              <span>{localized(language, "Matière", "Subject", "المادة")}</span>
              <span>{localized(language, "Résultat", "Result", "النتيجة")}</span>
              <span>
                {localized(language, "Évolution", "Progress", "التطور")}
              </span>
              {demoMode && canWrite ? (
                <span>{localized(language, "Actions", "Actions", "إجراءات")}</span>
              ) : null}
            </div>
            {demoMode && demo ? (
              studentSubjects.length ? (
                studentSubjects.map((item) => (
                  <div className="table-row demo-grade-row" key={item.id}>
                    <div>
                      <strong>{subjectLabel(item.subject, language)}</strong>
                      <small className="demo-muted-xs">
                        {item.term} ·{" "}
                        {item.validatedByParent
                          ? localized(language, "Validée", "Validated", "مصادق عليها")
                          : localized(language, "En attente", "Pending", "قيد المراجعة")}
                      </small>
                    </div>
                    <span>{item.score}/20</span>
                    <span className={item.trend >= 0 ? "positive" : "negative"}>
                      {item.trend >= 0 ? "+" : ""}
                      {item.trend}
                    </span>
                    {canWrite ? (
                      <div className="demo-row-actions">
                        {canValidate ? (
                          <button
                            className="demo-mini-btn"
                            disabled={demo.busy}
                            onClick={() =>
                              void demo.onUpdateSubject(item.id, {
                                validatedByParent: !item.validatedByParent,
                              })
                            }
                            type="button"
                          >
                            {item.validatedByParent ? "✓" : localized(language, "Valider", "Validate", "مصادقة")}
                          </button>
                        ) : null}
                        <button
                          className="demo-mini-btn"
                          disabled={demo.busy}
                          onClick={() => openEdit(item)}
                          type="button"
                        >
                          {localized(language, "Éditer", "Edit", "تعديل")}
                        </button>
                        <button
                          className="demo-mini-btn danger"
                          disabled={demo.busy}
                          onClick={() => setDeleteTarget(item)}
                          type="button"
                        >
                          ×
                        </button>
                      </div>
                    ) : null}
                  </div>
                ))
              ) : (
                <p className="empty-state" style={{ marginTop: "16px" }}>
                  {localized(
                    language,
                    "Aucune note pour cet élève.",
                    "No grades recorded for this student yet.",
                    "لا توجد نقط لهذا التلميذ بعد.",
                  )}
                </p>
              )
            ) : (
              data.subjects.map((subject) => (
                <div className="table-row" key={subject.name}>
                  <strong>{subjectLabel(subject.name, language)}</strong>
                  <span>{subject.score}/20</span>
                  <span className={subject.trend >= 0 ? "positive" : "negative"}>
                    {subject.trend >= 0 ? "+" : ""}
                    {subject.trend} {localized(language, "point", "point", "نقطة")}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        {demoMode ? (
          <aside className="upload-card">
            <p className="overline">{localized(language, "Démo en direct", "Live demo", "عرض مباشر")}</p>
            <h2>{localized(language, "Bulletin partagé", "Shared report card", "كشف نقط مشترك")}</h2>
            <p>
              {localized(
                language,
                "Les notes saisies ici sont persistées en base partagée et synchronisées avec tous les visiteurs. L’import PDF reste désactivé en démo.",
                "Grades edited here persist in the shared database and sync to every visitor. PDF uploads stay disabled in demo mode.",
                "تُحفظ النقط هنا في قاعدة البيانات المشتركة وتتزامن مع جميع الزوار. رفع ملفات PDF معطل في العرض التجريبي.",
              )}
            </p>
            {canWrite ? (
              <button disabled={demo?.busy} onClick={openCreate} type="button">
                + {localized(language, "Nouvelle matière", "New subject grade", "مادة جديدة")}
              </button>
            ) : null}
          </aside>
        ) : (
          <aside className="upload-card">
            <p className="overline">
              {localized(language, "Nouveau document", "New document", "وثيقة جديدة")}
            </p>
            <h2>{t.uploadTitle}</h2>
            <p>{fileName || t.uploadHint}</p>
            <input
              accept=".pdf,application/pdf"
              id="report-file"
              onChange={(event) => {
                const file = event.target.files?.[0] ?? null;
                setSelectedFile(file);
                setFileName(file?.name ?? "");
                setAnalysis(null);
                setUploadError("");
                setUploadState("idle");
              }}
              type="file"
            />
            <label htmlFor="report-file">
              {fileName
                ? localized(language, "Changer de fichier", "Change file", "تغيير الملف")
                : t.chooseFile}
            </label>
            {fileName && (
              <button
                disabled={uploadState === "uploading"}
                onClick={prepareAnalysis}
                type="button"
              >
                {uploadState === "uploading"
                  ? localized(language, "Envoi en cours…", "Uploading…", "جارٍ الرفع…")
                  : uploadState === "ready"
                    ? localized(
                        language,
                        "Notes extraites",
                        "Grades extracted",
                        "تم استخراج النقط",
                      )
                    : localized(
                        language,
                        "Préparer l’analyse",
                        "Prepare analysis",
                        "تحضير التحليل",
                      )}
              </button>
            )}
            <small>
              {localized(
                language,
                "Les notes extraites sont enregistrées et ajoutées à tes résultats.",
                "Extracted grades are saved and added to your results.",
                "تُحفظ النقط المستخرجة وتُضاف إلى نتائجك.",
              )}
            </small>
            {uploadError ? <small role="alert">{uploadError}</small> : null}
            {analysis ? (
              <div className="report-analysis" aria-live="polite">
                <strong>
                  {localized(
                    language,
                    "Notes extraites · enregistrées",
                    "Extracted grades · saved",
                    "النقط المستخرجة · محفوظة",
                  )}
                </strong>
                {Object.entries(analysis.notes).map(([subject, grade]) => (
                  <div className="report-analysis-row" key={subject}>
                    <span>{subject}</span>
                    <b>{grade}/20</b>
                  </div>
                ))}
              </div>
            ) : null}
          </aside>
        )}
      </div>

      {demoMode && demo ? (
        <>
          <DemoModal
            language={language}
            onClose={() => setSubjectModal(null)}
            open={Boolean(subjectModal)}
            title={
              subjectModal?.mode === "edit"
                ? localized(language, "Modifier la note", "Edit grade", "تعديل النقطة")
                : localized(language, "Ajouter une note", "Add grade", "إضافة نقطة")
            }
          >
            <form className="demo-form" onSubmit={(e) => void submitSubject(e)}>
              <label>
                <span>{localized(language, "Matière", "Subject", "المادة")}</span>
                <input
                  minLength={2}
                  onChange={(e) => setSubjectName(e.target.value)}
                  placeholder="Physique-Chimie"
                  required
                  value={subjectName}
                />
              </label>
              <div className="demo-form-grid">
                <label>
                  <span>{localized(language, "Note (/20)", "Score (/20)", "النقطة (/20)")}</span>
                  <input
                    max={20}
                    min={0}
                    onChange={(e) => setScore(e.target.value)}
                    required
                    step="0.1"
                    type="number"
                    value={score}
                  />
                </label>
                <label>
                  <span>{localized(language, "Évolution", "Trend", "التطور")}</span>
                  <input
                    max={20}
                    min={-20}
                    onChange={(e) => setTrend(e.target.value)}
                    step="0.1"
                    type="number"
                    value={trend}
                  />
                </label>
              </div>
              <label>
                <span>{localized(language, "Période", "Term", "الدورة")}</span>
                <input
                  minLength={2}
                  onChange={(e) => setTerm(e.target.value)}
                  required
                  value={term}
                />
              </label>
              <div className="demo-modal-actions">
                <button className="demo-btn-ghost" onClick={() => setSubjectModal(null)} type="button">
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
              `Supprimer la note « ${deleteTarget?.subject ?? ""} » ?`,
              `Delete grade "${deleteTarget?.subject ?? ""}"?`,
              `هل تريد حذف نقطة "${deleteTarget?.subject ?? ""}"؟`,
            )}
            onClose={() => setDeleteTarget(null)}
            onConfirm={async () => {
              if (!deleteTarget) return;
              const ok = await demo.onDeleteSubject(deleteTarget.id);
              if (ok) setDeleteTarget(null);
            }}
            open={Boolean(deleteTarget)}
            title={localized(language, "Confirmer la suppression", "Confirm deletion", "تأكيد الحذف")}
          />
        </>
      ) : null}
    </>
  );
}
