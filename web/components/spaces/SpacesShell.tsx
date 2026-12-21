"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { localized, spaceNavigation } from "@/data/spacesCopy";
import type { Language, SpacePage, UserRole } from "@/types/career";

interface SpacesShellProps {
  page: SpacePage;
  onSelectPage: (page: SpacePage) => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  role: UserRole;
  darkMode: boolean;
  onToggleDarkMode: (checked: boolean) => void;
  userFirstName: string;
  demoMode?: boolean;
  children: React.ReactNode;
}

export function SpacesShell({
  page,
  onSelectPage,
  language,
  onChangeLanguage,
  role,
  darkMode,
  onToggleDarkMode,
  userFirstName,
  demoMode = false,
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
          <strong>WIJHA</strong>
          <span>
            {localized(
              language,
              "Ton parcours, notre guide",
              "Your path, our guide",
              "مسارك، دليلنا",
            )}
          </span>
        </Link>

        <nav
          aria-label={localized(
            language,
            "Navigation principale",
            "Main navigation",
            "التنقل الرئيسي",
          )}
        >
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
        {demoMode ? (
          <Link className="sidebar-signout" href="/">
            {localized(language, "Quitter la démo", "Exit demo", "الخروج من العرض")}
          </Link>
        ) : (
          <form action="/sign-out" method="post" className="sidebar-signout">
            <button type="submit">
              {localized(language, "Se déconnecter", "Sign out", "تسجيل الخروج")}
            </button>
          </form>
        )}
      </aside>

      <main className="app-main">
        <header className="app-header">
          <div>
            <Link className="mobile-logo" href="/">
              WIJHA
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

        <div className="page-content">
          {demoMode ? (
            <p className="demo-banner" role="note">
              {localized(
                language,
                "Démo : données fictives chargées localement. Aucune connexion, aucun envoi ni changement de données.",
                "Demo: fictional data loaded locally. No sign-in, uploads, or data changes.",
                "عرض تجريبي: بيانات افتراضية محلية. لا تسجيل دخول أو إرسال أو تغيير للبيانات.",
              )}
            </p>
          ) : null}
          {children}
        </div>
      </main>

      <nav
        className="mobile-navigation"
        aria-label={localized(
          language,
          "Navigation mobile",
          "Mobile navigation",
          "التنقل على الهاتف",
        )}
      >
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
