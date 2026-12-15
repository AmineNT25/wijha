"use client";

import React, { useState } from "react";
import { localized, spaceCopy, subjectLabel } from "@/data/spacesCopy";
import { careerApi } from "@/services/careerApi";
import type { DashboardData, Language } from "@/types/career";

interface SchoolPageProps {
  data: DashboardData;
  language: Language;
}

export function SchoolPage({ data, language }: SchoolPageProps) {
  const t = spaceCopy[language];
  const [fileName, setFileName] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadState, setUploadState] = useState<"idle" | "uploading" | "ready">(
    "idle",
  );

  const prepareAnalysis = async () => {
    if (!selectedFile) return;
    setUploadState("uploading");
    await careerApi.uploadSchoolReport(selectedFile);
    setUploadState("ready");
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
          <h1>{t.schoolTitle}</h1>
          <p>{t.schoolHint}</p>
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

        <aside className="upload-card">
          <p className="overline">
            {localized(language, "Nouveau document", "New document", "وثيقة جديدة")}
          </p>
          <h2>{t.uploadTitle}</h2>
          <p>{fileName || t.uploadHint}</p>
          <input
            accept=".pdf,.jpg,.jpeg,.png"
            id="report-file"
            onChange={(event) => {
              const file = event.target.files?.[0] ?? null;
              setSelectedFile(file);
              setFileName(file?.name ?? "");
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
                      "Analyse programmée",
                      "Analysis scheduled",
                      "تمت برمجة التحليل",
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
              "Le document sera vérifié avant toute analyse.",
              "The document will be checked before analysis.",
              "سيتم التحقق من الوثيقة قبل تحليلها.",
            )}
          </small>
        </aside>
      </div>
    </>
  );
}
