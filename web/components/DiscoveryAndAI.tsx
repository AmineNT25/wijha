"use client";

import React from "react";
import Link from "next/link";
import { LandingContent } from "@/data/landingContent";
import {
  SparklesIcon,
  SearchIcon,
  RefreshIcon,
  CpuIcon,
  ScanIcon,
  TrendingUpIcon,
  HeartHandshakeIcon,
  UsersIcon,
  CompassIcon,
  ChildFaceIcon,
  GamepadIcon,
  SlidersIcon,
  BarChartIcon,
  CalendarIcon,
  ArrowRightIcon,
} from "./Icons";

interface SectionProps {
  content: LandingContent;
}

export function DiscoveryAndAI({ content }: SectionProps) {
  const leftAiIcons = [
    ScanIcon,
    TrendingUpIcon,
    HeartHandshakeIcon,
    UsersIcon,
  ];
  const rightAiIcons = [
    CompassIcon,
    ChildFaceIcon,
    GamepadIcon,
    SlidersIcon,
  ];

  return (
    <>
      {/* Slide 9: Guidance and Discovery (Soft Cream) */}
      <section className="bg-[#F6F7EA] py-16 text-[#0E1E4A] sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-3 flex items-center gap-3">
            <span className="h-[2px] w-7 bg-[#F47920]" />
            <span className="text-xs font-bold tracking-[0.2em] text-[#F47920] uppercase">
              {content.discovery.eyebrow}
            </span>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-[#0E1E4A] sm:text-4xl">
            {content.discovery.title}
          </h2>

          <div className="mt-10 grid items-stretch gap-6 lg:grid-cols-12">
            {/* Left column: Two ways to discover */}
            <div className="flex flex-col justify-center gap-4 lg:col-span-4">
              <div className="flex items-center gap-2.5">
                <span className="h-[2px] w-5 bg-[#F47920]" />
                <span className="text-xs font-bold tracking-[0.18em] text-[#F47920] uppercase">
                  {content.discovery.waysLabel}
                </span>
              </div>

              {content.discovery.ways.map((way, idx) => {
                const Icon = idx === 0 ? SparklesIcon : SearchIcon;
                return (
                  <div
                    key={way.title}
                    className="flex items-start gap-4 rounded-2xl bg-white p-6 shadow-[0_8px_24px_rgba(14,30,74,0.06)] ring-1 ring-[#0E1E4A]/5"
                  >
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white ${
                        way.tone === "orange" ? "bg-[#F47920]" : "bg-[#4E74E8]"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[#0E1E4A]">
                        {way.title}
                      </h3>
                      <p className="mt-1 text-sm text-[#4A5980]">
                        {way.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Center column: Deep Navy career profile card */}
            <div className="rounded-3xl bg-[#0E1E4A] p-7 text-white shadow-xl lg:col-span-4 sm:p-8">
              <h3 className="text-xl font-extrabold text-[#C8E028]">
                {content.discovery.profileCard.title}
              </h3>
              <ul className="mt-6 space-y-4">
                {content.discovery.profileCard.items.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-slate-100">
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#F47920]" />
                    <span className="text-sm font-medium sm:text-base">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right column: White activities card */}
            <div className="rounded-3xl bg-white p-7 shadow-[0_8px_28px_rgba(14,30,74,0.06)] ring-1 ring-[#0E1E4A]/5 lg:col-span-4 sm:p-8">
              <h3 className="text-xl font-extrabold text-[#0E1E4A]">
                {content.discovery.activitiesCard.title}
              </h3>
              <ul className="mt-6 space-y-4">
                {content.discovery.activitiesCard.items.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[#1F2F5A]">
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#F47920]" />
                    <span className="text-sm font-medium sm:text-base">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-7 text-sm font-bold text-[#0E1E4A] sm:text-base">
            {content.discovery.caption}
          </p>
        </div>
      </section>

      {/* Slide 10: How It Works — 10-step loop (Dark Navy) */}
      <section id="how-it-works" className="bg-navy-radial py-16 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-3 flex items-center gap-3">
            <span className="h-[2px] w-7 bg-[#C8E028]" />
            <span className="text-xs font-bold tracking-[0.2em] text-[#C8E028] uppercase">
              {content.howItWorks.eyebrow}
            </span>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {content.howItWorks.title}
          </h2>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {content.howItWorks.steps.map((step, idx) => (
              <div key={step} className="relative flex items-center">
                <div className="flex h-full w-full flex-col justify-between rounded-2xl border border-white/10 bg-[#1B2C5C]/80 p-5 transition-colors hover:border-[#C8E028]/40">
                  <span className="mb-4 flex h-8 w-8 items-center justify-center rounded-full bg-[#F47920] text-sm font-bold text-white shadow-sm">
                    {idx + 1}
                  </span>
                  <p className="text-sm font-bold leading-snug text-white sm:text-[15px]">
                    {step}
                  </p>
                </div>
                {idx % 5 !== 4 && (
                  <div className="hidden pl-1.5 text-[#C8E028] lg:block rtl:rotate-180">
                    <ArrowRightIcon className="h-4 w-4" />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-7 flex items-center gap-2.5 text-sm font-medium text-slate-200">
            <RefreshIcon className="h-4 w-4 shrink-0 text-[#C8E028]" />
            <span>{content.howItWorks.caption}</span>
          </div>
        </div>
      </section>

      {/* Slide 11: Artificial Intelligence — Modular AI (Soft Cream) */}
      <section id="ai" className="bg-[#F6F7EA] py-16 text-[#0E1E4A] sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-3 flex items-center gap-3">
            <span className="h-[2px] w-7 bg-[#F47920]" />
            <span className="text-xs font-bold tracking-[0.2em] text-[#F47920] uppercase">
              {content.aiSection.eyebrow}
            </span>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-[#0E1E4A] sm:text-4xl">
            {content.aiSection.title}
          </h2>

          <div className="mt-10 grid items-center gap-8 lg:grid-cols-12">
            {/* Left 4 modules */}
            <div className="space-y-4 lg:col-span-4">
              {content.aiSection.leftItems.map((item, idx) => {
                const Icon = leftAiIcons[idx % leftAiIcons.length];
                const isOrange = idx % 2 === 1;
                return (
                  <div
                    key={item}
                    className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-[0_6px_22px_rgba(14,30,74,0.05)] ring-1 ring-[#0E1E4A]/5"
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        isOrange
                          ? "bg-[#F47920] text-white"
                          : "bg-[#0E1E4A] text-[#C8E028]"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-sm font-semibold text-[#0E1E4A] sm:text-base">
                      {item}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Center Modular AI Orb */}
            <div className="flex flex-col items-center text-center lg:col-span-4">
              <div className="flex h-56 w-56 items-center justify-center rounded-full bg-[#E6E9DF] p-5 shadow-inner sm:h-64 sm:w-64">
                <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-gradient-to-br from-[#23418F] to-[#0E1E4A] p-6 text-white shadow-xl">
                  <CpuIcon className="mb-3 h-10 w-10 text-[#C8E028]" />
                  <span className="text-xl font-extrabold tracking-tight">
                    {content.aiSection.centerTitle}
                  </span>
                </div>
              </div>
              <p className="mt-4 max-w-xs text-sm font-medium text-[#4A5980]">
                {content.aiSection.centerSubtitle}
              </p>
            </div>

            {/* Right 4 modules */}
            <div className="space-y-4 lg:col-span-4">
              {content.aiSection.rightItems.map((item, idx) => {
                const Icon = rightAiIcons[idx % rightAiIcons.length];
                const isOrange = idx % 2 === 1;
                return (
                  <div
                    key={item}
                    className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-[0_6px_22px_rgba(14,30,74,0.05)] ring-1 ring-[#0E1E4A]/5"
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        isOrange
                          ? "bg-[#F47920] text-white"
                          : "bg-[#0E1E4A] text-[#C8E028]"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-sm font-semibold text-[#0E1E4A] sm:text-base">
                      {item}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="mt-8 text-xs font-medium text-[#4A5980] sm:text-sm">
            {content.aiSection.note}
          </p>
        </div>
      </section>

      {/* Slide 12: Compact Dashboards & Reports Summary (Dark Navy) */}
      <section className="bg-navy-radial-alt py-12 text-white sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 flex items-center gap-3">
                <span className="h-[2px] w-7 bg-[#C8E028]" />
                <span className="text-xs font-bold tracking-[0.2em] text-[#C8E028] uppercase">
                  {content.tracking.eyebrow}
                </span>
              </div>
              <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                {content.tracking.title}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-[#F47920]" />
              {content.tracking.reports.types.map((type) => (
                <span
                  key={type}
                  className="rounded-full bg-[#C8E028] px-3.5 py-1 text-xs font-bold text-[#0E1E4A]"
                >
                  {type}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-7 grid gap-5 md:grid-cols-2">
            <Link
              href="/spaces?role=child"
              className="group flex items-center justify-between gap-5 rounded-2xl border border-white/10 bg-[#1B2C5C]/75 p-5 transition-all hover:border-[#C8E028]/50 hover:bg-[#20336A]"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#C8E028] text-[#0E1E4A]">
                  <BarChartIcon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white group-hover:text-[#C8E028]">
                    {content.tracking.childDashboard.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-300">
                    {content.tracking.childDashboard.description}
                  </p>
                </div>
              </div>
              <ArrowRightIcon className="h-5 w-5 shrink-0 text-[#C8E028] transition-transform group-hover:translate-x-1 rtl:rotate-180" />
            </Link>

            <Link
              href="/spaces?role=parent"
              className="group flex items-center justify-between gap-5 rounded-2xl border border-white/10 bg-[#1B2C5C]/75 p-5 transition-all hover:border-[#4E74E8]/60 hover:bg-[#20336A]"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#4E74E8] text-white">
                  <UsersIcon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white group-hover:text-[#9BB5FF]">
                    {content.tracking.parentDashboard.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-300">
                    {content.tracking.parentDashboard.description}
                  </p>
                </div>
              </div>
              <ArrowRightIcon className="h-5 w-5 shrink-0 text-[#7595F5] transition-transform group-hover:translate-x-1 rtl:rotate-180" />
            </Link>
          </div>

          <div className="mt-5 flex flex-wrap gap-3 text-xs text-slate-200 sm:text-sm">
            {content.tracking.bottomCards.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#1B2C5C]/55 px-4 py-1.5"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#C8E028]" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
