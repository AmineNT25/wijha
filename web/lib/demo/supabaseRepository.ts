import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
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
import { computeCohortStats } from "./stats";
import { isAdminPasscodeRequired } from "./session";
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

function mapPgError(error: { code?: string; message?: string }, fallback: string): DemoError {
  if (error.code === "23505") {
    return new DemoError("A record with the same unique value already exists.", 409);
  }
  if (error.code === "23503") {
    return new DemoError("Referenced record does not exist.", 400);
  }
  if (error.code === "42P01" || error.message?.includes("does not exist")) {
    return new DemoError(
      "Demo database tables are missing. Run supabase/migrations/20261222090000_shared_live_demo_schema.sql in Supabase first.",
      503,
    );
  }
  return new DemoError(error.message || fallback, 500);
}

export class SupabaseDemoRepository implements DemoRepository {
  readonly driver = "supabase" as const;
  private client: SupabaseClient;
  private realtimeEnabled: boolean;

  constructor(supabaseUrl: string, serviceRoleKey: string) {
    this.client = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    this.realtimeEnabled = Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    );
  }

  private async bumpAndLog(
    actor: ActorContext,
    action: DemoActivityEntry["action"],
    entityType: DemoActivityEntry["entityType"],
    entityLabel: string,
  ): Promise<number> {
    const now = new Date().toISOString();
    const { error: logError } = await this.client
      .from("demo_activity_log")
      .insert({
        id: `act_${randomUUID()}`,
        actor_name: actor.name,
        actor_role: actor.role,
        action,
        entity_type: entityType,
        entity_label: entityLabel,
        client_id: actor.clientId,
        created_at: now,
      });
    if (logError) {
      console.error("[WIJHA Demo] Failed to insert activity log:", logError.message);
    }

    const rpc = await this.client.rpc("bump_demo_revision");
    if (!rpc.error && typeof rpc.data === "number") {
      return rpc.data;
    }

    // Fallback if bump_demo_revision RPC hasn't been installed yet.
    const { data: meta } = await this.client
      .from("demo_meta")
      .select("revision")
      .eq("id", 1)
      .maybeSingle();
    const nextRev = Number(meta?.revision ?? 0) + 1;
    await this.client
      .from("demo_meta")
      .upsert(
        { id: 1, revision: nextRev, updated_at: now },
        { onConflict: "id" },
      );
    return nextRev;
  }

  private async ensureSeeded(): Promise<void> {
    const { count, error } = await this.client
      .from("demo_users")
      .select("id", { count: "exact", head: true });
    if (error) {
      throw mapPgError(error, "Unable to query demo_users.");
    }
    if ((count ?? 0) > 0) return;
    await this.seedBundle({
      name: "System",
      role: "system",
      clientId: null,
    }, false);
  }

  private async seedBundle(actor: ActorContext, clearFirst: boolean): Promise<number> {
    if (clearFirst) {
      const clearOrder = [
        "demo_activity_log",
        "demo_goals",
        "demo_career_recommendations",
        "demo_interests",
        "demo_school_results",
        "demo_students",
        "demo_careers",
        "demo_schools",
        "demo_users",
      ];
      for (const table of clearOrder) {
        const { error } = await this.client.from(table).delete().neq("id", "");
        if (error) throw mapPgError(error, `Failed clearing ${table}`);
      }
    }

    const seed = buildDemoSeedBundle();
    const upsertOrThrow = async (
      table: string,
      rows: Record<string, unknown>[],
    ) => {
      if (!rows.length) return;
      const { error } = await this.client
        .from(table)
        .upsert(rows, { onConflict: "id" });
      if (error) throw mapPgError(error, `Failed seeding ${table}`);
    };

    await upsertOrThrow(
      "demo_users",
      seed.users.map((u) => ({
        id: u.id,
        email: u.email,
        full_name: u.fullName,
        role: u.role,
        is_demo: true,
        created_at: u.createdAt,
      })),
    );
    await upsertOrThrow(
      "demo_schools",
      seed.schools.map((s) => ({
        id: s.id,
        name: s.name,
        city: s.city,
        level_type: s.levelType,
        created_at: s.createdAt,
      })),
    );
    await upsertOrThrow(
      "demo_students",
      seed.students.map((st) => ({
        id: st.id,
        user_id: st.userId,
        parent_user_id: st.parentUserId,
        school_id: st.schoolId,
        full_name: st.fullName,
        first_name: st.firstName,
        age: st.age,
        school_level: st.schoolLevel,
        preferred_language: st.preferredLanguage,
        profile_completion: st.profileCompletion,
        is_demo: true,
        created_at: st.createdAt,
        updated_at: st.updatedAt,
      })),
    );
    await upsertOrThrow(
      "demo_careers",
      seed.careers.map((c) => ({
        id: c.id,
        code: c.code,
        title: c.title,
        category: c.category,
        initials: c.initials,
        study_years: c.studyYears,
        description: c.description,
        long_description: c.longDescription,
        color: c.color,
        min_average_recommended: c.minAverageRecommended,
        created_at: c.createdAt,
      })),
    );
    await upsertOrThrow(
      "demo_school_results",
      seed.subjects.map((r) => ({
        id: r.id,
        student_id: r.studentId,
        subject: r.subject,
        score: r.score,
        max_score: r.maxScore,
        term: r.term,
        trend: r.trend,
        validated_by_parent: r.validatedByParent,
        updated_at: r.updatedAt,
      })),
    );
    await upsertOrThrow(
      "demo_interests",
      seed.interests.map((i) => ({
        id: i.id,
        student_id: i.studentId,
        category: i.category,
        score: i.score,
        updated_at: i.updatedAt,
      })),
    );
    await upsertOrThrow(
      "demo_career_recommendations",
      seed.recommendations.map((rec) => ({
        id: rec.id,
        student_id: rec.studentId,
        career_id: rec.careerId,
        is_discovered: rec.isDiscovered,
        is_favorite: rec.isFavorite,
        match_score: rec.match,
        updated_at: rec.updatedAt,
      })),
    );
    await upsertOrThrow(
      "demo_goals",
      seed.goals.map((g) => ({
        id: g.id,
        student_id: g.studentId,
        title_fr: g.titleFr,
        title_en: g.titleEn,
        title_ar: g.titleAr,
        progress: g.progress,
        completed_month: g.completedMonth,
        updated_at: g.updatedAt,
      })),
    );

    const revision = await this.bumpAndLog(
      actor,
      "reset",
      "dataset",
      clearFirst ? "Demo dataset restored" : "Initial fictional seed loaded",
    );

    if (clearFirst) {
      await this.client
        .from("demo_meta")
        .update({
          last_reset_at: new Date().toISOString(),
          last_reset_by: actor.name,
        })
        .eq("id", 1);
    }

    return revision;
  }

  async getRevision(): Promise<number> {
    const { data, error } = await this.client
      .from("demo_meta")
      .select("revision")
      .eq("id", 1)
      .maybeSingle();
    if (error) throw mapPgError(error, "Unable to read demo revision.");
    return Number(data?.revision ?? 1);
  }

  async getSnapshot(): Promise<DemoSnapshot> {
    await this.ensureSeeded();

    const [
      metaRes,
      usersRes,
      schoolsRes,
      studentsRes,
      subjectsRes,
      interestsRes,
      careersRes,
      recsRes,
      goalsRes,
      activityRes,
    ] = await Promise.all([
      this.client.from("demo_meta").select("*").eq("id", 1).maybeSingle(),
      this.client.from("demo_users").select("*").order("created_at", { ascending: true }),
      this.client.from("demo_schools").select("*").order("name", { ascending: true }),
      this.client.from("demo_students").select("*").order("created_at", { ascending: true }),
      this.client.from("demo_school_results").select("*").order("subject", { ascending: true }),
      this.client.from("demo_interests").select("*").order("score", { ascending: false }),
      this.client.from("demo_careers").select("*").order("created_at", { ascending: true }),
      this.client.from("demo_career_recommendations").select("*").order("match_score", { ascending: false }),
      this.client.from("demo_goals").select("*").order("updated_at", { ascending: true }),
      this.client.from("demo_activity_log").select("*").order("created_at", { ascending: false }).limit(20),
    ]);

    for (const [label, res] of [
      ["demo_meta", metaRes],
      ["demo_users", usersRes],
      ["demo_schools", schoolsRes],
      ["demo_students", studentsRes],
      ["demo_school_results", subjectsRes],
      ["demo_interests", interestsRes],
      ["demo_careers", careersRes],
      ["demo_career_recommendations", recsRes],
      ["demo_goals", goalsRes],
      ["demo_activity_log", activityRes],
    ] as const) {
      if (res.error) throw mapPgError(res.error, `Failed loading ${label}`);
    }

    const users: DemoUser[] = (usersRes.data ?? []).map((u) => ({
      id: u.id,
      email: u.email,
      fullName: u.full_name,
      role: u.role,
      isDemo: true,
      createdAt: u.created_at,
    }));
    const userEmailMap = new Map(users.map((u) => [u.id, u.email]));

    const schools: DemoSchool[] = (schoolsRes.data ?? []).map((s) => ({
      id: s.id,
      name: s.name,
      city: s.city,
      levelType: s.level_type,
      createdAt: s.created_at,
    }));

    const students: DemoStudent[] = (studentsRes.data ?? []).map((st) => ({
      id: st.id,
      userId: st.user_id,
      email: userEmailMap.get(st.user_id) ?? "",
      parentUserId: st.parent_user_id,
      schoolId: st.school_id,
      fullName: st.full_name,
      firstName: st.first_name,
      age: st.age,
      schoolLevel: st.school_level,
      preferredLanguage: st.preferred_language,
      profileCompletion: st.profile_completion,
      isDemo: true,
      createdAt: st.created_at,
      updatedAt: st.updated_at,
    }));

    const subjects: DemoSubjectResult[] = (subjectsRes.data ?? []).map((r) => ({
      id: r.id,
      studentId: r.student_id,
      subject: r.subject,
      score: Number(r.score),
      maxScore: Number(r.max_score),
      term: r.term,
      trend: Number(r.trend),
      validatedByParent: Boolean(r.validated_by_parent),
      updatedAt: r.updated_at,
    }));

    const interests: DemoInterest[] = (interestsRes.data ?? []).map((i) => ({
      id: i.id,
      studentId: i.student_id,
      category: i.category,
      score: Number(i.score),
      updatedAt: i.updated_at,
    }));

    const careers: DemoCareer[] = (careersRes.data ?? []).map((c) => ({
      id: c.id,
      code: c.code,
      title: c.title,
      category: c.category,
      initials: c.initials,
      studyYears: Number(c.study_years),
      description: c.description,
      longDescription: c.long_description,
      color: c.color,
      minAverageRecommended: Number(c.min_average_recommended),
      createdAt: c.created_at,
    }));

    const recommendations: DemoCareerRecommendation[] = (recsRes.data ?? []).map((rec) => ({
      id: rec.id,
      studentId: rec.student_id,
      careerId: rec.career_id,
      isDiscovered: Boolean(rec.is_discovered),
      isFavorite: Boolean(rec.is_favorite),
      match: Number(rec.match_score),
      updatedAt: rec.updated_at,
    }));

    const goals: DemoGoal[] = (goalsRes.data ?? []).map((g) => ({
      id: g.id,
      studentId: g.student_id,
      titleFr: g.title_fr,
      titleEn: g.title_en,
      titleAr: g.title_ar,
      progress: Number(g.progress),
      completedMonth: g.completed_month,
      updatedAt: g.updated_at,
    }));

    const activity: DemoActivityEntry[] = (activityRes.data ?? []).map((a) => ({
      id: a.id,
      actorName: a.actor_name,
      actorRole: a.actor_role,
      action: a.action,
      entityType: a.entity_type,
      entityLabel: a.entity_label,
      clientId: a.client_id,
      createdAt: a.created_at,
    }));

    const stats = computeCohortStats({
      users,
      schools,
      students,
      subjects,
      interests,
      careers,
      recommendations,
      goals,
    });

    return {
      meta: {
        revision: Number(metaRes.data?.revision ?? 1),
        storageDriver: this.driver,
        realtimeEnabled: this.realtimeEnabled,
        lastResetAt: metaRes.data?.last_reset_at ?? null,
        lastResetBy: metaRes.data?.last_reset_by ?? null,
        updatedAt: metaRes.data?.updated_at ?? new Date().toISOString(),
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
      stats,
      availableAccounts: DEMO_ACCOUNT_OPTIONS,
      adminPasscodeRequired: isAdminPasscodeRequired(),
    };
  }

  async createStudent(input: CreateStudentInput, actor: ActorContext) {
    const { data: existingEmail } = await this.client
      .from("demo_users")
      .select("id")
      .ilike("email", input.email)
      .maybeSingle();
    if (existingEmail) {
      throw new DemoError("A demo user with this email already exists.", 409);
    }

    const id = `usr_${randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    const firstName = input.fullName.split(/\s+/)[0] || input.fullName;

    const { error: userErr } = await this.client.from("demo_users").insert({
      id,
      email: input.email,
      full_name: input.fullName,
      role: "student",
      is_demo: true,
      created_at: now,
    });
    if (userErr) throw mapPgError(userErr, "Failed to create demo user.");

    const { error: studentErr } = await this.client.from("demo_students").insert({
      id,
      user_id: id,
      parent_user_id: input.parentUserId,
      school_id: input.schoolId,
      full_name: input.fullName,
      first_name: firstName,
      age: input.age,
      school_level: input.schoolLevel,
      preferred_language: input.preferredLanguage,
      profile_completion: 40,
      is_demo: true,
      created_at: now,
      updated_at: now,
    });
    if (studentErr) {
      await this.client.from("demo_users").delete().eq("id", id);
      throw mapPgError(studentErr, "Failed to create demo student.");
    }

    const revision = await this.bumpAndLog(
      actor,
      "created",
      "student",
      input.fullName,
    );
    return { id, revision };
  }

  async updateStudent(id: string, input: UpdateStudentInput, actor: ActorContext) {
    const { data: existing, error: fetchErr } = await this.client
      .from("demo_students")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (fetchErr) throw mapPgError(fetchErr, "Failed loading student.");
    if (!existing) throw new DemoError("Student not found.", 404);

    if (input.email) {
      const { data: dup } = await this.client
        .from("demo_users")
        .select("id")
        .ilike("email", input.email)
        .neq("id", existing.user_id)
        .maybeSingle();
      if (dup) throw new DemoError("Email is already used by another demo user.", 409);
      const { error: userErr } = await this.client
        .from("demo_users")
        .update({ email: input.email })
        .eq("id", existing.user_id);
      if (userErr) throw mapPgError(userErr, "Failed updating user email.");
    }

    const nextName = input.fullName ?? existing.full_name;
    const nextFirstName = nextName.split(/\s+/)[0] || nextName;
    if (input.fullName) {
      await this.client
        .from("demo_users")
        .update({ full_name: nextName })
        .eq("id", existing.user_id);
    }

    const { error: updateErr } = await this.client
      .from("demo_students")
      .update({
        full_name: nextName,
        first_name: nextFirstName,
        age: input.age !== undefined ? input.age : existing.age,
        school_id: input.schoolId !== undefined ? input.schoolId : existing.school_id,
        school_level: input.schoolLevel ?? existing.school_level,
        preferred_language: input.preferredLanguage ?? existing.preferred_language,
        parent_user_id:
          input.parentUserId !== undefined
            ? input.parentUserId
            : existing.parent_user_id,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);
    if (updateErr) throw mapPgError(updateErr, "Failed updating student.");

    const revision = await this.bumpAndLog(actor, "updated", "student", nextName);
    return { revision };
  }

  async deleteStudent(id: string, actor: ActorContext) {
    const { data: existing } = await this.client
      .from("demo_students")
      .select("id, user_id, full_name")
      .eq("id", id)
      .maybeSingle();
    if (!existing) throw new DemoError("Student not found.", 404);

    // Deleting the linked demo_users row cascades to demo_students and child records.
    const { error } = await this.client
      .from("demo_users")
      .delete()
      .eq("id", existing.user_id);
    if (error) throw mapPgError(error, "Failed deleting student.");

    const revision = await this.bumpAndLog(
      actor,
      "deleted",
      "student",
      existing.full_name,
    );
    return { revision };
  }

  async createSchool(input: CreateSchoolInput, actor: ActorContext) {
    const id = `school_${randomUUID().slice(0, 8)}`;
    const { error } = await this.client.from("demo_schools").insert({
      id,
      name: input.name,
      city: input.city,
      level_type: input.levelType,
      created_at: new Date().toISOString(),
    });
    if (error) throw mapPgError(error, "Failed creating school.");
    const revision = await this.bumpAndLog(actor, "created", "school", input.name);
    return { id, revision };
  }

  async updateSchool(id: string, input: UpdateSchoolInput, actor: ActorContext) {
    const { data: existing } = await this.client
      .from("demo_schools")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (!existing) throw new DemoError("School not found.", 404);

    const nextName = input.name ?? existing.name;
    const { error } = await this.client
      .from("demo_schools")
      .update({
        name: nextName,
        city: input.city ?? existing.city,
        level_type: input.levelType ?? existing.level_type,
      })
      .eq("id", id);
    if (error) throw mapPgError(error, "Failed updating school.");
    const revision = await this.bumpAndLog(actor, "updated", "school", nextName);
    return { revision };
  }

  async deleteSchool(id: string, actor: ActorContext) {
    const { data: existing } = await this.client
      .from("demo_schools")
      .select("id, name")
      .eq("id", id)
      .maybeSingle();
    if (!existing) throw new DemoError("School not found.", 404);

    const { error } = await this.client.from("demo_schools").delete().eq("id", id);
    if (error) throw mapPgError(error, "Failed deleting school.");
    const revision = await this.bumpAndLog(actor, "deleted", "school", existing.name);
    return { revision };
  }

  async createSubject(input: CreateSubjectInput, actor: ActorContext) {
    const id = `subj_${randomUUID().slice(0, 8)}`;
    const { error } = await this.client.from("demo_school_results").insert({
      id,
      student_id: input.studentId,
      subject: input.subject,
      score: input.score,
      max_score: input.maxScore,
      term: input.term,
      trend: input.trend,
      validated_by_parent: input.validatedByParent,
      updated_at: new Date().toISOString(),
    });
    if (error) throw mapPgError(error, "Failed adding subject grade.");
    const revision = await this.bumpAndLog(
      actor,
      "created",
      "subject",
      `${input.subject} (${input.score}/${input.maxScore})`,
    );
    return { id, revision };
  }

  async updateSubject(id: string, input: UpdateSubjectInput, actor: ActorContext) {
    const { data: existing } = await this.client
      .from("demo_school_results")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (!existing) throw new DemoError("Subject grade not found.", 404);

    const nextSubject = input.subject ?? existing.subject;
    const nextScore = input.score ?? existing.score;
    const nextMax = input.maxScore ?? existing.max_score;
    const { error } = await this.client
      .from("demo_school_results")
      .update({
        subject: nextSubject,
        score: nextScore,
        max_score: nextMax,
        term: input.term ?? existing.term,
        trend: input.trend ?? existing.trend,
        validated_by_parent:
          input.validatedByParent ?? existing.validated_by_parent,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);
    if (error) throw mapPgError(error, "Failed updating subject grade.");
    const revision = await this.bumpAndLog(
      actor,
      "updated",
      "subject",
      `${nextSubject} (${nextScore}/${nextMax})`,
    );
    return { revision };
  }

  async deleteSubject(id: string, actor: ActorContext) {
    const { data: existing } = await this.client
      .from("demo_school_results")
      .select("id, subject")
      .eq("id", id)
      .maybeSingle();
    if (!existing) throw new DemoError("Subject grade not found.", 404);

    const { error } = await this.client
      .from("demo_school_results")
      .delete()
      .eq("id", id);
    if (error) throw mapPgError(error, "Failed deleting subject grade.");
    const revision = await this.bumpAndLog(actor, "deleted", "subject", existing.subject);
    return { revision };
  }

  async createInterest(input: CreateInterestInput, actor: ActorContext) {
    const id = `int_${randomUUID().slice(0, 8)}`;
    const { error } = await this.client.from("demo_interests").insert({
      id,
      student_id: input.studentId,
      category: input.category,
      score: input.score,
      updated_at: new Date().toISOString(),
    });
    if (error) throw mapPgError(error, "Failed adding interest.");
    const revision = await this.bumpAndLog(
      actor,
      "created",
      "interest",
      `${input.category} (${input.score}%)`,
    );
    return { id, revision };
  }

  async updateInterest(id: string, input: UpdateInterestInput, actor: ActorContext) {
    const { data: existing } = await this.client
      .from("demo_interests")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (!existing) throw new DemoError("Interest not found.", 404);

    const nextCategory = input.category ?? existing.category;
    const nextScore = input.score ?? existing.score;
    const { error } = await this.client
      .from("demo_interests")
      .update({
        category: nextCategory,
        score: nextScore,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);
    if (error) throw mapPgError(error, "Failed updating interest.");
    const revision = await this.bumpAndLog(
      actor,
      "updated",
      "interest",
      `${nextCategory} (${nextScore}%)`,
    );
    return { revision };
  }

  async deleteInterest(id: string, actor: ActorContext) {
    const { data: existing } = await this.client
      .from("demo_interests")
      .select("id, category")
      .eq("id", id)
      .maybeSingle();
    if (!existing) throw new DemoError("Interest not found.", 404);

    const { error } = await this.client
      .from("demo_interests")
      .delete()
      .eq("id", id);
    if (error) throw mapPgError(error, "Failed deleting interest.");
    const revision = await this.bumpAndLog(actor, "deleted", "interest", existing.category);
    return { revision };
  }

  async createCareer(input: CreateCareerInput, actor: ActorContext) {
    const id = `career_${randomUUID().slice(0, 8)}`;
    const initials = makeInitials(input.title);
    const now = new Date().toISOString();
    const { error } = await this.client.from("demo_careers").insert({
      id,
      code: initials,
      title: input.title,
      category: input.category,
      initials,
      study_years: input.studyYears,
      description: input.description,
      long_description: input.longDescription || input.description,
      color: input.color,
      min_average_recommended: input.minAverageRecommended,
      created_at: now,
    });
    if (error) throw mapPgError(error, "Failed creating career.");

    if (input.studentId) {
      await this.client.from("demo_career_recommendations").upsert(
        {
          id: `rec_${randomUUID().slice(0, 8)}`,
          student_id: input.studentId,
          career_id: id,
          is_discovered: true,
          is_favorite: false,
          match_score: input.initialMatch ?? 75,
          updated_at: now,
        },
        { onConflict: "student_id,career_id" },
      );
    }

    const revision = await this.bumpAndLog(actor, "created", "career", input.title);
    return { id, revision };
  }

  async updateCareer(id: string, input: UpdateCareerInput, actor: ActorContext) {
    const { data: existing } = await this.client
      .from("demo_careers")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (!existing) throw new DemoError("Career not found.", 404);

    const nextTitle = input.title ?? existing.title;
    const { error } = await this.client
      .from("demo_careers")
      .update({
        title: nextTitle,
        initials: makeInitials(nextTitle),
        code: makeInitials(nextTitle),
        category: input.category ?? existing.category,
        study_years: input.studyYears ?? existing.study_years,
        description: input.description ?? existing.description,
        long_description: input.longDescription ?? existing.long_description,
        color: input.color ?? existing.color,
        min_average_recommended:
          input.minAverageRecommended ?? existing.min_average_recommended,
      })
      .eq("id", id);
    if (error) throw mapPgError(error, "Failed updating career.");
    const revision = await this.bumpAndLog(actor, "updated", "career", nextTitle);
    return { revision };
  }

  async deleteCareer(id: string, actor: ActorContext) {
    const { data: existing } = await this.client
      .from("demo_careers")
      .select("id, title")
      .eq("id", id)
      .maybeSingle();
    if (!existing) throw new DemoError("Career not found.", 404);

    const { error } = await this.client.from("demo_careers").delete().eq("id", id);
    if (error) throw mapPgError(error, "Failed deleting career.");
    const revision = await this.bumpAndLog(actor, "deleted", "career", existing.title);
    return { revision };
  }

  async upsertRecommendation(input: UpsertRecommendationInput, actor: ActorContext) {
    const { data: existing } = await this.client
      .from("demo_career_recommendations")
      .select("*")
      .eq("student_id", input.studentId)
      .eq("career_id", input.careerId)
      .maybeSingle();

    const { data: career } = await this.client
      .from("demo_careers")
      .select("title")
      .eq("id", input.careerId)
      .maybeSingle();
    if (!career) throw new DemoError("Career not found.", 404);

    const now = new Date().toISOString();
    const { error } = await this.client
      .from("demo_career_recommendations")
      .upsert(
        {
          id: existing?.id ?? `rec_${randomUUID().slice(0, 8)}`,
          student_id: input.studentId,
          career_id: input.careerId,
          is_discovered: input.isDiscovered ?? existing?.is_discovered ?? true,
          is_favorite: input.isFavorite ?? existing?.is_favorite ?? false,
          match_score: input.match ?? existing?.match_score ?? 75,
          updated_at: now,
        },
        { onConflict: "student_id,career_id" },
      );
    if (error) throw mapPgError(error, "Failed updating recommendation.");
    const revision = await this.bumpAndLog(
      actor,
      "updated",
      "recommendation",
      career.title,
    );
    return { revision };
  }

  async createGoal(input: CreateGoalInput, actor: ActorContext) {
    const id = `goal_${randomUUID().slice(0, 8)}`;
    const completedMonth =
      input.progress >= 100
        ? input.completedMonth || currentMonthShort()
        : null;
    const { error } = await this.client.from("demo_goals").insert({
      id,
      student_id: input.studentId,
      title_fr: input.titleFr || input.title,
      title_en: input.titleEn || input.title,
      title_ar: input.titleAr || input.title,
      progress: input.progress,
      completed_month: completedMonth,
      updated_at: new Date().toISOString(),
    });
    if (error) throw mapPgError(error, "Failed creating goal.");
    const revision = await this.bumpAndLog(actor, "created", "goal", input.title);
    return { id, revision };
  }

  async updateGoal(id: string, input: UpdateGoalInput, actor: ActorContext) {
    const { data: existing } = await this.client
      .from("demo_goals")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (!existing) throw new DemoError("Goal not found.", 404);

    const nextProgress = input.progress ?? existing.progress;
    const nextMonth =
      nextProgress >= 100
        ? input.completedMonth || existing.completed_month || currentMonthShort()
        : null;
    const nextTitle = input.title ?? input.titleEn ?? existing.title_en;

    const { error } = await this.client
      .from("demo_goals")
      .update({
        title_fr: input.titleFr ?? input.title ?? existing.title_fr,
        title_en: input.titleEn ?? input.title ?? existing.title_en,
        title_ar: input.titleAr ?? input.title ?? existing.title_ar,
        progress: nextProgress,
        completed_month: nextMonth,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);
    if (error) throw mapPgError(error, "Failed updating goal.");
    const revision = await this.bumpAndLog(actor, "updated", "goal", nextTitle);
    return { revision };
  }

  async deleteGoal(id: string, actor: ActorContext) {
    const { data: existing } = await this.client
      .from("demo_goals")
      .select("id, title_en")
      .eq("id", id)
      .maybeSingle();
    if (!existing) throw new DemoError("Goal not found.", 404);

    const { error } = await this.client.from("demo_goals").delete().eq("id", id);
    if (error) throw mapPgError(error, "Failed deleting goal.");
    const revision = await this.bumpAndLog(actor, "deleted", "goal", existing.title_en);
    return { revision };
  }

  async resetDataset(actor: ActorContext) {
    const revision = await this.seedBundle(actor, true);
    return { revision };
  }
}
