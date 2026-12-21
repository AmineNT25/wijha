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
  demoMode?: boolean;
}

export function SchoolPage({ data, language, demoMode = false }: SchoolPageProps) {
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
        {!demoMode ? (
          <button
            className="primary-button"
            onClick={() => document.getElementById("report-file")?.click()}
            type="button"
          >
            {t.addReport}
          </button>
        ) : null}
      </div>
      <div className="school-layout">
        <section className="panel results-panel">
          <div className="section-heading horizontal">
            <div>
              <p className="overline">
                {localized(
                  language,
                  "Trimestre 2 · 2025",
                  "Term 2 · 2025",
                  "الدورة الثانية · 2025",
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

        {demoMode ? (
          <aside className="upload-card">
            <p className="overline">{localized(language, "Démo", "Demo", "عرض تجريبي")}</p>
            <h2>{localized(language, "Bulletin de démonstration", "Sample school report", "كشف نقط تجريبي")}</h2>
            <p>
              {localized(
                language,
                "Les notes affichées sont fictives. L’import de documents est désactivé dans la démo.",
                "Displayed grades are fictional. Document uploads are disabled in the demo.",
                "النقط المعروضة افتراضية. رفع الوثائق معطل في العرض التجريبي.",
              )}
            </p>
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
                "Les notes extraites restent à vérifier et ne sont pas enregistrées.",
                "Extracted grades must be reviewed and are not saved.",
                "يجب مراجعة النقط المستخرجة، وهي غير محفوظة.",
              )}
            </small>
            {uploadError ? <small role="alert">{uploadError}</small> : null}
            {analysis ? (
              <div className="report-analysis" aria-live="polite">
                <strong>
                {localized(
                  language,
                  "Notes extraites · à vérifier",
                  "Extracted grades · review required",
                  "النقط المستخرجة · تتطلب المراجعة",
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
    </>
  );
}
