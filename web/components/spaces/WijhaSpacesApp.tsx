"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import "@/app/spaces/spaces.css";
import { careerApi } from "@/services/careerApi";
import type { DashboardData, SpacePage, UserRole } from "@/types/career";
import { useWijhaPreferences } from "@/state/preferences";
import { SpacesShell } from "./SpacesShell";
import { ChildParentDashboard } from "./ChildParentDashboard";
import { SchoolPage } from "./SchoolPage";
import { CareersPage } from "./CareersPage";
import { AssistantPage } from "./AssistantPage";
import { ReportsPage } from "./ReportsPage";

export function WijhaSpacesApp() {
  const searchParams = useSearchParams();
  const { language, setLanguage, theme, setTheme } = useWijhaPreferences();
  const initialRole: UserRole =
    searchParams.get("role") === "parent" ? "parent" : "child";
  const initialPageParam = searchParams.get("page");
  const initialPage: SpacePage =
    initialPageParam === "school" ||
    initialPageParam === "careers" ||
    initialPageParam === "assistant" ||
    initialPageParam === "reports"
      ? initialPageParam
      : "dashboard";

  const [page, setPage] = useState<SpacePage>(initialPage);
  const [role, setRole] = useState<UserRole>(initialRole);
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  }, [language]);

  useEffect(() => {
    let active = true;
    careerApi
      .getDashboard()
      .then((response) => active && setData(response))
      .catch(
        () =>
          active && setError("Impossible de charger le tableau de bord."),
      );
    return () => {
      active = false;
    };
  }, []);

  if (error) return <div className="state-screen">{error}</div>;
  if (!data) {
    return <div className="state-screen">Préparation de ton espace…</div>;
  }

  return (
    <SpacesShell
      darkMode={theme === "dark"}
      language={language}
      onChangeLanguage={setLanguage}
      onSelectPage={setPage}
      onToggleDarkMode={(isDark) => setTheme(isDark ? "dark" : "light")}
      onToggleRole={() =>
        setRole((value) => (value === "child" ? "parent" : "child"))
      }
      page={page}
      role={role}
      userFirstName={data.user.firstName}
    >
      {page === "dashboard" && (
        <ChildParentDashboard
          data={data}
          language={language}
          onNavigate={setPage}
        />
      )}
      {page === "school" && <SchoolPage data={data} language={language} />}
      {page === "careers" && <CareersPage data={data} language={language} />}
      {page === "assistant" && <AssistantPage language={language} />}
      {page === "reports" && <ReportsPage language={language} role={role} />}
    </SpacesShell>
  );
}
