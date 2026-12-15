import { mockDashboard } from "@/data/mockDashboard";
import type { DashboardData } from "@/types/career";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "");

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token =
    typeof window !== "undefined" ? sessionStorage.getItem("access_token") : null;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...(init?.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`API request failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export const careerApi = {
  async getDashboard(): Promise<DashboardData> {
    if (!API_BASE_URL) return Promise.resolve(mockDashboard);
    return request<DashboardData>("/api/v1/dashboard");
  },

  async uploadSchoolReport(file: File): Promise<{ jobId: string }> {
    if (!API_BASE_URL) return Promise.resolve({ jobId: "preview_job" });
    const formData = new FormData();
    formData.append("file", file);
    return request<{ jobId: string }>("/api/v1/school-reports", {
      body: formData,
      method: "POST",
    });
  },

  async sendAssistantMessage(message: string): Promise<{ reply: string }> {
    if (!API_BASE_URL) {
      return Promise.resolve({
        reply:
          "Le service IA sera disponible après la connexion au backend.",
      });
    }
    return request<{ reply: string }>("/api/v1/assistant/messages", {
      body: JSON.stringify({ message }),
      method: "POST",
    });
  },
};
