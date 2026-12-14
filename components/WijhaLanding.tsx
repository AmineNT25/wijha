"use client";

import React, { useState } from "react";
import { LANDING_CONTENT, Language } from "@/data/landingContent";
import { Navbar } from "./Navbar";
import { HeroAndProblem } from "./HeroAndProblem";

export function WijhaLanding() {
  const [language, setLanguage] = useState<Language>("en");
  const content = LANDING_CONTENT[language];

  return (
    <div dir={content.dir} lang={language} className="flex min-h-screen flex-col">
      <Navbar
        content={content}
        language={language}
        onChangeLanguage={setLanguage}
      />
      <main className="flex-1 bg-navy-radial">
        <HeroAndProblem content={content} />
      </main>
    </div>
  );
}
