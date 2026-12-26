#!/usr/bin/env node
/**
 * Standalone idempotent seed script for WIJHA's shared live demo in Supabase PostgreSQL.
 * Usage (from web/):
 *   NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co SUPABASE_SERVICE_ROLE_KEY=xxx node scripts/seed-demo.mjs
 *
 * Pass --reset to wipe existing demo_* rows before seeding.
 */

import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const shouldReset = process.argv.includes("--reset");

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL) or SUPABASE_SERVICE_ROLE_KEY.",
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const SEED_TIMESTAMP = "2026-12-01T09:00:00.000Z";

const seedData = {
  users: [
    { id: "usr_001", email: "lina.demo@demo.wijha.local", full_name: "Lina Benali", role: "student", is_demo: true, created_at: SEED_TIMESTAMP },
    { id: "usr_002", email: "youssef.demo@demo.wijha.local", full_name: "Youssef Mansouri", role: "student", is_demo: true, created_at: SEED_TIMESTAMP },
    { id: "usr_003", email: "salma.demo@demo.wijha.local", full_name: "Salma Idrissi", role: "student", is_demo: true, created_at: SEED_TIMESTAMP },
    { id: "usr_demo_parent_karim", email: "karim.demo@demo.wijha.local", full_name: "Karim Benali", role: "parent", is_demo: true, created_at: SEED_TIMESTAMP },
    { id: "usr_demo_admin", email: "admin.demo@demo.wijha.local", full_name: "Admin Démo WIJHA", role: "admin", is_demo: true, created_at: SEED_TIMESTAMP },
  ],
  schools: [
    { id: "school_001", name: "Collège Ibn Sina", city: "Rabat", level_type: "Collège", created_at: SEED_TIMESTAMP },
    { id: "school_002", name: "Lycée Al Khawarizmi", city: "Casablanca", level_type: "Lycée", created_at: SEED_TIMESTAMP },
    { id: "school_003", name: "Faculté des Sciences — Démo", city: "Tanger", level_type: "Université", created_at: SEED_TIMESTAMP },
  ],
  students: [
    { id: "usr_001", user_id: "usr_001", parent_user_id: "usr_demo_parent_karim", school_id: "school_001", full_name: "Lina Benali", first_name: "Lina", age: 14, school_level: "Collège", preferred_language: "fr", profile_completion: 72, is_demo: true, created_at: SEED_TIMESTAMP, updated_at: SEED_TIMESTAMP },
    { id: "usr_002", user_id: "usr_002", parent_user_id: "usr_demo_parent_karim", school_id: "school_002", full_name: "Youssef Mansouri", first_name: "Youssef", age: 16, school_level: "Lycée", preferred_language: "fr", profile_completion: 80, is_demo: true, created_at: SEED_TIMESTAMP, updated_at: SEED_TIMESTAMP },
    { id: "usr_003", user_id: "usr_003", parent_user_id: null, school_id: "school_003", full_name: "Salma Idrissi", first_name: "Salma", age: 19, school_level: "Université", preferred_language: "en", profile_completion: 100, is_demo: true, created_at: SEED_TIMESTAMP, updated_at: SEED_TIMESTAMP },
  ],
  results: [
    { id: "subj_lina_1", student_id: "usr_001", subject: "Mathématiques", score: 17.5, max_score: 20, term: "Trimestre 2 · 2025", trend: 1.5, validated_by_parent: true, updated_at: SEED_TIMESTAMP },
    { id: "subj_lina_2", student_id: "usr_001", subject: "Sciences", score: 16.5, max_score: 20, term: "Trimestre 2 · 2025", trend: 0.8, validated_by_parent: true, updated_at: SEED_TIMESTAMP },
    { id: "subj_lina_3", student_id: "usr_001", subject: "Français", score: 15, max_score: 20, term: "Trimestre 2 · 2025", trend: 0.5, validated_by_parent: true, updated_at: SEED_TIMESTAMP },
    { id: "subj_lina_4", student_id: "usr_001", subject: "Anglais", score: 14.5, max_score: 20, term: "Trimestre 2 · 2025", trend: -0.5, validated_by_parent: false, updated_at: SEED_TIMESTAMP },
    { id: "subj_lina_5", student_id: "usr_001", subject: "Histoire-géographie", score: 15.5, max_score: 20, term: "Trimestre 2 · 2025", trend: 1, validated_by_parent: false, updated_at: SEED_TIMESTAMP },
    { id: "subj_youssef_1", student_id: "usr_002", subject: "Mathématiques", score: 16.0, max_score: 20, term: "Trimestre 2 · 2025", trend: 1.2, validated_by_parent: true, updated_at: SEED_TIMESTAMP },
    { id: "subj_youssef_2", student_id: "usr_002", subject: "Sciences", score: 15.2, max_score: 20, term: "Trimestre 2 · 2025", trend: 0.4, validated_by_parent: false, updated_at: SEED_TIMESTAMP },
    { id: "subj_youssef_3", student_id: "usr_002", subject: "Anglais", score: 14.0, max_score: 20, term: "Trimestre 2 · 2025", trend: 0.7, validated_by_parent: false, updated_at: SEED_TIMESTAMP },
    { id: "subj_salma_1", student_id: "usr_003", subject: "Mathématiques", score: 14.8, max_score: 20, term: "Semestre 1 · 2025", trend: 0.6, validated_by_parent: true, updated_at: SEED_TIMESTAMP },
    { id: "subj_salma_2", student_id: "usr_003", subject: "Français", score: 16.8, max_score: 20, term: "Semestre 1 · 2025", trend: 1.0, validated_by_parent: true, updated_at: SEED_TIMESTAMP },
    { id: "subj_salma_3", student_id: "usr_003", subject: "Histoire-géographie", score: 15.4, max_score: 20, term: "Semestre 1 · 2025", trend: 0.2, validated_by_parent: true, updated_at: SEED_TIMESTAMP },
  ],
  interests: [
    { id: "int_lina_1", student_id: "usr_001", category: "Sciences & environnement", score: 88, updated_at: SEED_TIMESTAMP },
    { id: "int_lina_2", student_id: "usr_001", category: "Création numérique", score: 76, updated_at: SEED_TIMESTAMP },
    { id: "int_lina_3", student_id: "usr_001", category: "Comprendre les autres", score: 64, updated_at: SEED_TIMESTAMP },
    { id: "int_youssef_1", student_id: "usr_002", category: "Création numérique", score: 91, updated_at: SEED_TIMESTAMP },
    { id: "int_youssef_2", student_id: "usr_002", category: "Sciences & environnement", score: 72, updated_at: SEED_TIMESTAMP },
    { id: "int_salma_1", student_id: "usr_003", category: "Comprendre les autres", score: 94, updated_at: SEED_TIMESTAMP },
    { id: "int_salma_2", student_id: "usr_003", category: "Sciences & environnement", score: 68, updated_at: SEED_TIMESTAMP },
  ],
  careers: [
    { id: "career_001", code: "IE", title: "Ingénieure environnement", category: "Sciences & impact", initials: "IE", study_years: 5, description: "Imaginer des solutions concrètes pour protéger les ressources naturelles.", long_description: "L’ingénieure environnement analyse les effets des activités humaines et conçoit des solutions durables pour les entreprises, les villes et les territoires.", color: "#FF671F", min_average_recommended: 12, created_at: SEED_TIMESTAMP },
    { id: "career_002", code: "DI", title: "Designer d’interaction", category: "Création & technologie", initials: "DI", study_years: 4, description: "Créer des expériences numériques simples, utiles et accessibles.", long_description: "Le design d’interaction associe créativité, compréhension des utilisateurs et technologie pour rendre les outils numériques plus faciles à utiliser.", color: "#10285F", min_average_recommended: 12, created_at: SEED_TIMESTAMP },
    { id: "career_003", code: "DS", title: "Data scientist", category: "Données & recherche", initials: "DS", study_years: 5, description: "Transformer des données complexes en réponses compréhensibles.", long_description: "La data scientist utilise les mathématiques, l’informatique et l’analyse pour repérer des tendances et aider à prendre de meilleures décisions.", color: "#6E7D18", min_average_recommended: 12, created_at: SEED_TIMESTAMP },
    { id: "career_004", code: "AR", title: "Architecte", category: "Création & espace", initials: "AR", study_years: 6, description: "Concevoir des espaces adaptés aux besoins des personnes et des villes.", long_description: "L’architecte imagine des bâtiments, dessine des plans et coordonne leur réalisation en tenant compte des usages, du climat et du territoire.", color: "#D84F12", min_average_recommended: 12, created_at: SEED_TIMESTAMP },
    { id: "career_005", code: "PS", title: "Psychologue", category: "Humain & société", initials: "PS", study_years: 5, description: "Écouter, comprendre et accompagner les personnes à chaque étape de leur vie.", long_description: "La psychologue accompagne les personnes grâce à l’écoute et à des méthodes scientifiques, dans les écoles, les entreprises ou le domaine de la santé.", color: "#28447D", min_average_recommended: 12, created_at: SEED_TIMESTAMP },
    { id: "career_006", code: "BI", title: "Biologiste", category: "Sciences du vivant", initials: "BI", study_years: 5, description: "Étudier le vivant pour mieux comprendre la santé et les écosystèmes.", long_description: "La biologiste observe, expérimente et analyse les organismes vivants dans des laboratoires, des universités ou sur le terrain.", color: "#7D8D19", min_average_recommended: 12, created_at: SEED_TIMESTAMP },
  ],
  recommendations: [
    { id: "rec_lina_1", student_id: "usr_001", career_id: "career_001", is_discovered: true, is_favorite: true, match_score: 92, updated_at: SEED_TIMESTAMP },
    { id: "rec_lina_2", student_id: "usr_001", career_id: "career_002", is_discovered: true, is_favorite: true, match_score: 87, updated_at: SEED_TIMESTAMP },
    { id: "rec_lina_3", student_id: "usr_001", career_id: "career_003", is_discovered: true, is_favorite: true, match_score: 81, updated_at: SEED_TIMESTAMP },
    { id: "rec_lina_4", student_id: "usr_001", career_id: "career_004", is_discovered: true, is_favorite: true, match_score: 78, updated_at: SEED_TIMESTAMP },
    { id: "rec_lina_5", student_id: "usr_001", career_id: "career_005", is_discovered: true, is_favorite: false, match_score: 74, updated_at: SEED_TIMESTAMP },
    { id: "rec_lina_6", student_id: "usr_001", career_id: "career_006", is_discovered: true, is_favorite: false, match_score: 73, updated_at: SEED_TIMESTAMP },
    { id: "rec_youssef_1", student_id: "usr_002", career_id: "career_002", is_discovered: true, is_favorite: true, match_score: 90, updated_at: SEED_TIMESTAMP },
    { id: "rec_youssef_2", student_id: "usr_002", career_id: "career_003", is_discovered: true, is_favorite: true, match_score: 85, updated_at: SEED_TIMESTAMP },
    { id: "rec_youssef_3", student_id: "usr_002", career_id: "career_004", is_discovered: true, is_favorite: false, match_score: 77, updated_at: SEED_TIMESTAMP },
    { id: "rec_salma_1", student_id: "usr_003", career_id: "career_005", is_discovered: true, is_favorite: true, match_score: 93, updated_at: SEED_TIMESTAMP },
    { id: "rec_salma_2", student_id: "usr_003", career_id: "career_006", is_discovered: true, is_favorite: false, match_score: 82, updated_at: SEED_TIMESTAMP },
  ],
  goals: [
    { id: "goal_lina_1", student_id: "usr_001", title_fr: "Terminer le questionnaire de compétences", title_en: "Complete the skills questionnaire", title_ar: "أكمل استبيان المهارات", progress: 100, completed_month: "Sep", updated_at: SEED_TIMESTAMP },
    { id: "goal_lina_2", student_id: "usr_001", title_fr: "Explorer 6 métiers", title_en: "Explore 6 careers", title_ar: "استكشف 6 مهن", progress: 100, completed_month: "Oct", updated_at: SEED_TIMESTAMP },
    { id: "goal_lina_3", student_id: "usr_001", title_fr: "Importer les 3 bulletins", title_en: "Upload 3 school reports", title_ar: "ارفع 3 كشوف للنقط", progress: 100, completed_month: "Nov", updated_at: SEED_TIMESTAMP },
    { id: "goal_lina_4", student_id: "usr_001", title_fr: "Atteindre 16 de moyenne", title_en: "Reach an average of 16", title_ar: "حقق معدل 16", progress: 88, completed_month: null, updated_at: SEED_TIMESTAMP },
    { id: "goal_lina_5", student_id: "usr_001", title_fr: "Rencontrer un conseiller d’orientation", title_en: "Meet a guidance counselor", title_ar: "قابل مستشاراً للتوجيه", progress: 40, completed_month: null, updated_at: SEED_TIMESTAMP },
    { id: "goal_lina_6", student_id: "usr_001", title_fr: "Choisir 3 filières favorites", title_en: "Choose 3 favorite study paths", title_ar: "اختر 3 مسارات دراسية مفضلة", progress: 67, completed_month: null, updated_at: SEED_TIMESTAMP },
    { id: "goal_youssef_1", student_id: "usr_002", title_fr: "Comparer deux écoles d’ingénieurs", title_en: "Compare two engineering schools", title_ar: "قارن بين مدرستين للمهندسين", progress: 100, completed_month: "Dec", updated_at: SEED_TIMESTAMP },
    { id: "goal_salma_1", student_id: "usr_003", title_fr: "Préparer un entretien d’orientation", title_en: "Prepare a guidance interview", title_ar: "استعد لمقابلة التوجيه", progress: 100, completed_month: "Oct", updated_at: SEED_TIMESTAMP },
  ],
};

