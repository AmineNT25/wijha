import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import {
  buildDemoSeedBundle,
  DEMO_ACCOUNT_OPTIONS,
} from "@/data/demoSeedData";
import type {
  DemoActivityEntry,
  DemoCareer,
  DemoCareerRecommendation,
  DemoGoal,
  DemoInterest,
  DemoSchool,
  DemoSnapshot,
  DemoStudent,
  DemoSubjectResult,
  DemoUser,
} from "@/types/demo";
import { isAdminPasscodeRequired } from "./session";
import { computeCohortStats } from "./stats";
import {
  currentMonthShort,
  DemoError,
  makeInitials,
  type ActorContext,
  type CreateCareerInput,
  type CreateGoalInput,
  type CreateInterestInput,
  type CreateSchoolInput,
  type CreateStudentInput,
  type CreateSubjectInput,
  type DemoRepository,
  type UpdateCareerInput,
  type UpdateGoalInput,
  type UpdateInterestInput,
  type UpdateSchoolInput,
  type UpdateStudentInput,
  type UpdateSubjectInput,
  type UpsertRecommendationInput,
} from "./types";

const globalForSqlite = globalThis as unknown as {
  __wijhaDemoSqlite?: DatabaseSync;
};

function getSqliteDb(): DatabaseSync {
  if (globalForSqlite.__wijhaDemoSqlite) {
    return globalForSqlite.__wijhaDemoSqlite;
  }

  const customPath = process.env.DEMO_SQLITE_PATH;
  const dbPath = customPath
    ? path.resolve(customPath)
    : path.join(process.cwd(), ".local-demo", "wijha-demo.sqlite");
  mkdirSync(path.dirname(dbPath), { recursive: true });

  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS demo_meta (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      revision INTEGER NOT NULL DEFAULT 1,
      last_reset_at TEXT,
      last_reset_by TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS demo_users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('student', 'parent', 'admin')),
      is_demo INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS demo_schools (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE COLLATE NOCASE,
      city TEXT NOT NULL,
      level_type TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS demo_students (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE REFERENCES demo_users(id) ON DELETE CASCADE,
      parent_user_id TEXT REFERENCES demo_users(id) ON DELETE SET NULL,
      school_id TEXT REFERENCES demo_schools(id) ON DELETE SET NULL,
      full_name TEXT NOT NULL,
      first_name TEXT NOT NULL,
      age INTEGER,
      school_level TEXT NOT NULL,
      preferred_language TEXT NOT NULL DEFAULT 'fr',
      profile_completion INTEGER NOT NULL DEFAULT 0,
      is_demo INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS demo_school_results (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL REFERENCES demo_students(id) ON DELETE CASCADE,
      subject TEXT NOT NULL,
      score REAL NOT NULL,
      max_score REAL NOT NULL DEFAULT 20,
      term TEXT NOT NULL,
      trend REAL NOT NULL DEFAULT 0,
      validated_by_parent INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      UNIQUE(student_id, subject, term)
    );

    CREATE TABLE IF NOT EXISTS demo_interests (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL REFERENCES demo_students(id) ON DELETE CASCADE,
      category TEXT NOT NULL,
      score INTEGER NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(student_id, category)
    );

    CREATE TABLE IF NOT EXISTS demo_careers (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      title TEXT NOT NULL UNIQUE COLLATE NOCASE,
      category TEXT NOT NULL,
      initials TEXT NOT NULL,
      study_years INTEGER NOT NULL DEFAULT 5,
      description TEXT NOT NULL,
      long_description TEXT NOT NULL,
      color TEXT NOT NULL DEFAULT '#10285F',
      min_average_recommended REAL NOT NULL DEFAULT 10,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS demo_career_recommendations (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL REFERENCES demo_students(id) ON DELETE CASCADE,
      career_id TEXT NOT NULL REFERENCES demo_careers(id) ON DELETE CASCADE,
      is_discovered INTEGER NOT NULL DEFAULT 1,
      is_favorite INTEGER NOT NULL DEFAULT 0,
      match_score INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      UNIQUE(student_id, career_id)
    );

    CREATE TABLE IF NOT EXISTS demo_goals (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL REFERENCES demo_students(id) ON DELETE CASCADE,
      title_fr TEXT NOT NULL,
      title_en TEXT NOT NULL,
      title_ar TEXT NOT NULL,
      progress INTEGER NOT NULL DEFAULT 0,
      completed_month TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS demo_activity_log (
      id TEXT PRIMARY KEY,
      actor_name TEXT NOT NULL,
      actor_role TEXT NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_label TEXT NOT NULL,
      client_id TEXT,
      created_at TEXT NOT NULL
    );
  `);

  globalForSqlite.__wijhaDemoSqlite = db;
  return db;
}

function mapSqliteError(err: unknown, fallback: string): DemoError {
  const message = err instanceof Error ? err.message : String(err);
  if (message.includes("UNIQUE constraint failed")) {
    return new DemoError("A record with the same unique value already exists.", 409);
  }
  if (message.includes("FOREIGN KEY constraint failed")) {
    return new DemoError("Referenced record does not exist.", 400);
  }
  return new DemoError(message || fallback, 500);
}

/**
 * Local development / testing persistent SQLite repository.
 * NEVER used on Vercel — Supabase PostgreSQL is mandatory in production deployments.
 */
export class SqliteDemoRepository implements DemoRepository {
  readonly driver = "local-sqlite" as const;

  private get db(): DatabaseSync {
    const db = getSqliteDb();
    const row = db
      .prepare("SELECT COUNT(*) as count FROM demo_users")
      .get() as { count: number };
    if (row.count === 0) {
      this.seedInternal(
        db,
        { name: "System", role: "system", clientId: null },
        false,
      );
    }
    return db;
  }

  private bumpAndLog(
    db: DatabaseSync,
    actor: ActorContext,
    action: DemoActivityEntry["action"],
    entityType: DemoActivityEntry["entityType"],
    entityLabel: string,
  ): number {
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO demo_activity_log (id, actor_name, actor_role, action, entity_type, entity_label, client_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      `act_${randomUUID()}`,
      actor.name,
      actor.role,
      action,
      entityType,
      entityLabel,
      actor.clientId,
      now,
    );

    const existing = db
      .prepare("SELECT revision FROM demo_meta WHERE id = 1")
      .get() as { revision: number } | undefined;
    const nextRevision = (existing?.revision ?? 0) + 1;
    db.prepare(
      `INSERT INTO demo_meta (id, revision, updated_at) VALUES (1, ?, ?)
       ON CONFLICT(id) DO UPDATE SET revision = excluded.revision, updated_at = excluded.updated_at`,
    ).run(nextRevision, now);
    return nextRevision;
  }

  private seedInternal(
    db: DatabaseSync,
    actor: ActorContext,
    clearFirst: boolean,
  ): number {
    const seed = buildDemoSeedBundle();
    db.exec("BEGIN IMMEDIATE");
    try {
      if (clearFirst) {
        for (const table of [
          "demo_activity_log",
          "demo_goals",
          "demo_career_recommendations",
          "demo_interests",
          "demo_school_results",
          "demo_students",
          "demo_careers",
          "demo_schools",
          "demo_users",
        ]) {
          db.exec(`DELETE FROM ${table}`);
        }
      }

      const insertUser = db.prepare(
        `INSERT OR IGNORE INTO demo_users (id, email, full_name, role, is_demo, created_at)
         VALUES (?, ?, ?, ?, 1, ?)`,
      );
      for (const u of seed.users) {
        insertUser.run(u.id, u.email, u.fullName, u.role, u.createdAt);
      }

      const insertSchool = db.prepare(
        `INSERT OR IGNORE INTO demo_schools (id, name, city, level_type, created_at)
         VALUES (?, ?, ?, ?, ?)`,
      );
      for (const s of seed.schools) {
        insertSchool.run(s.id, s.name, s.city, s.levelType, s.createdAt);
      }

      const insertStudent = db.prepare(
        `INSERT OR IGNORE INTO demo_students
         (id, user_id, parent_user_id, school_id, full_name, first_name, age, school_level, preferred_language, profile_completion, is_demo, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
      );
      for (const st of seed.students) {
        insertStudent.run(
          st.id,
          st.userId,
          st.parentUserId,
          st.schoolId,
          st.fullName,
          st.firstName,
          st.age,
          st.schoolLevel,
          st.preferredLanguage,
          st.profileCompletion,
          st.createdAt,
          st.updatedAt,
        );
      }

      const insertCareer = db.prepare(
        `INSERT OR IGNORE INTO demo_careers
         (id, code, title, category, initials, study_years, description, long_description, color, min_average_recommended, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      );
      for (const c of seed.careers) {
        insertCareer.run(
          c.id,
          c.code,
          c.title,
          c.category,
          c.initials,
          c.studyYears,
          c.description,
          c.longDescription,
          c.color,
          c.minAverageRecommended,
          c.createdAt,
        );
      }

      const insertResult = db.prepare(
        `INSERT OR IGNORE INTO demo_school_results
         (id, student_id, subject, score, max_score, term, trend, validated_by_parent, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      );
      for (const r of seed.subjects) {
        insertResult.run(
          r.id,
          r.studentId,
          r.subject,
          r.score,
          r.maxScore,
          r.term,
          r.trend,
          r.validatedByParent ? 1 : 0,
          r.updatedAt,
        );
      }

      const insertInterest = db.prepare(
        `INSERT OR IGNORE INTO demo_interests (id, student_id, category, score, updated_at)
         VALUES (?, ?, ?, ?, ?)`,
      );
      for (const i of seed.interests) {
        insertInterest.run(i.id, i.studentId, i.category, i.score, i.updatedAt);
      }

      const insertRec = db.prepare(
        `INSERT OR IGNORE INTO demo_career_recommendations
         (id, student_id, career_id, is_discovered, is_favorite, match_score, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      );
      for (const rec of seed.recommendations) {
        insertRec.run(
          rec.id,
          rec.studentId,
          rec.careerId,
          rec.isDiscovered ? 1 : 0,
          rec.isFavorite ? 1 : 0,
          rec.match,
          rec.updatedAt,
        );
      }

      const insertGoal = db.prepare(
        `INSERT OR IGNORE INTO demo_goals
         (id, student_id, title_fr, title_en, title_ar, progress, completed_month, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      );
      for (const g of seed.goals) {
        insertGoal.run(
          g.id,
          g.studentId,
          g.titleFr,
          g.titleEn,
          g.titleAr,
          g.progress,
          g.completedMonth,
          g.updatedAt,
        );
      }

      const revision = this.bumpAndLog(
        db,
        actor,
        "reset",
        "dataset",
        clearFirst ? "Demo dataset restored" : "Initial fictional seed loaded",
      );

      if (clearFirst) {
        db.prepare(
          "UPDATE demo_meta SET last_reset_at = ?, last_reset_by = ? WHERE id = 1",
        ).run(new Date().toISOString(), actor.name);
      }

      db.exec("COMMIT");
      return revision;
    } catch (err) {
      db.exec("ROLLBACK");
      throw mapSqliteError(err, "Failed seeding local SQLite demo database.");
    }
  }

  async getRevision(): Promise<number> {
    const row = this.db
      .prepare("SELECT revision FROM demo_meta WHERE id = 1")
      .get() as { revision: number } | undefined;
    return Number(row?.revision ?? 1);
  }

  async getSnapshot(): Promise<DemoSnapshot> {
    const db = this.db;
    const metaRow = db
      .prepare("SELECT * FROM demo_meta WHERE id = 1")
      .get() as Record<string, unknown> | undefined;

    const usersRows = db
      .prepare("SELECT * FROM demo_users ORDER BY created_at ASC")
      .all() as Record<string, unknown>[];
    const users: DemoUser[] = usersRows.map((u) => ({
      id: String(u.id),
      email: String(u.email),
      fullName: String(u.full_name),
      role: u.role as DemoUser["role"],
      isDemo: true,
      createdAt: String(u.created_at),
    }));
    const emailMap = new Map(users.map((u) => [u.id, u.email]));

    const schools: DemoSchool[] = (
      db.prepare("SELECT * FROM demo_schools ORDER BY name ASC").all() as Record<string, unknown>[]
    ).map((s) => ({
      id: String(s.id),
      name: String(s.name),
      city: String(s.city),
      levelType: String(s.level_type),
      createdAt: String(s.created_at),
    }));

    const students: DemoStudent[] = (
      db.prepare("SELECT * FROM demo_students ORDER BY created_at ASC").all() as Record<string, unknown>[]
    ).map((st) => ({
      id: String(st.id),
      userId: String(st.user_id),
      email: emailMap.get(String(st.user_id)) ?? "",
      parentUserId: st.parent_user_id ? String(st.parent_user_id) : null,
      schoolId: st.school_id ? String(st.school_id) : null,
      fullName: String(st.full_name),
      firstName: String(st.first_name),
      age: st.age === null || st.age === undefined ? null : Number(st.age),
      schoolLevel: st.school_level as DemoStudent["schoolLevel"],
      preferredLanguage: st.preferred_language as DemoStudent["preferredLanguage"],
      profileCompletion: Number(st.profile_completion),
      isDemo: true,
      createdAt: String(st.created_at),
      updatedAt: String(st.updated_at),
    }));

    const subjects: DemoSubjectResult[] = (
      db.prepare("SELECT * FROM demo_school_results ORDER BY subject ASC").all() as Record<string, unknown>[]
    ).map((r) => ({
      id: String(r.id),
      studentId: String(r.student_id),
      subject: String(r.subject),
      score: Number(r.score),
      maxScore: Number(r.max_score),
      term: String(r.term),
      trend: Number(r.trend),
      validatedByParent: Boolean(r.validated_by_parent),
      updatedAt: String(r.updated_at),
    }));

    const interests: DemoInterest[] = (
      db.prepare("SELECT * FROM demo_interests ORDER BY score DESC").all() as Record<string, unknown>[]
    ).map((i) => ({
      id: String(i.id),
      studentId: String(i.student_id),
      category: String(i.category),
      score: Number(i.score),
      updatedAt: String(i.updated_at),
    }));

    const careers: DemoCareer[] = (
      db.prepare("SELECT * FROM demo_careers ORDER BY created_at ASC").all() as Record<string, unknown>[]
    ).map((c) => ({
      id: String(c.id),
      code: String(c.code),
      title: String(c.title),
      category: String(c.category),
      initials: String(c.initials),
      studyYears: Number(c.study_years),
      description: String(c.description),
      longDescription: String(c.long_description),
      color: String(c.color),
      minAverageRecommended: Number(c.min_average_recommended),
      createdAt: String(c.created_at),
    }));

    const recommendations: DemoCareerRecommendation[] = (
      db
        .prepare("SELECT * FROM demo_career_recommendations ORDER BY match_score DESC")
        .all() as Record<string, unknown>[]
    ).map((rec) => ({
      id: String(rec.id),
      studentId: String(rec.student_id),
      careerId: String(rec.career_id),
      isDiscovered: Boolean(rec.is_discovered),
      isFavorite: Boolean(rec.is_favorite),
      match: Number(rec.match_score),
      updatedAt: String(rec.updated_at),
    }));

    const goals: DemoGoal[] = (
      db.prepare("SELECT * FROM demo_goals ORDER BY updated_at ASC").all() as Record<string, unknown>[]
    ).map((g) => ({
      id: String(g.id),
      studentId: String(g.student_id),
      titleFr: String(g.title_fr),
      titleEn: String(g.title_en),
      titleAr: String(g.title_ar),
      progress: Number(g.progress),
      completedMonth: g.completed_month ? String(g.completed_month) : null,
      updatedAt: String(g.updated_at),
    }));

    const activity: DemoActivityEntry[] = (
      db
        .prepare("SELECT * FROM demo_activity_log ORDER BY created_at DESC LIMIT 20")
        .all() as Record<string, unknown>[]
    ).map((a) => ({
      id: String(a.id),
      actorName: String(a.actor_name),
      actorRole: a.actor_role as DemoActivityEntry["actorRole"],
      action: a.action as DemoActivityEntry["action"],
      entityType: a.entity_type as DemoActivityEntry["entityType"],
      entityLabel: String(a.entity_label),
      clientId: a.client_id ? String(a.client_id) : null,
      createdAt: String(a.created_at),
    }));

    return {
      meta: {
        revision: Number(metaRow?.revision ?? 1),
        storageDriver: this.driver,
        realtimeEnabled: false,
        lastResetAt: metaRow?.last_reset_at ? String(metaRow.last_reset_at) : null,
        lastResetBy: metaRow?.last_reset_by ? String(metaRow.last_reset_by) : null,
        updatedAt: metaRow?.updated_at
          ? String(metaRow.updated_at)
          : new Date().toISOString(),
      },
      users,
      schools,
      students,
      subjects,
      interests,
      careers,
      recommendations,
      goals,
      activity,
      stats: computeCohortStats({
        users,
        schools,
        students,
        subjects,
        interests,
        careers,
        recommendations,
        goals,
      }),
      availableAccounts: DEMO_ACCOUNT_OPTIONS,
      adminPasscodeRequired: isAdminPasscodeRequired(),
    };
  }

  async createStudent(input: CreateStudentInput, actor: ActorContext) {
    const db = this.db;
    const id = `usr_${randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    const firstName = input.fullName.split(/\s+/)[0] || input.fullName;

    db.exec("BEGIN IMMEDIATE");
    try {
      db.prepare(
        `INSERT INTO demo_users (id, email, full_name, role, is_demo, created_at)
         VALUES (?, ?, ?, 'student', 1, ?)`,
      ).run(id, input.email, input.fullName, now);

      db.prepare(
        `INSERT INTO demo_students
         (id, user_id, parent_user_id, school_id, full_name, first_name, age, school_level, preferred_language, profile_completion, is_demo, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 40, 1, ?, ?)`,
      ).run(
        id,
        id,
        input.parentUserId,
        input.schoolId,
        input.fullName,
        firstName,
        input.age,
        input.schoolLevel,
        input.preferredLanguage,
        now,
        now,
      );

      const revision = this.bumpAndLog(db, actor, "created", "student", input.fullName);
      db.exec("COMMIT");
      return { id, revision };
    } catch (err) {
      db.exec("ROLLBACK");
      throw mapSqliteError(err, "Failed creating demo student.");
    }
  }

  async updateStudent(id: string, input: UpdateStudentInput, actor: ActorContext) {
    const db = this.db;
    const existing = db
      .prepare("SELECT * FROM demo_students WHERE id = ?")
      .get(id) as Record<string, unknown> | undefined;
    if (!existing) throw new DemoError("Student not found.", 404);

    const nextName = input.fullName ?? String(existing.full_name);
    const nextFirstName = nextName.split(/\s+/)[0] || nextName;

    db.exec("BEGIN IMMEDIATE");
    try {
      if (input.email) {
        db.prepare("UPDATE demo_users SET email = ? WHERE id = ?").run(
          input.email,
          existing.user_id,
        );
      }
      if (input.fullName) {
        db.prepare("UPDATE demo_users SET full_name = ? WHERE id = ?").run(
          nextName,
          existing.user_id,
        );
      }

      db.prepare(
        `UPDATE demo_students SET
          full_name = ?,
          first_name = ?,
          age = ?,
          school_id = ?,
          school_level = ?,
          preferred_language = ?,
          parent_user_id = ?,
          updated_at = ?
         WHERE id = ?`,
      ).run(
        nextName,
        nextFirstName,
        input.age !== undefined ? input.age : existing.age,
        input.schoolId !== undefined ? input.schoolId : existing.school_id,
        input.schoolLevel ?? existing.school_level,
        input.preferredLanguage ?? existing.preferred_language,
        input.parentUserId !== undefined
          ? input.parentUserId
          : existing.parent_user_id,
        new Date().toISOString(),
        id,
      );

      const revision = this.bumpAndLog(db, actor, "updated", "student", nextName);
      db.exec("COMMIT");
      return { revision };
    } catch (err) {
      db.exec("ROLLBACK");
      throw mapSqliteError(err, "Failed updating demo student.");
    }
  }

  async deleteStudent(id: string, actor: ActorContext) {
    const db = this.db;
    const existing = db
      .prepare("SELECT id, user_id, full_name FROM demo_students WHERE id = ?")
      .get(id) as { id: string; user_id: string; full_name: string } | undefined;
    if (!existing) throw new DemoError("Student not found.", 404);

    db.exec("BEGIN IMMEDIATE");
    try {
      db.prepare("DELETE FROM demo_users WHERE id = ?").run(existing.user_id);
      const revision = this.bumpAndLog(
        db,
        actor,
        "deleted",
        "student",
        existing.full_name,
      );
      db.exec("COMMIT");
      return { revision };
    } catch (err) {
      db.exec("ROLLBACK");
      throw mapSqliteError(err, "Failed deleting demo student.");
    }
  }

  async createSchool(input: CreateSchoolInput, actor: ActorContext) {
    const db = this.db;
    const id = `school_${randomUUID().slice(0, 8)}`;
    try {
      db.prepare(
        `INSERT INTO demo_schools (id, name, city, level_type, created_at)
         VALUES (?, ?, ?, ?, ?)`,
      ).run(id, input.name, input.city, input.levelType, new Date().toISOString());
      const revision = this.bumpAndLog(db, actor, "created", "school", input.name);
      return { id, revision };
    } catch (err) {
      throw mapSqliteError(err, "Failed creating school.");
    }
  }

  async updateSchool(id: string, input: UpdateSchoolInput, actor: ActorContext) {
    const db = this.db;
    const existing = db
      .prepare("SELECT * FROM demo_schools WHERE id = ?")
      .get(id) as Record<string, unknown> | undefined;
    if (!existing) throw new DemoError("School not found.", 404);
    const nextName = input.name ?? String(existing.name);
    try {
      db.prepare(
        "UPDATE demo_schools SET name = ?, city = ?, level_type = ? WHERE id = ?",
      ).run(
        nextName,
        input.city ?? existing.city,
        input.levelType ?? existing.level_type,
        id,
      );
      const revision = this.bumpAndLog(db, actor, "updated", "school", nextName);
      return { revision };
    } catch (err) {
      throw mapSqliteError(err, "Failed updating school.");
    }
  }

  async deleteSchool(id: string, actor: ActorContext) {
    const db = this.db;
    const existing = db
      .prepare("SELECT id, name FROM demo_schools WHERE id = ?")
      .get(id) as { id: string; name: string } | undefined;
    if (!existing) throw new DemoError("School not found.", 404);
    db.prepare("DELETE FROM demo_schools WHERE id = ?").run(id);
    const revision = this.bumpAndLog(db, actor, "deleted", "school", existing.name);
    return { revision };
  }

  async createSubject(input: CreateSubjectInput, actor: ActorContext) {
    const db = this.db;
    const id = `subj_${randomUUID().slice(0, 8)}`;
    try {
      db.prepare(
        `INSERT INTO demo_school_results
         (id, student_id, subject, score, max_score, term, trend, validated_by_parent, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        id,
        input.studentId,
        input.subject,
        input.score,
        input.maxScore,
        input.term,
        input.trend,
        input.validatedByParent ? 1 : 0,
        new Date().toISOString(),
      );
      const revision = this.bumpAndLog(
        db,
        actor,
        "created",
        "subject",
        `${input.subject} (${input.score}/${input.maxScore})`,
      );
      return { id, revision };
    } catch (err) {
      throw mapSqliteError(err, "Failed adding subject grade.");
    }
  }

  async updateSubject(id: string, input: UpdateSubjectInput, actor: ActorContext) {
    const db = this.db;
    const existing = db
      .prepare("SELECT * FROM demo_school_results WHERE id = ?")
      .get(id) as Record<string, unknown> | undefined;
    if (!existing) throw new DemoError("Subject grade not found.", 404);

    const nextSubject = input.subject ?? String(existing.subject);
    const nextScore = input.score ?? Number(existing.score);
    const nextMax = input.maxScore ?? Number(existing.max_score);
    try {
      db.prepare(
        `UPDATE demo_school_results SET
          subject = ?, score = ?, max_score = ?, term = ?, trend = ?, validated_by_parent = ?, updated_at = ?
         WHERE id = ?`,
      ).run(
        nextSubject,
        nextScore,
        nextMax,
        input.term ?? existing.term,
        input.trend ?? existing.trend,
        (input.validatedByParent ?? Boolean(existing.validated_by_parent)) ? 1 : 0,
        new Date().toISOString(),
        id,
      );
      const revision = this.bumpAndLog(
        db,
        actor,
        "updated",
        "subject",
        `${nextSubject} (${nextScore}/${nextMax})`,
      );
      return { revision };
    } catch (err) {
      throw mapSqliteError(err, "Failed updating subject grade.");
    }
  }

  async deleteSubject(id: string, actor: ActorContext) {
    const db = this.db;
    const existing = db
      .prepare("SELECT id, subject FROM demo_school_results WHERE id = ?")
      .get(id) as { id: string; subject: string } | undefined;
    if (!existing) throw new DemoError("Subject grade not found.", 404);
    db.prepare("DELETE FROM demo_school_results WHERE id = ?").run(id);
    const revision = this.bumpAndLog(db, actor, "deleted", "subject", existing.subject);
    return { revision };
  }

  async createInterest(input: CreateInterestInput, actor: ActorContext) {
    const db = this.db;
    const id = `int_${randomUUID().slice(0, 8)}`;
    try {
      db.prepare(
        `INSERT INTO demo_interests (id, student_id, category, score, updated_at)
         VALUES (?, ?, ?, ?, ?)`,
      ).run(id, input.studentId, input.category, input.score, new Date().toISOString());
      const revision = this.bumpAndLog(
        db,
        actor,
        "created",
        "interest",
        `${input.category} (${input.score}%)`,
      );
      return { id, revision };
    } catch (err) {
      throw mapSqliteError(err, "Failed adding interest.");
    }
  }

  async updateInterest(id: string, input: UpdateInterestInput, actor: ActorContext) {
    const db = this.db;
    const existing = db
      .prepare("SELECT * FROM demo_interests WHERE id = ?")
      .get(id) as Record<string, unknown> | undefined;
    if (!existing) throw new DemoError("Interest not found.", 404);

    const nextCategory = input.category ?? String(existing.category);
    const nextScore = input.score ?? Number(existing.score);
    try {
      db.prepare(
        "UPDATE demo_interests SET category = ?, score = ?, updated_at = ? WHERE id = ?",
      ).run(nextCategory, nextScore, new Date().toISOString(), id);
      const revision = this.bumpAndLog(
        db,
        actor,
        "updated",
        "interest",
        `${nextCategory} (${nextScore}%)`,
      );
      return { revision };
    } catch (err) {
      throw mapSqliteError(err, "Failed updating interest.");
    }
  }

  async deleteInterest(id: string, actor: ActorContext) {
    const db = this.db;
    const existing = db
      .prepare("SELECT id, category FROM demo_interests WHERE id = ?")
      .get(id) as { id: string; category: string } | undefined;
    if (!existing) throw new DemoError("Interest not found.", 404);
    db.prepare("DELETE FROM demo_interests WHERE id = ?").run(id);
    const revision = this.bumpAndLog(db, actor, "deleted", "interest", existing.category);
    return { revision };
  }

  async createCareer(input: CreateCareerInput, actor: ActorContext) {
    const db = this.db;
    const id = `career_${randomUUID().slice(0, 8)}`;
    const initials = makeInitials(input.title);
    const now = new Date().toISOString();
    try {
      db.prepare(
        `INSERT INTO demo_careers
         (id, code, title, category, initials, study_years, description, long_description, color, min_average_recommended, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        id,
        initials,
        input.title,
        input.category,
        initials,
        input.studyYears,
        input.description,
        input.longDescription || input.description,
        input.color,
        input.minAverageRecommended,
        now,
      );
      if (input.studentId) {
        db.prepare(
          `INSERT OR REPLACE INTO demo_career_recommendations
           (id, student_id, career_id, is_discovered, is_favorite, match_score, updated_at)
           VALUES (?, ?, ?, 1, 0, ?, ?)`,
        ).run(
          `rec_${randomUUID().slice(0, 8)}`,
          input.studentId,
          id,
          input.initialMatch ?? 75,
          now,
        );
      }
      const revision = this.bumpAndLog(db, actor, "created", "career", input.title);
      return { id, revision };
    } catch (err) {
      throw mapSqliteError(err, "Failed creating career.");
    }
  }

  async updateCareer(id: string, input: UpdateCareerInput, actor: ActorContext) {
    const db = this.db;
    const existing = db
      .prepare("SELECT * FROM demo_careers WHERE id = ?")
      .get(id) as Record<string, unknown> | undefined;
    if (!existing) throw new DemoError("Career not found.", 404);
    const nextTitle = input.title ?? String(existing.title);
    const initials = makeInitials(nextTitle);
    try {
      db.prepare(
        `UPDATE demo_careers SET
          title = ?, code = ?, initials = ?, category = ?, study_years = ?,
          description = ?, long_description = ?, color = ?, min_average_recommended = ?
         WHERE id = ?`,
      ).run(
        nextTitle,
        initials,
        initials,
        input.category ?? existing.category,
        input.studyYears ?? existing.study_years,
        input.description ?? existing.description,
        input.longDescription ?? existing.long_description,
        input.color ?? existing.color,
        input.minAverageRecommended ?? existing.min_average_recommended,
        id,
      );
      const revision = this.bumpAndLog(db, actor, "updated", "career", nextTitle);
      return { revision };
    } catch (err) {
      throw mapSqliteError(err, "Failed updating career.");
    }
  }

  async deleteCareer(id: string, actor: ActorContext) {
    const db = this.db;
    const existing = db
      .prepare("SELECT id, title FROM demo_careers WHERE id = ?")
      .get(id) as { id: string; title: string } | undefined;
    if (!existing) throw new DemoError("Career not found.", 404);
    db.prepare("DELETE FROM demo_careers WHERE id = ?").run(id);
    const revision = this.bumpAndLog(db, actor, "deleted", "career", existing.title);
    return { revision };
  }

  async upsertRecommendation(input: UpsertRecommendationInput, actor: ActorContext) {
    const db = this.db;
    const career = db
      .prepare("SELECT title FROM demo_careers WHERE id = ?")
      .get(input.careerId) as { title: string } | undefined;
    if (!career) throw new DemoError("Career not found.", 404);

    const existing = db
      .prepare(
        "SELECT * FROM demo_career_recommendations WHERE student_id = ? AND career_id = ?",
      )
      .get(input.studentId, input.careerId) as Record<string, unknown> | undefined;

    try {
      if (existing) {
        db.prepare(
          `UPDATE demo_career_recommendations SET
            is_discovered = ?, is_favorite = ?, match_score = ?, updated_at = ?
           WHERE id = ?`,
        ).run(
          (input.isDiscovered ?? Boolean(existing.is_discovered)) ? 1 : 0,
          (input.isFavorite ?? Boolean(existing.is_favorite)) ? 1 : 0,
          input.match ?? Number(existing.match_score),
          new Date().toISOString(),
          existing.id,
        );
      } else {
        db.prepare(
          `INSERT INTO demo_career_recommendations
           (id, student_id, career_id, is_discovered, is_favorite, match_score, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
        ).run(
          `rec_${randomUUID().slice(0, 8)}`,
          input.studentId,
          input.careerId,
          (input.isDiscovered ?? true) ? 1 : 0,
          (input.isFavorite ?? false) ? 1 : 0,
          input.match ?? 75,
          new Date().toISOString(),
        );
      }
      const revision = this.bumpAndLog(
        db,
        actor,
        "updated",
        "recommendation",
        career.title,
      );
      return { revision };
    } catch (err) {
      throw mapSqliteError(err, "Failed updating recommendation.");
    }
  }

  async createGoal(input: CreateGoalInput, actor: ActorContext) {
    const db = this.db;
    const id = `goal_${randomUUID().slice(0, 8)}`;
    const completedMonth =
      input.progress >= 100
        ? input.completedMonth || currentMonthShort()
        : null;
    try {
      db.prepare(
        `INSERT INTO demo_goals (id, student_id, title_fr, title_en, title_ar, progress, completed_month, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        id,
        input.studentId,
        input.titleFr || input.title,
        input.titleEn || input.title,
        input.titleAr || input.title,
        input.progress,
        completedMonth,
        new Date().toISOString(),
      );
      const revision = this.bumpAndLog(db, actor, "created", "goal", input.title);
      return { id, revision };
    } catch (err) {
      throw mapSqliteError(err, "Failed creating goal.");
    }
  }

  async updateGoal(id: string, input: UpdateGoalInput, actor: ActorContext) {
    const db = this.db;
    const existing = db
      .prepare("SELECT * FROM demo_goals WHERE id = ?")
      .get(id) as Record<string, unknown> | undefined;
    if (!existing) throw new DemoError("Goal not found.", 404);

    const nextProgress = input.progress ?? Number(existing.progress);
    const nextMonth =
      nextProgress >= 100
        ? input.completedMonth ||
          (existing.completed_month ? String(existing.completed_month) : null) ||
          currentMonthShort()
        : null;
    const nextTitle = input.title ?? input.titleEn ?? String(existing.title_en);

    db.prepare(
      `UPDATE demo_goals SET
        title_fr = ?, title_en = ?, title_ar = ?, progress = ?, completed_month = ?, updated_at = ?
       WHERE id = ?`,
    ).run(
      input.titleFr ?? input.title ?? existing.title_fr,
      input.titleEn ?? input.title ?? existing.title_en,
      input.titleAr ?? input.title ?? existing.title_ar,
      nextProgress,
      nextMonth,
      new Date().toISOString(),
      id,
    );
    const revision = this.bumpAndLog(db, actor, "updated", "goal", nextTitle);
    return { revision };
  }

  async deleteGoal(id: string, actor: ActorContext) {
    const db = this.db;
    const existing = db
      .prepare("SELECT id, title_en FROM demo_goals WHERE id = ?")
      .get(id) as { id: string; title_en: string } | undefined;
    if (!existing) throw new DemoError("Goal not found.", 404);
    db.prepare("DELETE FROM demo_goals WHERE id = ?").run(id);
    const revision = this.bumpAndLog(db, actor, "deleted", "goal", existing.title_en);
    return { revision };
  }

  async resetDataset(actor: ActorContext) {
    const revision = this.seedInternal(this.db, actor, true);
    return { revision };
  }
}
