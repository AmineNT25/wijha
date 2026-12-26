"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import "@/app/spaces/spaces.css";
import { careerApi } from "@/services/careerApi";
import type { DashboardData, SpacePage, UserRole } from "@/types/career";
import { computeStudentDashboardData } from "@/types/demo";
import { useWijhaPreferences } from "@/state/preferences";
import { demoApi } from "@/lib/demo/client";
import { useLiveDemo } from "@/hooks/useLiveDemo";
import { DemoToolbar } from "@/components/demo/DemoToolbar";
import { SpacesShell } from "./SpacesShell";
import { ChildParentDashboard } from "./ChildParentDashboard";
import { SchoolPage } from "./SchoolPage";
import { CareersPage } from "./CareersPage";
import { AssistantPage } from "./AssistantPage";
import { GoalsPage } from "./GoalsPage";

export function WijhaSpacesApp({ demoMode = false }: { demoMode?: boolean }) {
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
  const [prodData, setProdData] = useState<DashboardData | null>(null);
  const [prodError, setProdError] = useState("");

  const liveDemo = useLiveDemo(demoMode);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  }, [language]);

  const loadDashboard = useCallback(async () => {
    try {
      const response = await careerApi.getDashboard();
      setProdData(response);
      setProdError("");
    } catch (reason) {
      setProdError(
        reason instanceof Error
          ? reason.message
          : "Impossible de charger le tableau de bord.",
      );
    }
  }, []);

  useEffect(() => {
    if (demoMode) return;
    void loadDashboard();
  }, [demoMode, loadDashboard]);

  const activeData = useMemo<DashboardData | null>(() => {
    if (!demoMode) return prodData;
    if (!liveDemo.snapshot) return null;
    return computeStudentDashboardData(
      liveDemo.snapshot,
      liveDemo.selectedStudentId,
    );
  }, [demoMode, liveDemo.selectedStudentId, liveDemo.snapshot, prodData]);

  const activeError = demoMode ? liveDemo.error : prodError;

  if (activeError && !activeData) {
    return (
      <div className="state-screen">
        <div className="demo-error-state">
          <h2>WIJHA</h2>
          <p>{activeError}</p>
        </div>
      </div>
    );
  }

  if (!activeData) {
    return <div className="state-screen">Préparation de ton espace…</div>;
  }

  const snapshot = liveDemo.snapshot;
  const effectiveRole: UserRole =
    demoMode && liveDemo.session?.role === "parent" ? "parent" : role;

  const dashboardDemoActions = snapshot
    ? {
        snapshot,
        session: liveDemo.session,
        selectedStudentId: liveDemo.selectedStudentId,
        onSelectStudent: liveDemo.setSelectedStudentId,
        busy: liveDemo.busy,
        onCreateStudent: (payload: Record<string, unknown>) =>
          liveDemo.runMutation(
            () => demoApi.createStudent(payload),
            "Student created and synced to all visitors.",
          ),
        onUpdateStudent: (id: string, payload: Record<string, unknown>) =>
          liveDemo.runMutation(
            () => demoApi.updateStudent(id, payload),
            "Student updated and synced.",
          ),
        onDeleteStudent: (id: string) =>
          liveDemo.runMutation(
            () => demoApi.deleteStudent(id),
            "Student deleted and synced.",
          ),
        onCreateSchool: (payload: Record<string, unknown>) =>
          liveDemo.runMutation(
            () => demoApi.createSchool(payload),
            "School added and synced.",
          ),
        onUpdateSchool: (id: string, payload: Record<string, unknown>) =>
          liveDemo.runMutation(
            () => demoApi.updateSchool(id, payload),
            "School updated and synced.",
          ),
        onDeleteSchool: (id: string) =>
          liveDemo.runMutation(
            () => demoApi.deleteSchool(id),
            "School deleted and synced.",
          ),
        onCreateInterest: (payload: Record<string, unknown>) =>
          liveDemo.runMutation(
            () => demoApi.createInterest(payload),
            "Interest added and chart updated.",
          ),
        onUpdateInterest: (id: string, payload: Record<string, unknown>) =>
          liveDemo.runMutation(
            () => demoApi.updateInterest(id, payload),
            "Interest updated and chart refreshed.",
          ),
        onDeleteInterest: (id: string) =>
          liveDemo.runMutation(
            () => demoApi.deleteInterest(id),
            "Interest removed.",
          ),
      }
    : undefined;

  return (
    <SpacesShell
      darkMode={theme === "dark"}
      demoMode={demoMode}
      language={language}
      onChangeLanguage={setLanguage}
      onSelectPage={setPage}
      onToggleDarkMode={(isDark) => setTheme(isDark ? "dark" : "light")}
      page={page}
      role={effectiveRole}
      userFirstName={activeData.user.firstName}
    >
      {demoMode && snapshot ? (
        <DemoToolbar
          busy={liveDemo.busy}
          language={language}
          onRefresh={() => void liveDemo.refresh()}
          onReset={() =>
            liveDemo.runMutation(
              () => demoApi.resetDataset(),
              "Demo dataset restored to initial fictional seed.",
            )
          }
          onSelectStudent={liveDemo.setSelectedStudentId}
          onSignIn={liveDemo.signInAccount}
          onSignOut={liveDemo.signOutAccount}
          selectedStudentId={liveDemo.selectedStudentId}
          session={liveDemo.session}
          snapshot={snapshot}
          syncStatus={liveDemo.syncStatus}
        />
      ) : null}

      {page === "dashboard" && (
        <ChildParentDashboard
          data={activeData}
          demo={demoMode ? dashboardDemoActions : undefined}
          demoMode={demoMode}
          language={language}
          onNavigate={setPage}
          onRefresh={demoMode ? undefined : loadDashboard}
        />
      )}
      {page === "bulletins" && (
        <SchoolPage
          data={activeData}
          onSaved={loadDashboard}
          demo={
            demoMode && snapshot
              ? {
                  snapshot,
                  session: liveDemo.session,
                  selectedStudentId: liveDemo.selectedStudentId,
                  busy: liveDemo.busy,
                  onCreateSubject: (payload) =>
                    liveDemo.runMutation(
                      () => demoApi.createSubject(payload),
                      "Grade added and averages updated.",
                    ),
                  onUpdateSubject: (id, payload) =>
                    liveDemo.runMutation(
                      () => demoApi.updateSubject(id, payload),
                      "Grade updated and synced.",
                    ),
                  onDeleteSubject: (id) =>
                    liveDemo.runMutation(
                      () => demoApi.deleteSubject(id),
                      "Grade deleted and synced.",
                    ),
                }
              : undefined
          }
          demoMode={demoMode}
          language={language}
        />
      )}
      {page === "careers" && (
        <CareersPage
          data={activeData}
          demo={
            demoMode && snapshot
              ? {
                  snapshot,
                  session: liveDemo.session,
                  selectedStudentId: liveDemo.selectedStudentId,
                  busy: liveDemo.busy,
                  onCreateCareer: (payload) =>
                    liveDemo.runMutation(
                      () => demoApi.createCareer(payload),
                      "Career added and synced.",
                    ),
                  onUpdateCareer: (id, payload) =>
                    liveDemo.runMutation(
                      () => demoApi.updateCareer(id, payload),
                      "Career updated.",
                    ),
                  onDeleteCareer: (id) =>
                    liveDemo.runMutation(
                      () => demoApi.deleteCareer(id),
                      "Career deleted.",
                    ),
                  onUpsertRecommendation: (payload) =>
                    liveDemo.runMutation(
                      () => demoApi.upsertRecommendation(payload),
                      "Career recommendation updated.",
                    ),
                }
              : undefined
          }
          demoMode={demoMode}
          language={language}
        />
      )}
      {page === "assistant" && (
        <AssistantPage
          demoMode={demoMode}
          demoSummary={{
            average: activeData.average,
            topInterest: activeData.interests[0]?.name ?? null,
            topCareer: activeData.careers[0]?.title ?? null,
          }}
          language={language}
          userFirstName={activeData.user.firstName}
        />
      )}
      {page === "goals" && (
        <GoalsPage
          demo={
            demoMode && snapshot
              ? {
                  snapshot,
                  session: liveDemo.session,
                  selectedStudentId: liveDemo.selectedStudentId,
                  busy: liveDemo.busy,
                  onCreateGoal: (payload) =>
                    liveDemo.runMutation(
                      () => demoApi.createGoal(payload),
                      "Goal added and synced.",
                    ),
                  onUpdateGoal: (id, payload) =>
                    liveDemo.runMutation(
                      () => demoApi.updateGoal(id, payload),
                      "Goal updated and synced.",
                    ),
                  onDeleteGoal: (id) =>
                    liveDemo.runMutation(
                      () => demoApi.deleteGoal(id),
                      "Goal deleted.",
                    ),
                }
              : undefined
          }
          demoMode={demoMode}
          language={language}
        />
      )}

      {liveDemo.toast ? (
        <div
          className={`demo-toast ${liveDemo.toast.tone}`}
          role="status"
          aria-live="polite"
        >
          <span>{liveDemo.toast.message}</span>
          <button
            aria-label="Dismiss notification"
            onClick={liveDemo.dismissToast}
            type="button"
          >
            ×
          </button>
        </div>
      ) : null}
    </SpacesShell>
  );
}
