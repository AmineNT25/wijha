"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient as createSupabaseBrowserClient } from "@/lib/supabase/client";
import { demoApi, getDemoClientId, type MutationResponse } from "@/lib/demo/client";
import type {
  DemoActivityEntry,
  DemoSession,
  DemoSnapshot,
} from "@/types/demo";

export type SyncStatus = "loading" | "realtime" | "synced" | "syncing" | "error";

export interface DemoToast {
  id: string;
  tone: "info" | "success" | "error";
  message: string;
}

const BROADCAST_CHANNEL_NAME = "wijha-live-demo-sync";
const POLL_INTERVAL_MS = 2500;
const REALTIME_HEALTHCHECK_MS = 12000;

function formatActivityNotice(entry: DemoActivityEntry): string {
  const verb =
    entry.action === "reset"
      ? "reset the shared demo dataset"
      : entry.action === "created"
        ? `added ${entry.entityType}`
        : entry.action === "updated"
          ? `updated ${entry.entityType}`
          : `deleted ${entry.entityType}`;
  return entry.action === "reset"
    ? `${entry.actorName} ${verb}.`
    : `${entry.actorName} ${verb}: ${entry.entityLabel}.`;
}

export function useLiveDemo(enabled: boolean) {
  const [snapshot, setSnapshot] = useState<DemoSnapshot | null>(null);
  const [session, setSession] = useState<DemoSession | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<string>("usr_001");
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("loading");
  const [error, setError] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<DemoToast | null>(null);

  const revisionRef = useRef<number>(0);
  const realtimeConnectedRef = useRef(false);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const clientIdRef = useRef<string>("server");

  const showToast = useCallback((tone: DemoToast["tone"], message: string) => {
    setToast({ id: `${Date.now()}`, tone, message });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 4200);
  }, []);

  const applySnapshot = useCallback(
    (next: DemoSnapshot, options?: { notifyRemote?: boolean }) => {
      const prevRev = revisionRef.current;
      revisionRef.current = next.meta.revision;
      setSnapshot(next);
      setError("");

      setSelectedStudentId((current) => {
        if (next.students.some((s) => s.id === current)) return current;
        return next.students[0]?.id ?? "";
      });

      if (
        options?.notifyRemote &&
        prevRev > 0 &&
        next.meta.revision > prevRev &&
        next.activity.length > 0
      ) {
        const latest = next.activity[0];
        if (latest.clientId !== clientIdRef.current) {
          showToast("info", formatActivityNotice(latest));
        }
      }
    },
    [showToast],
  );

  const checkForUpdates = useCallback(
    async (force = false) => {
      if (!enabled) return;
      try {
        const result = await demoApi.getState(
          force || revisionRef.current === 0 ? undefined : revisionRef.current,
        );
        if (result.changed && result.snapshot) {
          applySnapshot(result.snapshot, { notifyRemote: !force });
        }
        setSyncStatus(realtimeConnectedRef.current ? "realtime" : "synced");
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed syncing live demo data.";
        setError((prev) => (revisionRef.current === 0 ? message : prev));
        setSyncStatus("error");
      }
    },
    [applySnapshot, enabled],
  );

  const notifyOtherTabs = useCallback((revision: number) => {
    try {
      channelRef.current?.postMessage({
        type: "revision",
        revision,
        clientId: clientIdRef.current,
      });
    } catch {
      // Ignore BroadcastChannel errors on restricted browsers.
    }
  }, []);

  const runMutation = useCallback(
    async (
      action: () => Promise<MutationResponse>,
      successMessage: string,
    ): Promise<boolean> => {
      setBusy(true);
      setSyncStatus("syncing");
      try {
        const result = await action();
        applySnapshot(result.snapshot, { notifyRemote: false });
        notifyOtherTabs(result.revision);
        setSyncStatus(realtimeConnectedRef.current ? "realtime" : "synced");
        showToast("success", successMessage);
        return true;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Operation failed.";
        showToast("error", message);
        setSyncStatus(realtimeConnectedRef.current ? "realtime" : "synced");
        return false;
      } finally {
        setBusy(false);
      }
    },
    [applySnapshot, notifyOtherTabs, showToast],
  );

  const signInAccount = useCallback(
    async (accountId: string, passcode?: string): Promise<boolean> => {
      setBusy(true);
      try {
        const res = await demoApi.signInDemoAccount({ accountId, passcode });
        setSession(res.session);
        showToast("success", `Signed in as ${res.session.fullName} (${res.session.role}).`);
        return true;
      } catch (err) {
        showToast(
          "error",
          err instanceof Error ? err.message : "Unable to start demo session.",
        );
        return false;
      } finally {
        setBusy(false);
      }
    },
    [showToast],
  );

  const signOutAccount = useCallback(async () => {
    setBusy(true);
    try {
      await demoApi.signOutDemoAccount();
      setSession(null);
      showToast("info", "Signed out of demo account (read-only mode).");
    } catch {
      showToast("error", "Could not sign out of demo account.");
    } finally {
      setBusy(false);
    }
  }, [showToast]);

  // Initial load + BroadcastChannel + Supabase Realtime + lightweight revision polling fallback.
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    clientIdRef.current = getDemoClientId();

    const loadInitial = async () => {
      try {
        const [stateRes, sessionRes] = await Promise.all([
          demoApi.getState(),
          demoApi.getSession(),
        ]);
        if (!active) return;
        if (stateRes.snapshot) {
          applySnapshot(stateRes.snapshot, { notifyRemote: false });
        }
        setSession(sessionRes.session);
        setSyncStatus(realtimeConnectedRef.current ? "realtime" : "synced");
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load shared demo.",
        );
        setSyncStatus("error");
      }
    };
    void loadInitial();

    // Instant cross-tab sync within the same browser.
    if (typeof BroadcastChannel !== "undefined") {
      const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      channelRef.current = bc;
      bc.onmessage = (event: MessageEvent<{ revision?: number }>) => {
        if (
          typeof event.data?.revision === "number" &&
          event.data.revision > revisionRef.current
        ) {
          void checkForUpdates(false);
        }
      };
    }

    // Visibility-aware fallback polling (single-row revision check).
    const poll = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      if (realtimeConnectedRef.current) return;
      void checkForUpdates(false);
    }, POLL_INTERVAL_MS);

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void checkForUpdates(false);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    // Optional Supabase Realtime ping when publishable env vars are configured.
    let cleanupRealtime: (() => void) | undefined;
    let realtimeHealthTimer: number | undefined;
    if (
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
    ) {
      try {
        const supabase = createSupabaseBrowserClient();
        const channel = supabase
          .channel("wijha-live-demo-meta")
          .on(
            "postgres_changes",
            {
              event: "*",
              schema: "public",
              table: "demo_meta",
            },
            (payload) => {
              const nextRev = Number(
                (payload.new as { revision?: number } | null)?.revision ?? 0,
              );
              if (nextRev > revisionRef.current) {
                void checkForUpdates(false);
              }
            },
          )
          .subscribe((status) => {
            if (!active) return;
            const connected = status === "SUBSCRIBED";
            realtimeConnectedRef.current = connected;
            if (connected) {
              setSyncStatus("realtime");
            }
          });

        realtimeHealthTimer = window.setInterval(() => {
          if (document.visibilityState === "visible") {
            void checkForUpdates(false);
          }
        }, REALTIME_HEALTHCHECK_MS);

        cleanupRealtime = () => {
          realtimeConnectedRef.current = false;
          void supabase.removeChannel(channel);
        };
      } catch {
        realtimeConnectedRef.current = false;
      }
    }

    return () => {
      active = false;
      window.clearInterval(poll);
      if (realtimeHealthTimer) window.clearInterval(realtimeHealthTimer);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      document.removeEventListener("visibilitychange", onVisibility);
      channelRef.current?.close();
      channelRef.current = null;
      cleanupRealtime?.();
    };
  }, [applySnapshot, checkForUpdates, enabled]);

  return {
    snapshot,
    session,
    selectedStudentId,
    setSelectedStudentId,
    syncStatus,
    error,
    busy,
    toast,
    dismissToast: () => setToast(null),
    showToast,
    runMutation,
    signInAccount,
    signOutAccount,
    refresh: () => checkForUpdates(true),
  };
}
