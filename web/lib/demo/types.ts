import type { Language } from "@/types/career";
import type { DemoRole, DemoSnapshot, SchoolLevel } from "@/types/demo";

export class DemoError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "DemoError";
    this.status = status;
  }
}

export const SCHOOL_LEVELS: readonly SchoolLevel[] = [
  "Primaire",
  "Collège",
  "Lycée",
  "Université",
] as const;

export const ALLOWED_LANGUAGES: readonly Language[] = ["fr", "en", "ar"] as const;

export const COMPLETED_MONTHS = [
  "Sep",
  "Oct",
  "Nov",
  "Dec",
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
] as const;

export interface ActorContext {
  name: string;
  role: DemoRole | "system";
  clientId: string | null;
}

export interface CreateStudentInput {
  fullName: string;
  email: string;
  age: number | null;
  schoolId: string | null;
  schoolLevel: SchoolLevel;
  preferredLanguage: Language;
  parentUserId: string | null;
}

export interface UpdateStudentInput {
  fullName?: string;
  email?: string;
  age?: number | null;
  schoolId?: string | null;
  schoolLevel?: SchoolLevel;
  preferredLanguage?: Language;
  parentUserId?: string | null;
}

export interface CreateSchoolInput {
  name: string;
  city: string;
  levelType: string;
}

export interface UpdateSchoolInput {
  name?: string;
  city?: string;
  levelType?: string;
}

export interface CreateSubjectInput {
  studentId: string;
  subject: string;
  score: number;
  maxScore: number;
  term: string;
  trend: number;
  validatedByParent: boolean;
}

export interface UpdateSubjectInput {
  subject?: string;
  score?: number;
  maxScore?: number;
  term?: string;
  trend?: number;
  validatedByParent?: boolean;
}

export interface CreateInterestInput {
  studentId: string;
  category: string;
  score: number;
}

export interface UpdateInterestInput {
  category?: string;
  score?: number;
}

export interface CreateCareerInput {
  title: string;
  category: string;
  studyYears: number;
  description: string;
  longDescription: string;
  color: string;
  minAverageRecommended: number;
  studentId?: string;
  initialMatch?: number;
}

export interface UpdateCareerInput {
  title?: string;
  category?: string;
  studyYears?: number;
  description?: string;
  longDescription?: string;
  color?: string;
  minAverageRecommended?: number;
}

export interface UpsertRecommendationInput {
  studentId: string;
  careerId: string;
  isDiscovered?: boolean;
  isFavorite?: boolean;
  match?: number;
}

export interface CreateGoalInput {
  studentId: string;
  title: string;
  titleFr?: string;
  titleEn?: string;
  titleAr?: string;
  progress: number;
  completedMonth?: string | null;
}

export interface UpdateGoalInput {
  title?: string;
  titleFr?: string;
  titleEn?: string;
  titleAr?: string;
  progress?: number;
  completedMonth?: string | null;
}

export interface DemoRepository {
  readonly driver: "supabase" | "local-sqlite";
  getRevision(): Promise<number>;
  getSnapshot(): Promise<DemoSnapshot>;
  createStudent(input: CreateStudentInput, actor: ActorContext): Promise<{ id: string; revision: number }>;
  updateStudent(id: string, input: UpdateStudentInput, actor: ActorContext): Promise<{ revision: number }>;
  deleteStudent(id: string, actor: ActorContext): Promise<{ revision: number }>;
  createSchool(input: CreateSchoolInput, actor: ActorContext): Promise<{ id: string; revision: number }>;
  updateSchool(id: string, input: UpdateSchoolInput, actor: ActorContext): Promise<{ revision: number }>;
  deleteSchool(id: string, actor: ActorContext): Promise<{ revision: number }>;
  createSubject(input: CreateSubjectInput, actor: ActorContext): Promise<{ id: string; revision: number }>;
  updateSubject(id: string, input: UpdateSubjectInput, actor: ActorContext): Promise<{ revision: number }>;
  deleteSubject(id: string, actor: ActorContext): Promise<{ revision: number }>;
  createInterest(input: CreateInterestInput, actor: ActorContext): Promise<{ id: string; revision: number }>;
  updateInterest(id: string, input: UpdateInterestInput, actor: ActorContext): Promise<{ revision: number }>;
  deleteInterest(id: string, actor: ActorContext): Promise<{ revision: number }>;
  createCareer(input: CreateCareerInput, actor: ActorContext): Promise<{ id: string; revision: number }>;
  updateCareer(id: string, input: UpdateCareerInput, actor: ActorContext): Promise<{ revision: number }>;
  deleteCareer(id: string, actor: ActorContext): Promise<{ revision: number }>;
  upsertRecommendation(input: UpsertRecommendationInput, actor: ActorContext): Promise<{ revision: number }>;
  createGoal(input: CreateGoalInput, actor: ActorContext): Promise<{ id: string; revision: number }>;
  updateGoal(id: string, input: UpdateGoalInput, actor: ActorContext): Promise<{ revision: number }>;
  deleteGoal(id: string, actor: ActorContext): Promise<{ revision: number }>;
  resetDataset(actor: ActorContext): Promise<{ revision: number }>;
}

export function cleanString(value: unknown, field: string, min = 1, max = 160): string {
  if (typeof value !== "string") {
    throw new DemoError(`${field} must be a string.`, 400);
  }
  const trimmed = value.trim();
  if (trimmed.length < min || trimmed.length > max) {
    throw new DemoError(`${field} must be between ${min} and ${max} characters.`, 400);
  }
  return trimmed;
}

export function cleanEmail(value: unknown): string {
  const email = cleanString(value, "Email", 5, 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new DemoError("Please enter a valid email address.", 400);
  }
  return email;
}

export function cleanNumber(
  value: unknown,
  field: string,
  min: number,
  max: number,
): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num) || num < min || num > max) {
    throw new DemoError(`${field} must be between ${min} and ${max}.`, 400);
  }
  return num;
}

export function cleanOptionalAge(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const age = Math.round(cleanNumber(value, "Age", 6, 99));
  return age;
}

export function cleanSchoolLevel(value: unknown): SchoolLevel {
  if (typeof value === "string" && (SCHOOL_LEVELS as readonly string[]).includes(value)) {
    return value as SchoolLevel;
  }
  throw new DemoError(
    `School level must be one of: ${SCHOOL_LEVELS.join(", ")}.`,
    400,
  );
}

export function cleanLanguage(value: unknown): Language {
  if (typeof value === "string" && (ALLOWED_LANGUAGES as readonly string[]).includes(value)) {
    return value as Language;
  }
  return "fr";
}

export function makeInitials(title: string): string {
  const words = title
    .replace(/['’\-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "WJ";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function currentMonthShort(): string {
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return months[new Date().getUTCMonth()] ?? "Dec";
}

export function sanitizeErrorResponse(error: unknown) {
  if (error instanceof DemoError) {
    return Response.json({ error: error.message }, { status: error.status });
  }
  console.error("[WIJHA Demo API]", error);
  const message =
    error instanceof Error ? error.message : "Unexpected server error.";
  return Response.json({ error: message }, { status: 500 });
}
