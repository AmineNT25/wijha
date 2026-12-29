"use client";

import React, { useState } from "react";
import { localized, spaceCopy, subjectLabel } from "@/data/spacesCopy";
import { careerApi } from "@/services/careerApi";
import type {
  DashboardData,
  Language,
  SchoolReportAnalysis,
} from "@/types/career";

interface SchoolPageProps {
  data: DashboardData;
  language: Language;
  onSaved?: () => void | Promise<void>;
}

export function SchoolPage({ data, language, onSaved }: SchoolPageProps) {
  const t = spaceCopy[language];
  const [fileName, setFileName] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<SchoolReportAnalysis | null>(null);
  const [uploadError, setUploadError] = useState("");
  const [uploadState, setUploadState] = useState<"idle" | "uploading" | "ready">(
    "idle",
  );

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
            {localized(
              language,
              "Importe un bulletin et vérifie les notes extraites avant de les utiliser.",
              "Upload a report and review extracted grades before using them.",
              "ارفع كشف النقط وراجع النقط المستخرجة قبل استخدامها.",
            )}
          </p>
        </div>
        <button
          className="primary-button"
          onClick={() => document.getElementById("report-file")?.click()}
          type="button"
        >
          {t.addReport}
        </button>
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
            <div className="table-row table-head">
              <span>{localized(language, "Matière", "Subject", "المادة")}</span>
              <span>{localized(language, "Résultat", "Result", "النتيجة")}</span>
              <span>
                {localized(language, "Évolution", "Progress", "التطور")}
              </span>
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
      </div>
    </>
  );
}
