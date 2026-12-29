"use client";

import Link from "next/link";
import { LandingContent, Language } from "@/data/landingContent";
import { ArrowRightIcon } from "./Icons";

type ThemeMode = "light" | "dark";

interface SectionProps {
  content: LandingContent;
  language: Language;
  theme: ThemeMode;
}

const recommendations = {
  en: {
    title: "Best matches",
    subtitle: "Preview for a final-year student",
    example: "Example",
    careers: ["Software engineer", "Data scientist", "Architect", "Doctor"],
    cta: "Explore careers",
  },
  fr: {
    title: "Meilleures compatibilités",
    subtitle: "Aperçu pour un élève de terminale",
    example: "Exemple",
    careers: ["Ingénieur logiciel", "Data scientist", "Architecte", "Médecin"],
    cta: "Explorer les carrières",
  },
  ar: {
    title: "أفضل المهن توافقاً",
    subtitle: "معاينة لتلميذ في السنة النهائية",
    example: "مثال",
    careers: ["مهندس برمجيات", "عالم بيانات", "مهندس معماري", "طبيب"],
    cta: "استكشف المهن",
  },
};

const matchScores = [92, 88, 74, 61];

export function HeroAndProblem({ content, language, theme }: SectionProps) {
  const isDark = theme === "dark";
  const matchCopy = recommendations[language];

  return (
    <section
      id="top"
      className={`relative box-border flex min-h-[calc(100svh-4rem)] items-center overflow-hidden py-14 sm:py-20 ${
        isDark ? "bg-navy-radial text-white" : "bg-[#F3F4F8] text-[#142957]"
      }`}
    >
      <div
        className={`pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-[4rem] ${
          isDark ? "bg-[#1D3578]/35" : "bg-[#dce4ef]"
        }`}
      />
      <div
        className={`pointer-events-none absolute -top-28 -right-20 h-80 w-80 rounded-full ${
          isDark ? "bg-[#243060]/35" : "bg-[#e6ebf2]"
        }`}
      />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div>
          <p className="mb-5 text-lg font-extrabold tracking-[0.12em] text-[#C8E028]">
            WIJHA
          </p>
          <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl lg:text-[4rem]">
            {content.hero.titleLine1}{" "}
            <span className="text-[#C8E028]">
              {content.hero.titleHighlight}
            </span>
          </h1>
          <p
            className={`mt-6 max-w-xl text-lg leading-relaxed sm:text-xl ${
              isDark ? "text-slate-200" : "text-slate-600"
            }`}
          >
            {content.hero.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-2 rounded-md bg-[#C8E028] px-5 py-3 text-sm font-bold text-[#0E1E4A] transition-colors hover:bg-[#d7ee38]"
            >
              <span>{content.hero.ctaGetStarted}</span>
              <ArrowRightIcon className="h-4 w-4 rtl:rotate-180" />
            </Link>
            <Link
              href="/spaces"
              className={`inline-flex items-center gap-2 rounded-md border px-5 py-3 text-sm font-semibold transition-colors ${
                isDark
                  ? "border-white/30 text-white hover:bg-white/10"
                  : "border-[#142957]/25 text-[#142957] hover:bg-black/5"
              }`}
            >
              <span>{content.hero.ctaExplore}</span>
              <ArrowRightIcon className="h-4 w-4 rtl:rotate-180" />
            </Link>
            <Link
              href="/spaces?page=careers"
              className={`inline-flex items-center gap-2 rounded-md border px-5 py-3 text-sm font-semibold transition-colors ${
                isDark
                  ? "border-white/30 text-white hover:bg-white/10"
                  : "border-[#142957]/25 text-[#142957] hover:bg-black/5"
              }`}
            >
              {content.hero.ctaSpaces}
            </Link>
          </div>
        </div>

        <div className="mx-auto w-full max-w-lg">
          <div
            className={`rounded-xl border p-6 shadow-xl sm:p-8 ${
              isDark
                ? "border-white/10 bg-white text-[#142957]"
                : "border-[#dfe5e9] bg-white text-[#142957]"
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold">{matchCopy.title}</h2>
              <span className="rounded-full bg-[#C8E028] px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-[#0E1E4A]">
                {matchCopy.example}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">{matchCopy.subtitle}</p>
            <div className="mt-6 grid gap-5">
              {matchCopy.careers.map((career, index) => (
                <div key={career}>
                  <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                    <span className="font-semibold">{career}</span>
                    <strong>{matchScores[index]}%</strong>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <span
                      className="block h-full rounded-full bg-[#0E1E4A]"
                      style={{ width: `${matchScores[index]}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <Link
              href="/spaces?page=careers"
              className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#142957]"
            >
              {matchCopy.cta}
              <ArrowRightIcon className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
