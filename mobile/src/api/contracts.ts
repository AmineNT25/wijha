export interface Career {
  id: string;
  title: string;
  category: string;
  description: string;
  match: number;
  studyYears: number;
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
  interests: { name: string; score: number }[];
  subjects: { name: string; score: number; trend: number }[];
  careers: Career[];
}

export interface SchoolReportAsset {
  uri: string;
  name: string;
  mimeType: string;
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
