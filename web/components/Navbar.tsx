"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { LandingContent, Language } from "@/data/landingContent";

type ThemeMode = "light" | "dark";

interface NavbarProps {
  content: LandingContent;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
}

export function Navbar({
  content,
  language,
  onChangeLanguage,
  theme,
  onChangeTheme,
}: NavbarProps) {
  const langOptions: { code: Language; label: string }[] = [
    { code: "en", label: "EN" },
    { code: "fr", label: "FR" },
    { code: "ar", label: "العربية" },
  ];
  const nextTheme = theme === "dark" ? "light" : "dark";
  const themeLabel = {
    en: { light: "Light mode", dark: "Dark mode" },
    fr: { light: "Mode clair", dark: "Mode sombre" },
    ar: { light: "الوضع الفاتح", dark: "الوضع الداكن" },
  }[language][nextTheme];

  return (
    <header
      className={`sticky top-0 z-50 border-b backdrop-blur-md ${
        theme === "dark"
          ? "border-white/10 bg-[#0A1638]/90"
          : "border-slate-900/10 bg-white/90"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3.5 sm:gap-4 sm:px-8">
        <a href="#top" className="flex items-center gap-3 group">
          <div className="overflow-hidden rounded-lg bg-[#C8E028] px-1.5 py-0.5 shadow-sm transition-transform group-hover:scale-105">
            <Image
              src="/wijha-logo.jpg"
              alt="WIJHA"
              width={86}
              height={36}
              className="h-7 w-auto object-contain"
              priority
            />
          </div>
          <span
            className={`hidden text-sm font-semibold tracking-wide sm:inline-block ${
              theme === "dark" ? "text-white/90" : "text-[#142957]"
            }`}
          >
            {content.nav.brandSubtitle}
          </span>
        </a>

        <div className="flex items-center gap-2 sm:gap-3">
          <div
            aria-label={
              language === "ar"
                ? "اختيار اللغة"
                : language === "fr"
                  ? "Choix de la langue"
                  : "Language selector"
            }
            className={`flex items-center rounded-full border p-1 ${
              theme === "dark"
                ? "border-white/15 bg-white/5"
                : "border-slate-900/10 bg-slate-900/5"
            }`}
            role="group"
          >
            {langOptions.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onChangeLanguage(opt.code)}
                className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                  language === opt.code
                    ? "bg-[#C8E028] text-[#0E1E4A] shadow-sm"
                    : theme === "dark"
                      ? "text-slate-200 hover:text-white"
                      : "text-slate-600 hover:text-[#142957]"
                }`}
              >
                {opt.code === "ar" ? (
                  <>
                    <span className="hidden sm:inline">{opt.label}</span>
                    <span className="sm:hidden">AR</span>
                  </>
                ) : (
                  opt.label
                )}
              </button>
            ))}
          </div>

          <button
            aria-label={themeLabel}
            title={themeLabel}
            className={`rounded-full border px-3 py-2 text-xs font-semibold transition-colors ${
              theme === "dark"
                ? "border-white/15 text-slate-200 hover:bg-white/10"
                : "border-slate-900/10 text-[#142957] hover:bg-slate-900/5"
            }`}
            onClick={() => onChangeTheme(nextTheme)}
            type="button"
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
              viewBox="0 0 24 24"
            >
              {theme === "dark" ? (
                <>
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
                </>
              ) : (
                <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />
              )}
            </svg>
          </button>

          <Link
            href="/sign-up"
            className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-2 text-xs font-bold transition-colors sm:px-4 ${
              theme === "dark"
                ? "border-[#C8E028] text-[#C8E028] hover:bg-[#C8E028]/10"
                : "border-[#142957]/35 text-[#142957] hover:bg-slate-900/5"
            }`}
          >
            {content.nav.ctaGetStarted}
          </Link>

          <Link
            href="/sign-in"
            className={`hidden whitespace-nowrap px-2 py-2 text-xs font-semibold sm:inline-flex ${
              theme === "dark"
                ? "text-slate-200 hover:text-white"
                : "text-[#142957] hover:text-[#4862a0]"
            }`}
          >
            {content.nav.ctaSignIn}
          </Link>

          <Link
            href="/sign-up"
            className="hidden whitespace-nowrap rounded-full bg-[#C8E028] px-3 py-2 text-xs font-bold text-[#0E1E4A] shadow-sm transition-colors hover:bg-[#d6ec3b] sm:inline-flex sm:px-4"
          >
            {content.nav.ctaSignUp}
          </Link>

          <Link
            href="/spaces"
            className="hidden shrink-0 whitespace-nowrap rounded-full bg-[#C8E028] px-4 py-2 text-xs font-bold text-[#0E1E4A] shadow-md transition-transform hover:scale-105 hover:bg-[#d6ec3b] sm:inline-flex"
          >
            {content.nav.ctaPrimary}
          </Link>
        </div>
      </div>
    </header>
  );
}
