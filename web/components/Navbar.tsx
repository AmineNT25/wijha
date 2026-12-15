"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { LandingContent, Language } from "@/data/landingContent";

interface NavbarProps {
  content: LandingContent;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
}

export function Navbar({ content, language, onChangeLanguage }: NavbarProps) {
  const langOptions: { code: Language; label: string }[] = [
    { code: "en", label: "EN" },
    { code: "fr", label: "FR" },
    { code: "ar", label: "العربية" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0A1638]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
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
          <span className="hidden text-sm font-semibold tracking-wide text-white/90 sm:inline-block">
            {content.nav.brandSubtitle}
          </span>
        </a>

        <div className="flex items-center gap-3">
          <div
            role="group"
            aria-label="Language selector"
            className="flex items-center rounded-full border border-white/15 bg-white/5 p-1"
          >
            {langOptions.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onChangeLanguage(opt.code)}
                className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                  language === opt.code
                    ? "bg-[#C8E028] text-[#0E1E4A] shadow-sm"
                    : "text-slate-200 hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <Link
            href="/spaces"
            className="inline-flex rounded-full bg-[#C8E028] px-4 py-2 text-xs font-bold text-[#0E1E4A] shadow-md transition-transform hover:scale-105 hover:bg-[#d6ec3b]"
          >
            {content.nav.ctaPrimary}
          </Link>
        </div>
      </div>
    </header>
  );
}
