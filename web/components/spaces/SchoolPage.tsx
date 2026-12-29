"use client";

import React, { useState } from "react";
import { localized, spaceCopy, subjectLabel } from "@/data/spacesCopy";
import { careerApi } from "@/services/careerApi";
import type {
  DashboardData,
  Language,
  ReviewGrade,
} from "@/types/career";

interface SchoolPageProps {
  data: DashboardData;
  language: Language;
  onSaved?: () => void | Promise<void>;
}

type UploadState = "idle" | "uploading" | "review" | "saving" | "saved";

export function SchoolPage({ data, language, onSaved }: SchoolPageProps) {
  const t = spaceCopy[language];
  const [fileName, setFileName] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState("");
  const [uploadState, setUploadState] = useState<UploadState>("idle");

  // Review screen state: grades extracted from the report, not yet saved.
  const [review, setReview] = useState<ReviewGrade[]>([]);
  const [replaced, setReplaced] = useState<Set<string>>(new Set());

  const resetUpload = () => {
    setReview([]);
    setReplaced(new Set());
    setUploadError("");
  };

  const prepareAnalysis = async () => {
    if (!selectedFile) return;
    setUploadState("uploading");
    setUploadError("");
    try {
      const result = await careerApi.uploadSchoolReport(selectedFile);
      const grades: ReviewGrade[] = Object.entries(result.notes).map(
        ([subject, grade]) => ({
          subject,
          grade,
          maxGrade: result.maxGrade || 20,
        }),
      );
      setReview(grades);
      setReplaced(
        new Set(result.existingSubjects.map((s) => s.toLowerCase())),
      );
      setUploadState("review");
    } catch (reason) {
      setUploadError(
        reason instanceof Error
          ? reason.message
          : localized(language, "Une erreur est survenue.", "Something went wrong.", "حدث خطأ."),
      );
      setUploadState("idle");
    }
  };

  const updateRow = (index: number, patch: Partial<ReviewGrade>) => {
    setReview((rows) =>
      rows.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    );
  };

  const removeRow = (index: number) => {
    setReview((rows) => rows.filter((_, i) => i !== index));
  };

  const addRow = () => {
    setReview((rows) => [...rows, { subject: "", grade: 0, maxGrade: 20 }]);
  };

  const cancelReview = () => {
    resetUpload();
    setUploadState("idle");
    setSelectedFile(null);
    setFileName("");
  };

  const confirmReview = async () => {
    const cleaned = review.map((r) => ({
      subject: r.subject.trim(),
      grade: Number(r.grade),
      maxGrade: Number(r.maxGrade),
    }));
    const invalid = cleaned.some(
      (r) =>
        !r.subject ||
        !(r.maxGrade > 0) ||
        Number.isNaN(r.grade) ||
        r.grade < 0 ||
        r.grade > r.maxGrade,
    );
    if (cleaned.length === 0 || invalid) {
      setUploadError(
        localized(
          language,
          "Vérifie les notes : chaque note doit être comprise entre 0 et son maximum.",
          "Check the grades: each must be between 0 and its maximum.",
          "تحقق من النقط: يجب أن تكون كل نقطة بين 0 والحد الأقصى.",
        ),
      );
      return;
    }
    setUploadState("saving");
    setUploadError("");
    try {
      await careerApi.confirmSchoolReport(cleaned);
      resetUpload();
      setUploadState("saved");
      setSelectedFile(null);
      setFileName("");
      await onSaved?.();
    } catch (reason) {
      setUploadError(
        reason instanceof Error
          ? reason.message
          : localized(language, "Une erreur est survenue.", "Something went wrong.", "حدث خطأ."),
      );
      setUploadState("review");
    }
  };

  const inReview = uploadState === "review" || uploadState === "saving";

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="overline">
            {localized(language, "Analyse scolaire", "School analysis", "التحليل الدراسي")}
          </p>
          <h1>{localized(language, "Bulletins", "School reports", "كشوف النقط")}</h1>
          <p>
            {localized(
              language,
              "Importe un bulletin et vérifie les notes extraites avant de les enregistrer.",
              "Upload a report and review the extracted grades before saving them.",
              "ارفع كشف النقط وراجع النقط المستخرجة قبل حفظها.",
            )}
          </p>
        </div>
        {!inReview ? (
          <button
            className="primary-button"
            onClick={() => document.getElementById("report-file")?.click()}
            type="button"
          >
            {t.addReport}
          </button>
        ) : null}
      </div>

      {inReview ? (
        <section className="panel report-review" aria-live="polite">
          <header className="design-panel-heading">
            <h2>
              {localized(language, "Vérifier les notes extraites", "Review extracted grades", "مراجعة النقط المستخرجة")}
            </h2>
            <p>
              {localized(
                language,
                "Ces notes ne sont pas encore enregistrées. Modifie, ajoute ou supprime des lignes, puis confirme.",
                "These grades are not saved yet. Edit, add or remove rows, then confirm.",
                "لم تُحفظ هذه النقط بعد. عدّل أو أضف أو احذف الصفوف ثم أكّد.",
              )}
            </p>
          </header>

          <div className="review-table">
            <div className="review-row review-head">
              <span>{localized(language, "Matière", "Subject", "المادة")}</span>
              <span>{localized(language, "Note", "Grade", "النقطة")}</span>
              <span>{localized(language, "Sur", "Out of", "من")}</span>
              <span className="review-actions-col">
                {localized(language, "Actions", "Actions", "إجراءات")}
              </span>
            </div>
            {review.map((row, index) => {
              const willReplace = replaced.has(row.subject.trim().toLowerCase());
              return (
                <div className="review-row" key={index}>
                  <label className="review-cell">
                    <input
                      aria-label={localized(language, "Matière", "Subject", "المادة")}
                      onChange={(e) => updateRow(index, { subject: e.target.value })}
                      placeholder={localized(language, "Matière", "Subject", "المادة")}
                      value={row.subject}
                    />
                    {willReplace ? (
                      <small className="review-replace-badge">
                        {localized(language, "Sera remplacée", "Will be replaced", "سيتم استبدالها")}
                      </small>
                    ) : null}
                  </label>
                  <input
                    aria-label={localized(language, "Note", "Grade", "النقطة")}
                    max={row.maxGrade}
                    min={0}
                    onChange={(e) => updateRow(index, { grade: Number(e.target.value) })}
                    step="0.1"
                    type="number"
                    value={row.grade}
                  />
                  <input
                    aria-label={localized(language, "Note maximale", "Maximum grade", "النقطة القصوى")}
                    min={1}
                    onChange={(e) => updateRow(index, { maxGrade: Number(e.target.value) })}
                    step="1"
                    type="number"
                    value={row.maxGrade}
                  />
                  <button
                    aria-label={localized(language, "Supprimer la ligne", "Remove row", "حذف الصف")}
                    className="review-remove"
                    onClick={() => removeRow(index)}
                    type="button"
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>

          <div className="review-controls">
            <button className="secondary-button" onClick={addRow} type="button">
              + {localized(language, "Ajouter une matière", "Add a subject", "إضافة مادة")}
            </button>
            <div className="review-controls-main">
              <button
                className="secondary-button"
                disabled={uploadState === "saving"}
                onClick={cancelReview}
                type="button"
              >
                {localized(language, "Annuler", "Cancel", "إلغاء")}
              </button>
              <button
                className="primary-button"
                disabled={uploadState === "saving" || review.length === 0}
                onClick={() => void confirmReview()}
                type="button"
              >
                {uploadState === "saving"
                  ? localized(language, "Enregistrement…", "Saving…", "جارٍ الحفظ…")
                  : localized(language, "Confirmer et enregistrer", "Confirm and save", "تأكيد وحفظ")}
              </button>
            </div>
          </div>
          {uploadError ? (
            <p className="review-error" role="alert">
              {uploadError}
            </p>
          ) : null}
        </section>
      ) : null}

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
            <div className="table-row table-head">
              <span>{localized(language, "Matière", "Subject", "المادة")}</span>
              <span>{localized(language, "Résultat", "Result", "النتيجة")}</span>
              <span>{localized(language, "Évolution", "Progress", "التطور")}</span>
            </div>
            {data.subjects.map((subject) => (
              <div className="table-row" key={subject.name}>
                <strong>{subjectLabel(subject.name, language)}</strong>
                <span>{subject.score}/20</span>
                <span className={subject.trend >= 0 ? "positive" : "negative"}>
                  {subject.trend >= 0 ? "+" : ""}
                  {subject.trend} {localized(language, "point", "point", "نقطة")}
                </span>
              </div>
            ))}
          </div>
        </section>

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
              resetUpload();
              setUploadState("idle");
            }}
            type="file"
          />
          <label htmlFor="report-file">
            {fileName
              ? localized(language, "Changer de fichier", "Change file", "تغيير الملف")
              : t.chooseFile}
          </label>
          {fileName && !inReview && (
            <button
              disabled={uploadState === "uploading"}
              onClick={() => void prepareAnalysis()}
              type="button"
            >
              {uploadState === "uploading"
                ? localized(language, "Analyse en cours…", "Analyzing…", "جارٍ التحليل…")
                : localized(language, "Analyser le bulletin", "Analyze report", "تحليل الكشف")}
            </button>
          )}
          <small>
            {localized(
              language,
              "Les notes extraites s’affichent pour vérification avant d’être enregistrées.",
              "Extracted grades are shown for review before they are saved.",
              "تُعرض النقط المستخرجة للمراجعة قبل حفظها.",
            )}
          </small>
          {uploadState === "saved" ? (
            <small className="review-saved" role="status">
              {localized(language, "Notes enregistrées.", "Grades saved.", "تم حفظ النقط.")}
            </small>
          ) : null}
          {uploadError && !inReview ? <small role="alert">{uploadError}</small> : null}
        </aside>
      </div>
    </>
  );
}
