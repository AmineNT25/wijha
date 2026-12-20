"use client";

import Image from "next/image";
import Link from "next/link";
import { LandingContent } from "@/data/landingContent";
import { ArrowRightIcon } from "./Icons";

type ThemeMode = "light" | "dark";

interface SectionProps {
  content: LandingContent;
  theme: ThemeMode;
}

export function HeroAndProblem({ content, theme }: SectionProps) {
  const isDark = theme === "dark";

  return (
    <section
      id="top"
      className={`relative box-border flex min-h-[calc(100svh-4rem)] items-center overflow-hidden py-16 sm:py-24 lg:py-28 ${
        isDark ? "bg-navy-radial text-white" : "bg-[#F3F4F8] text-[#142957]"
      }`}
    >
      <div
        className={`pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-[3rem] blur-[1px] ${
          isDark ? "bg-[#1D3578]/50" : "bg-[#dce4ef]"
        }`}
      />
      <div
        className={`pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full ${
          isDark ? "bg-[#243060]/50" : "bg-[#e6ebf2]"
        }`}
      />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl lg:text-[4rem] lg:leading-[1.05]">
            {content.hero.titleLine1}{" "}
            <span className="block text-[#C8E028]">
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

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/spaces"
              className="inline-flex items-center gap-2 rounded-full bg-[#C8E028] px-6 py-3.5 text-sm font-bold text-[#0E1E4A] shadow-lg shadow-[#C8E028]/15 transition-all hover:-translate-y-0.5 hover:bg-[#d7ee38]"
            >
              <span>{content.hero.ctaExplore}</span>
              <ArrowRightIcon className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="mx-auto max-w-xl rounded-3xl bg-[#C8E028] p-4 shadow-2xl shadow-black/40 ring-1 ring-white/20 sm:p-7">
            <div className="overflow-hidden rounded-2xl bg-[#C8E028]">
              <Image
                src="/wijha-logo.jpg"
                alt={content.hero.logoAlt}
                width={1200}
                height={620}
                className="h-auto w-full object-contain"
                priority
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
