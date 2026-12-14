export type Language = "fr" | "en" | "ar";
export type UserRole = "child" | "parent";
export type Page = "dashboard" | "school" | "careers" | "assistant" | "reports";

export type Career = {
  id: string;
  title: string;
  category: string;
  initials: string;
  match: number;
  studyYears: number;
  description: string;
  longDescription: string;
  color: string;
};

export type Subject = {
  name: string;
  score: number;
  trend: number;
};

export type Interest = {
  name: string;
  score: number;
};

export type DashboardData = {
  user: {
    id: string;
    firstName: string;
    age: number;
  };
  profileCompletion: number;
  average: number;
  discoveredCareers: number;
  interests: Interest[];
  subjects: Subject[];
  careers: Career[];
};
