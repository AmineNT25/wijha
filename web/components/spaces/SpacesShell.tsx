"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { localized, spaceNavigation } from "@/data/spacesCopy";
import type { Language, SpacePage, UserRole } from "@/types/career";

interface SpacesShellProps {
  page: SpacePage;
  onSelectPage: (page: SpacePage) => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  role: UserRole;
  onToggleRole: () => void;
  darkMode: boolean;
  onToggleDarkMode: (checked: boolean) => void;
  userFirstName: string;
  children: React.ReactNode;
}

export function SpacesShell({
  page,
  onSelectPage,
  language,
  onChangeLanguage,
  role,
  onToggleRole,
  darkMode,
  onToggleDarkMode,
  userFirstName,
  children,
}: SpacesShellProps) {
  const activeLabel = useMemo(
    () =>
      spaceNavigation.find((item) => item.id === page)?.label[language] ?? "",
    [language, page],
  );

  return (
    <div
      className="career-app"
      data-theme={darkMode ? "dark" : "light"}
      dir={language === "ar" ? "rtl" : "ltr"}
      lang={language}
    >
      <aside className="app-sidebar">
        <Link className="logo" href="/">
          <Image
            alt="WIJHA — Ton parcours, notre guide"
            src="/wijha-logo.jpg"
            width={200}
            height={74}
            priority
          />
        </Link>

        <nav aria-label="Navigation principale">
          {spaceNavigation.map((item, index) => (
            <button
              className={page === item.id ? "active" : ""}
              key={item.id}
              onClick={() => onSelectPage(item.id)}
              type="button"
            >
              <span>0{index + 1}</span>
              {item.label[language]}
            </button>
          ))}
        </nav>

        <Link className="sidebar-back-link" href="/">
          <span>←</span>
          <span>
            {localized(
              language,
              "Page d’accueil",
              "Landing page",
              "الصفحة الرئيسية",
            )}
          </span>
        </Link>

        <div className="sidebar-profile">
          <div className="avatar">LB</div>
          <div>
            <strong>{userFirstName} B.</strong>
            <span>
              {role === "child"
                ? localized(
                    language,
                    "Profil enfant",
                    "Child profile",
                    "ملف الطفل",
                  )
                : localized(
                    language,
                    "Vue parent",
                    "Parent view",
                    "عرض ولي الأمر",
                  )}
            </span>
          </div>
        </div>
      </aside>

      <main className="app-main">
        <header className="app-header">
          <div>
            <Link className="mobile-logo" href="/">
              W
            </Link>
            <p>{activeLabel}</p>
          </div>
          <div className="header-actions">
            <select
              aria-label={localized(language, "Langue", "Language", "اللغة")}
              onChange={(event) =>
                onChangeLanguage(event.target.value as Language)
              }
              value={language}
            >
              <option value="fr">FR</option>
              <option value="en">EN</option>
              <option value="ar">AR</option>
            </select>
            <button
              className="mode-button"
              onClick={onToggleRole}
              type="button"
            >
              {role === "child"
                ? localized(
                    language,
                    "Espace parent",
                    "Parent space",
                    "فضاء ولي الأمر",
                  )
                : localized(
                    language,
                    "Espace enfant",
                    "Child space",
                    "فضاء الطفل",
                  )}
            </button>
            <label className="theme-switch">
              <input
                aria-label={localized(
                  language,
                  "Activer le mode sombre",
                  "Enable dark mode",
                  "تفعيل الوضع الداكن",
                )}
                checked={darkMode}
                onChange={(event) => onToggleDarkMode(event.target.checked)}
                type="checkbox"
              />
              <span className="switch-track">
                <span />
              </span>
              <b>
                {darkMode
                  ? localized(language, "Clair", "Light", "فاتح")
                  : localized(language, "Sombre", "Dark", "داكن")}
              </b>
            </label>
          </div>
        </header>

        <div className="page-content">{children}</div>
      </main>

      <nav className="mobile-navigation" aria-label="Navigation mobile">
        {spaceNavigation.map((item) => (
          <button
            className={page === item.id ? "active" : ""}
            key={item.id}
            onClick={() => onSelectPage(item.id)}
            type="button"
          >
            {item.label[language]}
          </button>
        ))}
      </nav>
    </div>
  );
}
