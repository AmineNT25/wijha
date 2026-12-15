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
    age: number;
  };
  profileCompletion: number;
  average: number;
  discoveredCareers: number;
  interests: { name: string; score: number }[];
  subjects: { name: string; score: number; trend: number }[];
  careers: Career[];
}

export interface DashboardResult {
  data: DashboardData;
  source: "api" | "demo";
}

export interface SchoolReportAsset {
  uri: string;
  name: string;
  mimeType: string;
}
