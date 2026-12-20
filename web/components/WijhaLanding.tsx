"use client";

import React, { useEffect } from "react";
import { LANDING_CONTENT } from "@/data/landingContent";
import { useWijhaPreferences } from "@/state/preferences";
import { Navbar } from "./Navbar";
import { HeroAndProblem } from "./HeroAndProblem";

export function WijhaLanding() {
  const { language, setLanguage, theme, setTheme } = useWijhaPreferences();
  const content = LANDING_CONTENT[language];

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = content.dir;
  }, [content.dir, language]);

  return (
    <div
      className="flex min-h-screen flex-col"
      data-theme={theme}
      dir={content.dir}
      lang={language}
    >
      <Navbar
        content={content}
        language={language}
        onChangeLanguage={setLanguage}
        onChangeTheme={setTheme}
        theme={theme}
      />
      <main className="flex-1">
        <HeroAndProblem content={content} language={language} theme={theme} />
      </main>
    </div>
  );
}
