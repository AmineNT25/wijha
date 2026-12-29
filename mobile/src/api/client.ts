import * as SecureStore from "expo-secure-store";

import type {
  ConfirmReportResult,
  DashboardData,
  ReviewGrade,
  SchoolReportAnalysis,
  SchoolReportAsset,
} from "@/src/api/contracts";
import type { Language } from "@/src/i18n";
import { supabase } from "@/src/lib/supabase";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL?.replace(/\/$/, "");
const ACCESS_TOKEN_KEY = "access_token";

function getApiBaseUrl(): string {
  if (!API_BASE_URL) {
    return "";
  }

  let url: URL;
  try {
    url = new URL(API_BASE_URL);
  } catch {
    throw new ApiError("EXPO_PUBLIC_API_BASE_URL must be an absolute URL.");
  }

  const isLocalHost =
    url.hostname === "localhost" ||
    url.hostname === "127.0.0.1" ||
    url.hostname === "10.0.2.2" ||
    /^10\./.test(url.hostname) ||
    /^192\.168\./.test(url.hostname) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(url.hostname);

  if (url.protocol !== "https:" && !(__DEV__ && url.protocol === "http:" && isLocalHost)) {
    throw new ApiError("WIJHA API must use HTTPS outside local development.");
  }

  return API_BASE_URL;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    throw new ApiError("WIJHA_API_NOT_CONFIGURED");
  }

  const headers = new Headers(init?.headers);
  if (!(init?.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let token = await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  if (!token && supabase) {
    const { data } = await supabase.auth.getSession();
    token = data.session?.access_token ?? null;
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers,
  });

  if (!response.ok) {
    throw new ApiError(
      `WIJHA API request failed (${response.status}).`,
      response.status,
    );
  }

  return response.json() as Promise<T>;
}

export const careerApi = {
  async getDashboard(): Promise<DashboardData> {
    return request<DashboardData>("/api/v1/dashboard");
  },

  async uploadSchoolReport(
    asset: SchoolReportAsset,
  ): Promise<SchoolReportAnalysis> {
    if (!asset.name.toLowerCase().endsWith(".pdf")) {
      throw new ApiError("Only text-based PDF school reports are supported.");
    }
    const localFile = await fetch(asset.uri);
    if (!localFile.ok) {
      throw new ApiError("Could not read the selected school report.");
    }

    const formData = new FormData();
    const file = new Blob([await localFile.arrayBuffer()], {
      type: asset.mimeType,
    });
    formData.append("file", file, asset.name);
    return request<SchoolReportAnalysis>("/api/v1/school-reports", {
      body: formData,
      method: "POST",
    });
  },

  async confirmSchoolReport(
    grades: ReviewGrade[],
  ): Promise<ConfirmReportResult> {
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

  async sendAssistantMessage(
    message: string,
    language: Language,
  ): Promise<{ reply: string }> {
    return request<{ reply: string }>("/api/v1/assistant/messages", {
      body: JSON.stringify({ message, language }),
      method: "POST",
    });
  },
};

export function isApiConfigured(): boolean {
  return Boolean(API_BASE_URL);
}
