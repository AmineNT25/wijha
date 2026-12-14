"use client";

import React from "react";
import Link from "next/link";
import { LandingContent } from "@/data/landingContent";
import {
  ChildFaceIcon,
  ParentCheckIcon,
  KeyIcon,
  FileTextIcon,
  SparklesIcon,
  CompassIcon,
  PuzzleIcon,
  SlidersIcon,
  CameraIcon,
  SchoolIcon,
  BrainIcon,
  CheckCircleIcon,
  RefreshIcon,
  GraduationCapIcon,
  BriefcaseIcon,
  ArrowRightIcon,
} from "./Icons";

interface SectionProps {
  content: LandingContent;
}

export function SpacesAndFeatures({ content }: SectionProps) {
  const pillarIcons = [
    KeyIcon,
    FileTextIcon,
    SparklesIcon,
    CompassIcon,
    PuzzleIcon,
    SlidersIcon,
  ];

  const toneBadgeClass = {
    lime: "bg-[#C8E028] text-[#0E1E4A]",
    orange: "bg-[#F47920] text-white",
    blue: "bg-[#4E74E8] text-white",
  };

  const journeyIcons = [
    ChildFaceIcon,
    SchoolIcon,
    GraduationCapIcon,
    BriefcaseIcon,
  ];

  const journeyCircleClass = {
    orange: "bg-[#F47920] ring-[#F47920]/30 text-white",
    blue: "bg-[#4E74E8] ring-[#4E74E8]/30 text-white",
    slate: "bg-[#314A96] ring-[#4E74E8]/25 text-white",
  };

  return (
    <>
      {/* Slide 5: Two spaces, one journey (Soft Cream) */}
      <section id="spaces" className="bg-[#F6F7EA] py-16 text-[#0E1E4A] sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-3 flex items-center gap-3">
            <span className="h-[2px] w-7 bg-[#F47920]" />
            <span className="text-xs font-bold tracking-[0.2em] text-[#F47920] uppercase">
              {content.spaces.eyebrow}
            </span>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-[#0E1E4A] sm:text-4xl">
            {content.spaces.title}
          </h2>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            {/* Child Space */}
            <div className="rounded-3xl bg-white p-7 shadow-[0_10px_32px_rgba(14,30,74,0.06)] ring-1 ring-[#0E1E4A]/5 sm:p-9">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F47920] text-white shadow-sm">
                  <ChildFaceIcon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-2xl font-extrabold text-[#0E1E4A]">
                    {content.spaces.child.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#4A5980]">
                    {content.spaces.child.subtitle}
                  </p>
                </div>
              </div>

              <ul className="mt-7 space-y-3.5">
                {content.spaces.child.items.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-[#1F2F5A]">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#F47920]" />
                    <span className="text-[15px] font-medium sm:text-base">{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 border-t border-[#0E1E4A]/10 pt-5">
                <Link
                  href="/spaces?role=child"
                  className="inline-flex items-center gap-2 rounded-full bg-[#0E1E4A] px-5 py-2.5 text-sm font-bold text-[#C8E028] transition-transform hover:scale-105"
                >
                  <span>{content.spaces.child.title}</span>
                  <ArrowRightIcon className="h-4 w-4 rtl:rotate-180" />
                </Link>
              </div>
            </div>

            {/* Parent Space */}
            <div className="rounded-3xl bg-white p-7 shadow-[0_10px_32px_rgba(14,30,74,0.06)] ring-1 ring-[#0E1E4A]/5 sm:p-9">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#4E74E8] text-white shadow-sm">
                  <ParentCheckIcon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-2xl font-extrabold text-[#0E1E4A]">
                    {content.spaces.parent.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#4A5980]">
                    {content.spaces.parent.subtitle}
                  </p>
                </div>
              </div>

              <ul className="mt-7 space-y-3.5">
                {content.spaces.parent.items.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-[#1F2F5A]">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#F47920]" />
                    <span className="text-[15px] font-medium sm:text-base">{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 border-t border-[#0E1E4A]/10 pt-5">
                <Link
                  href="/spaces?role=parent"
                  className="inline-flex items-center gap-2 rounded-full bg-[#4E74E8] px-5 py-2.5 text-sm font-bold text-white transition-transform hover:scale-105"
                >
                  <span>{content.spaces.parent.title}</span>
                  <ArrowRightIcon className="h-4 w-4 rtl:rotate-180" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Slide 6: The six pillars of the app (Dark Navy) */}
      <section id="features" className="bg-navy-radial py-16 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-3 flex items-center gap-3">
            <span className="h-[2px] w-7 bg-[#C8E028]" />
            <span className="text-xs font-bold tracking-[0.2em] text-[#C8E028] uppercase">
              {content.pillars.eyebrow}
            </span>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {content.pillars.title}
          </h2>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {content.pillars.items.map((pillar, idx) => {
              const Icon = pillarIcons[idx % pillarIcons.length];
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-white/10 bg-[#1B2C5C]/75 p-7 transition-all hover:-translate-y-1 hover:border-[#C8E028]/35 hover:bg-[#20336A]"
                >
                  <div
                    className={`mb-5 flex h-11 w-11 items-center justify-center rounded-xl shadow-sm ${toneBadgeClass[pillar.tone]}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-xl font-bold text-white">{pillar.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Slide 7: Results Analysis (Soft Cream) */}
      <section className="bg-[#F6F7EA] py-16 text-[#0E1E4A] sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-3 flex items-center gap-3">
            <span className="h-[2px] w-7 bg-[#F47920]" />
            <span className="text-xs font-bold tracking-[0.2em] text-[#F47920] uppercase">
              {content.resultsAnalysis.eyebrow}
            </span>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-[#0E1E4A] sm:text-4xl">
            {content.resultsAnalysis.title}
          </h2>

          <div className="mt-10 grid items-center gap-6 lg:grid-cols-11">
            {/* Sources */}
            <div className="space-y-4 lg:col-span-3">
              <div className="flex items-center gap-2.5">
                <span className="h-[2px] w-5 bg-[#F47920]" />
                <span className="text-xs font-bold tracking-[0.18em] text-[#F47920] uppercase">
                  {content.resultsAnalysis.sourcesLabel}
                </span>
              </div>

              {content.resultsAnalysis.sources.map((src, idx) => {
                const Icon = idx === 0 ? CameraIcon : SchoolIcon;
                return (
                  <div
                    key={src.title}
                    className="flex items-start gap-3.5 rounded-2xl bg-white p-5 shadow-[0_8px_24px_rgba(14,30,74,0.06)] ring-1 ring-[#0E1E4A]/5"
                  >
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                        src.tone === "orange"
                          ? "bg-[#F47920] text-white"
                          : "bg-[#4E74E8] text-white"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#0E1E4A]">
                        {src.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#4A5980] sm:text-sm">
                        {src.subtitle}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Arrow 1 */}
            <div className="hidden justify-center text-[#F47920] lg:col-span-1 lg:flex">
              <ArrowRightIcon className="h-6 w-6 rtl:rotate-180" />
            </div>

            {/* AI Analysis Navy Card */}
            <div className="rounded-3xl bg-[#0E1E4A] p-7 text-white shadow-xl lg:col-span-3 sm:p-8">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C8E028] text-[#0E1E4A]">
                  <BrainIcon className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-extrabold text-white">
                  {content.resultsAnalysis.aiAnalysis.title}
                </h3>
              </div>

              <ul className="mt-7 space-y-4">
                {content.resultsAnalysis.aiAnalysis.items.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-slate-100">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#F47920]" />
                    <span className="text-sm font-medium sm:text-base">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Arrow 2 */}
            <div className="hidden justify-center text-[#F47920] lg:col-span-1 lg:flex">
              <ArrowRightIcon className="h-6 w-6 rtl:rotate-180" />
            </div>

            {/* Validation White Card */}
            <div className="rounded-3xl bg-white p-7 shadow-[0_8px_28px_rgba(14,30,74,0.06)] ring-1 ring-[#0E1E4A]/5 lg:col-span-3 sm:p-8">
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#F47920] text-white">
                <CheckCircleIcon className="h-5 w-5" />
              </div>
              <h3 className="text-xl font-extrabold text-[#0E1E4A]">
                {content.resultsAnalysis.validation.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#384870] sm:text-[15px]">
                {content.resultsAnalysis.validation.description}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-[#0E1E4A]/10 pt-5 text-sm sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 font-bold text-[#0E1E4A]">
              <RefreshIcon className="h-4 w-4 text-[#F47920]" />
              <span>{content.resultsAnalysis.footerLeft}</span>
            </div>
            <p className="text-[#4A5980]">{content.resultsAnalysis.footerRight}</p>
          </div>
        </div>
      </section>

      {/* Slide 8: The Journey (Dark Navy) */}
      <section id="journey" className="bg-navy-radial-alt py-16 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-3 flex items-center gap-3">
            <span className="h-[2px] w-7 bg-[#C8E028]" />
            <span className="text-xs font-bold tracking-[0.2em] text-[#C8E028] uppercase">
              {content.journey.eyebrow}
            </span>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {content.journey.title}
          </h2>

          <div className="relative mt-12">
            {/* Horizontal connecting bar on large screens */}
            <div className="pointer-events-none absolute top-7 right-16 left-16 hidden h-[2px] bg-white/15 lg:block" />

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {content.journey.stages.map((stage, idx) => {
                const Icon = journeyIcons[idx % journeyIcons.length];
                return (
                  <div key={stage.title} className="relative flex flex-col">
                    <div
                      className={`relative z-10 mb-5 flex h-14 w-14 items-center justify-center rounded-full ring-8 shadow-md ${journeyCircleClass[stage.tone]}`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-xl font-bold text-white">{stage.title}</h3>
                    <div className="mt-4 flex-1 rounded-2xl border border-white/10 bg-[#1B2C5C]/75 p-5">
                      <ul className="space-y-3">
                        {stage.items.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-sm text-slate-200"
                          >
                            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#F47920]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
