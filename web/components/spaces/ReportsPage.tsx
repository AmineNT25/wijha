"use client";

import React, { useState } from "react";
import { localized, spaceCopy } from "@/data/spacesCopy";
import type { Language, UserRole } from "@/types/career";

interface ReportsPageProps {
  language: Language;
  role: UserRole;
}

export function ReportsPage({ language, role }: ReportsPageProps) {
  const t = spaceCopy[language];
  const [selectedReport, setSelectedReport] = useState<string | null>(null);

  const reports = [
    {
      title: localized(language, "Rapport mensuel", "Monthly report", "التقرير الشهري"),
      period: localized(language, "Mai 2025", "May 2025", "ماي 2025"),
      description: localized(
        language,
        "Les intérêts scientifiques se confirment et la curiosité reste stable.",
        "Scientific interests are becoming clearer and curiosity remains steady.",
        "تتضح الاهتمامات العلمية ويستمر الفضول المعرفي.",
      ),
    },
    {
      title: localized(
        language,
        "Bilan semestriel",
        "Semester review",
        "الحصيلة النصف سنوية",
      ),
      period: localized(
        language,
        "Janvier — Juin 2025",
        "January — June 2025",
        "يناير — يونيو 2025",
      ),
      description: localized(
        language,
        "Une progression régulière en mathématiques et en sciences.",
        "Steady progress in mathematics and science.",
        "تقدم منتظم في الرياضيات والعلوم.",
      ),
    },
    {
      title: localized(
        language,
        "Synthèse annuelle",
        "Annual summary",
        "الملخص السنوي",
      ),
      period: localized(
        language,
        "Année scolaire 2024–2025",
        "School year 2024–2025",
        "السنة الدراسية 2024–2025",
      ),
      description: localized(
        language,
        "Disponible à la fin du troisième trimestre.",
        "Available at the end of the third term.",
        "متاح في نهاية الدورة الثالثة.",
      ),
    },
  ];

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="overline">
            {role === "parent"
              ? localized(
                  language,
                  "Espace parent",
                  "Parent space",
                  "فضاء ولي الأمر",
                )
              : localized(language, "Mon évolution", "My progress", "تطوري")}
          </p>
          <h1>{t.reportTitle}</h1>
          <p>{t.reportHint}</p>
        </div>
        <button
          className="primary-button"
          onClick={() => setSelectedReport(reports[0].title)}
          type="button"
        >
          {localized(
            language,
            "Générer une synthèse",
            "Generate summary",
            "إنشاء ملخص",
          )}
        </button>
      </div>

      <div className="report-grid">
        {reports.map((report, index) => (
          <article className="report-card" key={report.title}>
            <span>0{index + 1}</span>
            <p className="overline">{report.period}</p>
            <h2>{report.title}</h2>
            <p>{report.description}</p>
            <button
              disabled={index === 2}
              onClick={() => setSelectedReport(report.title)}
              type="button"
            >
              {index === 2
                ? localized(
                    language,
                    "Bientôt disponible",
                    "Coming soon",
                    "متاح قريباً",
                  )
                : localized(
                    language,
                    "Consulter le rapport",
                    "View report",
                    "عرض التقرير",
                  )}
            </button>
          </article>
        ))}
      </div>

      {selectedReport && (
        <div
          className="panel"
          style={{ marginTop: "18px" }}
          role="status"
          aria-live="polite"
        >
          <div className="section-heading horizontal">
            <div>
              <p className="overline">
                {role === "parent"
                  ? localized(
                      language,
                      "Synthèse autorisée · Parent",
                      "Authorized summary · Parent",
                      "ملخص مصرح به · ولي الأمر",
                    )
                  : localized(
                      language,
                      "Aperçu du rapport",
                      "Report preview",
                      "معاينة التقرير",
                    )}
              </p>
              <h2>{selectedReport}</h2>
              <span>
                {localized(
                  language,
                  "Moyenne 15.8/20 · Points forts en Mathématiques et Sciences · 3 pistes métiers actives.",
                  "15.8/20 average · Strengths in Mathematics and Science · 3 active career leads.",
                  "المعدل 15.8/20 · نقاط قوة في الرياضيات والعلوم · 3 مسارات مهنية مقترحة.",
                )}
              </span>
            </div>
            <button
              className="text-button"
              onClick={() => setSelectedReport(null)}
              type="button"
            >
              {localized(language, "Fermer", "Close", "إغلاق")}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
