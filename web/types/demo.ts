import type { DashboardData, Language } from "@/types/career";

export type DemoRole = "student" | "parent" | "admin";
export type DemoStorageDriver = "supabase" | "local-sqlite";
export type SchoolLevel =
  | "Primaire"
  | "Collège"
  | "Lycée"
  | "Université";

export interface DemoUser {
  id: string;
  email: string;
  fullName: string;
  role: DemoRole;
  isDemo: true;
  createdAt: string;
}

export interface DemoSchool {
  id: string;
  name: string;
  city: string;
  levelType: string;
  createdAt: string;
}

export interface DemoStudent {
  id: string;
  userId: string;
  email: string;
  parentUserId: string | null;
  schoolId: string | null;
  fullName: string;
  firstName: string;
  age: number | null;
  schoolLevel: SchoolLevel;
  preferredLanguage: Language;
  profileCompletion: number;
  isDemo: true;
  createdAt: string;
  updatedAt: string;
}

export interface DemoSubjectResult {
  id: string;
  studentId: string;
  subject: string;
  score: number;
  maxScore: number;
  term: string;
  trend: number;
  validatedByParent: boolean;
  updatedAt: string;
}

export interface DemoInterest {
  id: string;
  studentId: string;
  category: string;
  score: number;
  updatedAt: string;
}

export interface DemoCareer {
  id: string;
  code: string;
  title: string;
  category: string;
  initials: string;
  studyYears: number;
  description: string;
  longDescription: string;
  color: string;
  minAverageRecommended: number;
  createdAt: string;
}

export interface DemoCareerRecommendation {
  id: string;
  studentId: string;
  careerId: string;
  isDiscovered: boolean;
  isFavorite: boolean;
  match: number;
  updatedAt: string;
}

export interface DemoGoal {
  id: string;
  studentId: string;
  titleFr: string;
  titleEn: string;
  titleAr: string;
  progress: number;
  completedMonth: string | null;
  updatedAt: string;
}

export interface DemoActivityEntry {
  id: string;
  actorName: string;
  actorRole: DemoRole | "system";
  action: "created" | "updated" | "deleted" | "reset";
  entityType:
    | "student"
    | "school"
    | "subject"
    | "interest"
    | "career"
    | "recommendation"
    | "goal"
    | "dataset";
  entityLabel: string;
  clientId: string | null;
  createdAt: string;
}

export interface DemoMeta {
  revision: number;
  storageDriver: DemoStorageDriver;
  realtimeEnabled: boolean;
  lastResetAt: string | null;
  lastResetBy: string | null;
  updatedAt: string;
}

export interface DemoSession {
  userId: string;
  email: string;
  fullName: string;
  role: DemoRole;
  isDemo: true;
  adminPasscodeRequired: boolean;
  exp: number;
}

export interface DemoAccountOption {
  id: string;
  email: string;
  fullName: string;
  role: DemoRole;
  description: Record<Language, string>;
}

export interface DemoCohortStats {
  totalUsers: number;
  totalStudents: number;
  totalParents: number;
  totalSchools: number;
  totalCareers: number;
  totalRecommendations: number;
  totalFavorites: number;
  totalGoals: number;
  completedGoals: number;
  cohortAverage: number;
  educationLevelDistribution: { level: string; count: number }[];
  schoolDistribution: { schoolId: string; name: string; city: string; count: number }[];
  interestDistribution: { category: string; avgScore: number; count: number }[];
  topCareers: {
    careerId: string;
    title: string;
    avgMatch: number;
    favoritesCount: number;
    discoveredCount: number;
  }[];
  monthlyCompletedGoals: { month: string; count: number }[];
}

export interface DemoSnapshot {
  meta: DemoMeta;
  users: DemoUser[];
  schools: DemoSchool[];
  students: DemoStudent[];
  subjects: DemoSubjectResult[];
  interests: DemoInterest[];
  careers: DemoCareer[];
  recommendations: DemoCareerRecommendation[];
  goals: DemoGoal[];
  activity: DemoActivityEntry[];
  stats: DemoCohortStats;
  availableAccounts: DemoAccountOption[];
  adminPasscodeRequired: boolean;
}

export function computeStudentDashboardData(
  snapshot: DemoSnapshot,
  studentId: string,
): DashboardData {
  const student =
    snapshot.students.find((item) => item.id === studentId) ??
    snapshot.students[0];

  if (!student) {
    return {
      user: { id: "none", firstName: "WIJHA", age: null },
      profileCompletion: 0,
      average: 0,
      discoveredCareers: 0,
      favoritesCount: 0,
      interests: [],
      subjects: [],
      careers: [],
    };
  }

  const studentSubjects = snapshot.subjects.filter(
    (item) => item.studentId === student.id,
  );
  const average = studentSubjects.length
    ? Math.round(
        (studentSubjects.reduce(
          (sum, item) => sum + (item.score / (item.maxScore || 20)) * 20,
          0,
        ) /
          studentSubjects.length) *
          100,
      ) / 100
    : 0;

  const studentInterests = snapshot.interests
    .filter((item) => item.studentId === student.id)
    .sort((a, b) => b.score - a.score)
    .map((item) => ({ name: item.category, score: item.score }));

  const recByCareerId = new Map(
    snapshot.recommendations
      .filter((item) => item.studentId === student.id)
      .map((item) => [item.careerId, item]),
  );

  const careers = snapshot.careers
    .map((career) => {
      const rec = recByCareerId.get(career.id);
      return {
        id: career.id,
        title: career.title,
        category: career.category,
        initials: career.initials,
        match: rec?.match ?? 0,
        studyYears: career.studyYears,
        description: career.description,
        longDescription: career.longDescription,
        color: career.color,
      };
    })
    .sort((a, b) => b.match - a.match);

  const studentRecs = snapshot.recommendations.filter(
    (item) => item.studentId === student.id,
  );
  const discoveredCareers = studentRecs.filter((item) => item.isDiscovered).length;
  const favoritesCount = studentRecs.filter((item) => item.isFavorite).length;

  const checks = [
    Boolean(student.fullName),
    Boolean(student.schoolLevel),
    studentSubjects.length > 0,
    studentInterests.length > 0,
    discoveredCareers >= 3,
  ];
  const profileCompletion = Math.round(
    (checks.filter(Boolean).length / checks.length) * 100,
  );

  return {
    user: {
      id: student.id,
      firstName: student.firstName,
      age: student.age,
    },
    profileCompletion,
    average,
    discoveredCareers,
    favoritesCount,
    interests: studentInterests,
    subjects: studentSubjects.map((item) => ({
      name: item.subject,
      score: Math.round(((item.score / (item.maxScore || 20)) * 20) * 10) / 10,
      trend: item.trend,
    })),
    careers,
  };
}
