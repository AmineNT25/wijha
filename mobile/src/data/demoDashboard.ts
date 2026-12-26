import type { DashboardData } from "@/src/api/contracts";

export const demoDashboard: DashboardData = {
  user: { id: "demo-user", firstName: "Lina", age: 14 },
  profileCompletion: 72,
  average: 15.8,
  discoveredCareers: 12,
  favoritesCount: 4,
  interests: [
    { name: "Sciences & environnement", score: 88 },
    { name: "Création numérique", score: 76 },
    { name: "Comprendre les autres", score: 64 },
  ],
  subjects: [
    { name: "Mathématiques", score: 17.5, trend: 1.5 },
    { name: "Sciences", score: 16.5, trend: 0.8 },
    { name: "Français", score: 15, trend: 0.5 },
  ],
  careers: [
    {
      id: "career_001",
      title: "Ingénieure environnement",
      category: "Sciences & impact",
      description:
        "Imaginer des solutions concrètes pour protéger les ressources naturelles.",
      match: 92,
      studyYears: 5,
    },
    {
      id: "career_002",
      title: "Designer d’interaction",
      category: "Création & technologie",
      description:
        "Créer des expériences numériques simples, utiles et accessibles.",
      match: 87,
      studyYears: 4,
    },
    {
      id: "career_003",
      title: "Data scientist",
      category: "Données & recherche",
      description:
        "Transformer des données complexes en réponses compréhensibles.",
      match: 81,
      studyYears: 5,
    },
    {
      id: "career_004",
      title: "Architecte",
      category: "Création & espace",
      description:
        "Concevoir des espaces adaptés aux besoins des personnes et des villes.",
      match: 78,
      studyYears: 6,
    },
    {
      id: "career_005",
      title: "Psychologue",
      category: "Humain & société",
      description:
        "Écouter, comprendre et accompagner les personnes à chaque étape de leur vie.",
      match: 74,
      studyYears: 5,
    },
    {
      id: "career_006",
      title: "Biologiste",
      category: "Sciences du vivant",
      description:
        "Étudier le vivant pour mieux comprendre la santé et les écosystèmes.",
      match: 73,
      studyYears: 5,
    },
  ],
};

export const arabicCareerNames: Record<string, string> = {
  career_001: "مهندسة بيئية",
  career_002: "مصممة تفاعل",
  career_003: "عالمة بيانات",
  career_004: "مهندسة معمارية",
  career_005: "أخصائية نفسية",
  career_006: "عالمة أحياء",
};
