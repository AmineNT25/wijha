"use client";

import type { DemoSession, DemoSnapshot } from "@/types/demo";

const CLIENT_ID_STORAGE_KEY = "wijha-demo-client-id";

export function getDemoClientId(): string {
  if (typeof window === "undefined") return "server";
  try {
    let id = window.sessionStorage.getItem(CLIENT_ID_STORAGE_KEY);
    if (!id) {
      id = `cli_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
      window.sessionStorage.setItem(CLIENT_ID_STORAGE_KEY, id);
    }
    return id;
  } catch {
    return `cli_${Math.random().toString(36).slice(2, 10)}`;
  }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      "X-WIJHA-Client-Id": getDemoClientId(),
      ...init?.headers,
    },
  });

  const data = (await response.json().catch(() => ({}))) as {
    error?: string;
  } & T;

  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

export interface MutationResponse {
  id?: string;
  revision: number;
  snapshot: DemoSnapshot;
}

export const demoApi = {
  getState(sinceRevision?: number) {
    const query =
      sinceRevision !== undefined ? `?since=${sinceRevision}` : "";
    return apiFetch<{
      changed: boolean;
      revision: number;
      snapshot?: DemoSnapshot;
    }>(`/api/demo/state${query}`);
  },

  getSession() {
    return apiFetch<{
      session: DemoSession | null;
      adminPasscodeRequired: boolean;
    }>("/api/demo/session");
  },

  signInDemoAccount(payload: { accountId: string; passcode?: string }) {
    return apiFetch<{ session: DemoSession }>("/api/demo/session", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  signOutDemoAccount() {
    return apiFetch<{ ok: boolean }>("/api/demo/session", {
      method: "DELETE",
    });
  },

  createStudent(payload: Record<string, unknown>) {
    return apiFetch<MutationResponse>("/api/demo/students", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateStudent(id: string, payload: Record<string, unknown>) {
    return apiFetch<MutationResponse>(
      `/api/demo/students/${encodeURIComponent(id)}`,
      { method: "PATCH", body: JSON.stringify(payload) },
    );
  },

  deleteStudent(id: string) {
    return apiFetch<MutationResponse>(
      `/api/demo/students/${encodeURIComponent(id)}`,
      { method: "DELETE" },
    );
  },

  createSchool(payload: Record<string, unknown>) {
    return apiFetch<MutationResponse>("/api/demo/schools", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateSchool(id: string, payload: Record<string, unknown>) {
    return apiFetch<MutationResponse>(
      `/api/demo/schools/${encodeURIComponent(id)}`,
      { method: "PATCH", body: JSON.stringify(payload) },
    );
  },

  deleteSchool(id: string) {
    return apiFetch<MutationResponse>(
      `/api/demo/schools/${encodeURIComponent(id)}`,
      { method: "DELETE" },
    );
  },

  createSubject(payload: Record<string, unknown>) {
    return apiFetch<MutationResponse>("/api/demo/subjects", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateSubject(id: string, payload: Record<string, unknown>) {
    return apiFetch<MutationResponse>(
      `/api/demo/subjects/${encodeURIComponent(id)}`,
      { method: "PATCH", body: JSON.stringify(payload) },
    );
  },

  deleteSubject(id: string) {
    return apiFetch<MutationResponse>(
      `/api/demo/subjects/${encodeURIComponent(id)}`,
      { method: "DELETE" },
    );
  },

  createInterest(payload: Record<string, unknown>) {
    return apiFetch<MutationResponse>("/api/demo/interests", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateInterest(id: string, payload: Record<string, unknown>) {
    return apiFetch<MutationResponse>(
      `/api/demo/interests/${encodeURIComponent(id)}`,
      { method: "PATCH", body: JSON.stringify(payload) },
    );
  },

  deleteInterest(id: string) {
    return apiFetch<MutationResponse>(
      `/api/demo/interests/${encodeURIComponent(id)}`,
      { method: "DELETE" },
    );
  },

  createCareer(payload: Record<string, unknown>) {
    return apiFetch<MutationResponse>("/api/demo/careers", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateCareer(id: string, payload: Record<string, unknown>) {
    return apiFetch<MutationResponse>(
      `/api/demo/careers/${encodeURIComponent(id)}`,
      { method: "PATCH", body: JSON.stringify(payload) },
    );
  },

  deleteCareer(id: string) {
    return apiFetch<MutationResponse>(
      `/api/demo/careers/${encodeURIComponent(id)}`,
      { method: "DELETE" },
    );
  },

  upsertRecommendation(payload: {
    studentId: string;
    careerId: string;
    isDiscovered?: boolean;
    isFavorite?: boolean;
    match?: number;
  }) {
    return apiFetch<MutationResponse>("/api/demo/recommendations", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  createGoal(payload: Record<string, unknown>) {
    return apiFetch<MutationResponse>("/api/demo/goals", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateGoal(id: string, payload: Record<string, unknown>) {
    return apiFetch<MutationResponse>(
      `/api/demo/goals/${encodeURIComponent(id)}`,
      { method: "PATCH", body: JSON.stringify(payload) },
    );
  },

  deleteGoal(id: string) {
    return apiFetch<MutationResponse>(
      `/api/demo/goals/${encodeURIComponent(id)}`,
      { method: "DELETE" },
    );
  },

  resetDataset() {
    return apiFetch<MutationResponse>("/api/demo/reset", {
      method: "POST",
      body: JSON.stringify({ confirm: true }),
    });
  },
};
