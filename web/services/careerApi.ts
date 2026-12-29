import type {
  ConfirmReportResult,
  DashboardData,
  Language,
  ReviewGrade,
  SchoolReportAnalysis,
} from "@/types/career";
import { createClient as createSupabaseClient } from "@/lib/supabase/client";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "");

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let token: string | null = null;
  if (typeof window !== "undefined") {
    const supabase = createSupabaseClient();
    const { data } = await supabase.auth.getSession();
    token = data.session?.access_token ?? null;
  }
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
    let detail = "";
    try {
      const body = await response.clone().json();
      if (body && typeof body.detail === "string") detail = body.detail;
    } catch {
      // Non-JSON error body; fall back to a generic message.
    }
    throw new Error(
      detail || `API request failed with status ${response.status}`,
    );
  }

  return response.json() as Promise<T>;
}

export const careerApi = {
  async getDashboard(): Promise<DashboardData> {
    if (!API_BASE_URL) {
      throw new Error(
        "Dashboard API is not configured. Set NEXT_PUBLIC_API_BASE_URL to the deployed FastAPI URL.",
      );
    }
    return request<DashboardData>("/api/v1/dashboard");
  },

  async uploadSchoolReport(file: File): Promise<SchoolReportAnalysis> {
    if (!API_BASE_URL) {
      throw new Error("Connect the WIJHA backend to analyze a school report.");
    }
    const formData = new FormData();
    formData.append("file", file);
    return request<SchoolReportAnalysis>("/api/v1/school-reports", {
      body: formData,
      method: "POST",
    });
  },

  async confirmSchoolReport(
    grades: ReviewGrade[],
  ): Promise<ConfirmReportResult> {
    if (!API_BASE_URL) {
      throw new Error("Connect the WIJHA backend to save grades.");
    }
    return request<ConfirmReportResult>("/api/v1/school-reports/confirm", {
      body: JSON.stringify({
        grades: grades.map((g) => ({
          subject: g.subject,
          grade: g.grade,
          max_grade: g.maxGrade,
        })),
      }),
      method: "POST",
    });
  },

  async getAssistantHistory(): Promise<{ role: string; content: string }[]> {
    if (!API_BASE_URL) return [];
    return request<{ role: string; content: string }[]>("/assistant/history");
  },

  async sendAssistantMessage(
    message: string,
    language: Language,
  ): Promise<{ reply: string }> {
    if (!API_BASE_URL) {
      const reply = {
        en: "The AI guide will be available once the WIJHA backend is connected.",
        fr: "Le guide IA sera disponible après la connexion au backend WIJHA.",
        ar: "سيصبح المرشد الذكي متاحاً بعد ربط خادم WIJHA.",
      }[language];
      return Promise.resolve({
        reply,
      });
    }
    return request<{ reply: string }>("/api/v1/assistant/messages", {
      body: JSON.stringify({ message, language }),
      method: "POST",
    });
  },

  async streamAssistantMessage(
    message: string,
    language: Language,
    onChunk: (text: string) => void,
  ): Promise<void> {
    if (!API_BASE_URL) {
      onChunk(
        {
          en: "The AI guide will be available once the WIJHA backend is connected.",
          fr: "Le guide IA sera disponible après la connexion au backend WIJHA.",
          ar: "سيصبح المرشد الذكي متاحاً بعد ربط خادم WIJHA.",
        }[language],
      );
      return;
    }

    let token: string | null = null;
    if (typeof window !== "undefined") {
      const supabase = createSupabaseClient();
      const { data } = await supabase.auth.getSession();
      token = data.session?.access_token ?? null;
    }

    const response = await fetch(`${API_BASE_URL}/assistant/chat/stream`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ message, language }),
    });

    if (!response.ok || !response.body) {
      let detail = "";
      try {
        const body = await response.clone().json();
        if (body && typeof body.detail === "string") detail = body.detail;
      } catch {
        // Non-JSON error body.
      }
      throw new Error(
        detail || `API request failed with status ${response.status}`,
      );
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      const text = decoder.decode(value, { stream: true });
      if (text) onChunk(text);
    }
  },
};
