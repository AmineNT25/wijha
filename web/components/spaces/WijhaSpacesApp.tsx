"use client";

import React, { useCallback, useEffect, useState } from "react";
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
import { GoalsPage } from "./GoalsPage";

export function WijhaSpacesApp() {
  const searchParams = useSearchParams();
  const { language, setLanguage, theme, setTheme } = useWijhaPreferences();
  const initialRole: UserRole =
    searchParams.get("role") === "parent" ? "parent" : "child";
  const initialPageParam = searchParams.get("page");
  const initialPage: SpacePage =
    initialPageParam === "bulletins" ||
    initialPageParam === "careers" ||
    initialPageParam === "assistant" ||
    initialPageParam === "goals"
      ? initialPageParam
      : "dashboard";

  const [page, setPage] = useState<SpacePage>(initialPage);
  const [role] = useState<UserRole>(initialRole);
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  }, [language]);

  const loadDashboard = useCallback(async () => {
    try {
      const response = await careerApi.getDashboard();
      setData(response);
      setError("");
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Impossible de charger le tableau de bord.",
      );
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  if (error && !data) {
    return (
      <div className="state-screen">
        <div className="app-error-state">
          <h2>WIJHA</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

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
      page={page}
      role={role}
      userFirstName={data.user.firstName}
    >
      {page === "dashboard" && (
        <ChildParentDashboard
          data={data}
          language={language}
          onNavigate={setPage}
          onRefresh={loadDashboard}
        />
      )}
      {page === "bulletins" && (
        <SchoolPage data={data} onSaved={loadDashboard} language={language} />
      )}
      {page === "careers" && <CareersPage data={data} language={language} />}
      {page === "assistant" && (
        <AssistantPage language={language} userFirstName={data.user.firstName} />
      )}
      {page === "goals" && <GoalsPage language={language} />}
    </SpacesShell>
  );
}
