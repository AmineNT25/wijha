"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { LandingContent, Language } from "@/data/landingContent";
import {
  LanguagesIcon,
  SmartphoneIcon,
  MessageSquareIcon,
  GlobeIcon,
  MonitorIcon,
  MicIcon,
  GamepadIcon,
  PaletteIcon,
  ShieldCheckIcon,
  LockIcon,
  ParentCheckIcon,
  EyeOffIcon,
  HandshakeIcon,
  DatabaseBackupIcon,
  DownloadIcon,
  TrashIcon,
  MapPinIcon,
  RocketIcon,
} from "./Icons";

interface AccessibilityAndFooterProps {
  content: LandingContent;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
}

const ACCENT_PRESETS = [
  { id: "lime", label: "WIJHA Lime", hex: "#C8E028" },
  { id: "orange", label: "Sunset Orange", hex: "#F47920" },
  { id: "blue", label: "Atlas Blue", hex: "#4E74E8" },
];

export function AccessibilityAndFooter({
  content,
  language,
  onChangeLanguage,
}: AccessibilityAndFooterProps) {
  const [selectedAccent, setSelectedAccent] = useState(ACCENT_PRESETS[0].hex);

  const languageItems: { code: Language; label: string }[] = [
    { code: "fr", label: "Français" },
    { code: "ar", label: "العربية" },
    { code: "en", label: "English" },
  ];

  const platformIcons = [MonitorIcon, SmartphoneIcon, SmartphoneIcon];
  const modeIcons = [MessageSquareIcon, MicIcon, GamepadIcon];

  const securityIcons = [
    ShieldCheckIcon,
    LockIcon,
    ParentCheckIcon,
    EyeOffIcon,
    HandshakeIcon,
    DatabaseBackupIcon,
    DownloadIcon,
    TrashIcon,
  ];

  return (
    <>
      {/* Slide 13: Accessibility (Soft Cream) */}
      <section className="bg-[#F6F7EA] py-16 text-[#0E1E4A] sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-3 flex items-center gap-3">
            <span className="h-[2px] w-7 bg-[#F47920]" />
            <span className="text-xs font-bold tracking-[0.2em] text-[#F47920] uppercase">
              {content.accessibility.eyebrow}
            </span>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-[#0E1E4A] sm:text-4xl">
            {content.accessibility.title}
          </h2>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {/* Languages */}
            <div>
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0E1E4A] text-white">
                  <LanguagesIcon className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-extrabold text-[#0E1E4A]">
                  {content.accessibility.languagesTitle}
                </h3>
              </div>
              <div className="space-y-3">
                {languageItems.map((item) => {
                  const active = language === item.code;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => onChangeLanguage(item.code)}
                      className={`flex w-full items-center justify-between rounded-2xl bg-white px-5 py-4 text-start shadow-[0_6px_20px_rgba(14,30,74,0.05)] transition-all cursor-pointer ${
                        active
                          ? "ring-2 ring-[#F47920]"
                          : "ring-1 ring-[#0E1E4A]/5 hover:ring-[#0E1E4A]/20"
                      }`}
                    >
                      <span className="flex items-center gap-3.5">
                        <GlobeIcon className="h-5 w-5 text-[#F47920]" />
                        <span className="text-base font-bold text-[#0E1E4A]">
                          {item.label}
                        </span>
                      </span>
                      {active && (
                        <span className="h-2.5 w-2.5 rounded-full bg-[#C8E028] ring-2 ring-[#0E1E4A]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Platforms */}
            <div>
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F47920] text-white">
                  <SmartphoneIcon className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-extrabold text-[#0E1E4A]">
                  {content.accessibility.platformsTitle}
                </h3>
              </div>
              <div className="space-y-3">
                {content.accessibility.platforms.map((platform, idx) => {
                  const Icon = platformIcons[idx % platformIcons.length];
                  return (
                    <div
                      key={platform}
                      className="flex items-center gap-3.5 rounded-2xl bg-white px-5 py-4 shadow-[0_6px_20px_rgba(14,30,74,0.05)] ring-1 ring-[#0E1E4A]/5"
                    >
                      <Icon className="h-5 w-5 text-[#F47920]" />
                      <span className="text-base font-bold text-[#0E1E4A]">
                        {platform}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Interaction modes */}
            <div>
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#4E74E8] text-white">
                  <MessageSquareIcon className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-extrabold text-[#0E1E4A]">
                  {content.accessibility.modesTitle}
                </h3>
              </div>
              <div className="space-y-3">
                {content.accessibility.modes.map((mode, idx) => {
                  const Icon = modeIcons[idx % modeIcons.length];
                  return (
                    <div
                      key={mode}
                      className="flex items-center gap-3.5 rounded-2xl bg-white px-5 py-4 shadow-[0_6px_20px_rgba(14,30,74,0.05)] ring-1 ring-[#0E1E4A]/5"
                    >
                      <Icon className="h-5 w-5 text-[#F47920]" />
                      <span className="text-base font-bold text-[#0E1E4A]">
                        {mode}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white/70 px-5 py-4 ring-1 ring-[#0E1E4A]/10">
            <div className="flex items-center gap-2.5 text-sm font-medium text-[#2C3A5E]">
              <PaletteIcon className="h-5 w-5 shrink-0 text-[#F47920]" />
              <span>{content.accessibility.footerNote}</span>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="text-xs font-semibold text-[#4A5980]">
                {content.accessibility.accentLabel}
              </span>
              {ACCENT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  aria-label={preset.label}
                  onClick={() => setSelectedAccent(preset.hex)}
                  style={{ backgroundColor: preset.hex }}
                  className={`h-6 w-6 rounded-full transition-transform cursor-pointer ${
                    selectedAccent === preset.hex
                      ? "scale-110 ring-2 ring-[#0E1E4A] ring-offset-2"
                      : "opacity-80 hover:opacity-100"
                  }`}
                />
              ))}
              <span
                className="inline-block h-3 w-8 rounded-full transition-colors"
                style={{ backgroundColor: selectedAccent }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Slide 14: Security (Dark Navy) */}
      <section id="security" className="bg-navy-radial py-16 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-3 flex items-center gap-3">
            <span className="h-[2px] w-7 bg-[#C8E028]" />
            <span className="text-xs font-bold tracking-[0.2em] text-[#C8E028] uppercase">
              {content.security.eyebrow}
            </span>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {content.security.title}
          </h2>

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {content.security.items.map((item, idx) => {
              const Icon = securityIcons[idx % securityIcons.length];
              const isLeftColumnStyle = idx % 2 === 0;
              return (
                <div
                  key={item}
                  className="flex items-center gap-4 rounded-2xl border border-white/10 bg-[#1B2C5C]/80 px-5 py-4"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      isLeftColumnStyle
                        ? "bg-[#C8E028] text-[#0E1E4A]"
                        : "bg-[#F47920] text-white"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-medium text-slate-100 sm:text-base">
                    {item}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Full-width Electric Lime highlight banner */}
          <div className="mt-6 flex items-center gap-3.5 rounded-2xl bg-[#C8E028] px-6 py-4 text-[#0E1E4A] shadow-lg">
            <ShieldCheckIcon className="h-6 w-6 shrink-0" />
            <p className="text-sm font-bold sm:text-base">
              {content.security.banner}
            </p>
          </div>
        </div>
      </section>

      {/* Slide 15: Scope and Future (Full Electric Lime) */}
      <section className="bg-[#C8E028] py-16 text-[#0E1E4A] sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-3 flex items-center gap-3">
            <span className="h-[2px] w-7 bg-[#F47920]" />
            <span className="text-xs font-bold tracking-[0.2em] text-[#0E1E4A] uppercase">
              {content.scope.eyebrow}
            </span>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-[#0E1E4A] sm:text-4xl">
            {content.scope.title}
          </h2>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            {/* Pale Lime Card: Starting point: Morocco */}
            <div className="flex flex-col justify-between rounded-3xl bg-[#DCEB75] p-7 shadow-sm ring-1 ring-[#0E1E4A]/5 sm:p-9">
              <div>
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F47920] text-white">
                    <MapPinIcon className="h-5 w-5" />
                  </div>
                  <h3 className="text-2xl font-extrabold text-[#0E1E4A]">
                    {content.scope.moroccoTitle}
                  </h3>
                </div>

                <ul className="mt-7 space-y-3.5">
                  {content.scope.moroccoItems.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-3 text-[#0E1E4A]"
                    >
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#F47920]" />
                      <span className="text-[15px] font-medium sm:text-base">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-8 border-t border-[#0E1E4A]/10 pt-4 text-sm font-bold text-[#0E1E4A]">
                {content.scope.moroccoFooter}
              </p>
            </div>

            {/* Deep Navy Card: Possible evolutions */}
            <div className="rounded-3xl bg-[#0E1E4A] p-7 text-white shadow-xl sm:p-9">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C8E028]/15 text-[#C8E028]">
                  <RocketIcon className="h-5 w-5" />
                </div>
                <h3 className="text-2xl font-extrabold text-white">
                  {content.scope.evolutionsTitle}
                </h3>
              </div>

              <ul className="mt-7 space-y-3.5">
                {content.scope.evolutionsItems.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-slate-100">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#F47920]" />
                    <span className="text-[15px] font-medium sm:text-base">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Slide 16: Conclusion & Footer (Dark Navy) */}
      <footer className="relative overflow-hidden bg-navy-radial-alt pt-20 pb-12 text-white sm:pt-28">
        <div className="pointer-events-none absolute -top-24 -left-16 h-80 w-80 rounded-full bg-[#243060]/50" />
        <div className="pointer-events-none absolute -right-16 -bottom-24 h-80 w-80 rounded-full bg-[#1C3273]/55" />

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-[2px] w-7 bg-[#C8E028]" />
            <span className="text-xs font-bold tracking-[0.2em] text-[#C8E028] uppercase">
              {content.conclusion.eyebrow}
            </span>
          </div>

          <p className="max-w-4xl text-2xl font-bold leading-snug text-white sm:text-3xl lg:text-[2.2rem] lg:leading-[1.3]">
            {content.conclusion.statement}
          </p>

          <p className="mt-7 max-w-4xl text-2xl font-extrabold leading-snug text-[#C8E028] sm:text-3xl lg:text-[2.3rem] lg:leading-[1.28]">
            {content.conclusion.highlight}
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-6">
            <div className="inline-block rounded-2xl bg-[#C8E028] p-3 shadow-xl">
              <Image
                src="/wijha-logo.jpg"
                alt={content.hero.logoAlt}
                width={220}
                height={110}
                className="h-auto w-44 rounded-xl object-contain sm:w-52"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/spaces"
                className="rounded-full bg-[#C8E028] px-6 py-3 text-sm font-bold text-[#0E1E4A] transition-transform hover:scale-105"
              >
                {content.conclusion.exploreSpaces}
              </Link>
              <a
                href="#top"
                className="rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                {content.conclusion.backToTop}
              </a>
            </div>
          </div>

          <div className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-300 sm:flex-row sm:items-center sm:text-sm">
            <span>{content.conclusion.footerTagline}</span>
            <span>Web · Android · iPhone · Français · العربية · English</span>
          </div>
        </div>
      </footer>
    </>
  );
}
