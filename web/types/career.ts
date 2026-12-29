export type Language = "fr" | "en" | "ar";
export type UserRole = "child" | "parent";
export type SpacePage =
  | "dashboard"
  | "careers"
  | "bulletins"
  | "goals"
  | "assistant";

export interface Career {
  id: string;
  title: string;
  category: string;
  initials: string;
  match: number;
  studyYears: number;
  description: string;
  longDescription: string;
  color: string;
}

export interface Subject {
  name: string;
  score: number;
  trend: number;
}

export interface Interest {
  name: string;
  score: number;
}

export interface DashboardData {
  user: {
    id: string;
    firstName: string;
    age: number | null;
  };
  profileCompletion: number;
  average: number;
  discoveredCareers: number;
  favoritesCount: number;
  interests: Interest[];
  subjects: Subject[];
  careers: Career[];
}

export interface SchoolReportAnalysis {
  jobId: string;
  status: "review_required";
  notes: Record<string, number>;
  maxGrade: number;
  existingSubjects: string[];
  validated: false;
}

export interface ReviewGrade {
  subject: string;
  grade: number;
  maxGrade: number;
}

export interface ConfirmReportResult {
  status: "saved";
  saved: Record<string, number>;
  validated: true;
}