function assertOk(result, label) {
  if (result.error) {
    throw new Error(`${label} failed: ${result.error.message}`);
  }
}

async function run() {
  if (shouldReset) {
    console.log("Resetting demo_* tables…");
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
      assertOk(await supabase.from(table).delete().neq("id", ""), `clear ${table}`);
    }
  }

  console.log("Seeding demo_* tables…");
  assertOk(await supabase.from("demo_users").upsert(seedData.users, { onConflict: "id" }), "demo_users");
  assertOk(await supabase.from("demo_schools").upsert(seedData.schools, { onConflict: "id" }), "demo_schools");
  assertOk(await supabase.from("demo_students").upsert(seedData.students, { onConflict: "id" }), "demo_students");
  assertOk(await supabase.from("demo_careers").upsert(seedData.careers, { onConflict: "id" }), "demo_careers");
  assertOk(await supabase.from("demo_school_results").upsert(seedData.results, { onConflict: "id" }), "demo_school_results");
  assertOk(await supabase.from("demo_interests").upsert(seedData.interests, { onConflict: "id" }), "demo_interests");
  assertOk(await supabase.from("demo_career_recommendations").upsert(seedData.recommendations, { onConflict: "id" }), "demo_career_recommendations");
  assertOk(await supabase.from("demo_goals").upsert(seedData.goals, { onConflict: "id" }), "demo_goals");

  const activityEntry = {
    id: `act_seed_${Date.now()}`,
    actor_name: "System",
    actor_role: "system",
    action: "reset",
    entity_type: "dataset",
    entity_label: shouldReset ? "Seed reset completed" : "Initial seed completed",
    client_id: null,
    created_at: new Date().toISOString(),
  };
  assertOk(await supabase.from("demo_activity_log").insert(activityEntry), "demo_activity_log");

  const metaRes = await supabase.rpc("bump_demo_revision");
  if (metaRes.error) {
    assertOk(
      await supabase.from("demo_meta").upsert({ id: 1, revision: 1, updated_at: new Date().toISOString() }, { onConflict: "id" }),
      "demo_meta",
    );
  }
  console.log("Done! WIJHA demo dataset is ready in Supabase PostgreSQL.");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
