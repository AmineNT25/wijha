import type { DashboardData } from "@/types/career";

export const demoSeed: DashboardData = {
  user: { id: "usr_001", firstName: "Lina", age: 14 },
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
    { name: "Anglais", score: 14.5, trend: -0.5 },
    { name: "Histoire-géographie", score: 15.5, trend: 1 },
  ],
  careers: [
    {
      id: "career_001",
      title: "Ingénieure environnement",
      category: "Sciences & impact",
      initials: "IE",
      match: 92,
      studyYears: 5,
      description:
        "Imaginer des solutions concrètes pour protéger les ressources naturelles.",
      longDescription:
        "L’ingénieure environnement analyse les effets des activités humaines et conçoit des solutions durables pour les entreprises, les villes et les territoires.",
      color: "#FF671F",
    },
    {
      id: "career_002",
      title: "Designer d’interaction",
      category: "Création & technologie",
      initials: "DI",
      match: 87,
      studyYears: 4,
      description:
        "Créer des expériences numériques simples, utiles et accessibles.",
      longDescription:
        "Le design d’interaction associe créativité, compréhension des utilisateurs et technologie pour rendre les outils numériques plus faciles à utiliser.",
      color: "#10285F",
    },
    {
      id: "career_003",
      title: "Data scientist",
      category: "Données & recherche",
      initials: "DS",
      match: 81,
      studyYears: 5,
      description:
        "Transformer des données complexes en réponses compréhensibles.",
      longDescription:
        "La data scientist utilise les mathématiques, l’informatique et l’analyse pour repérer des tendances et aider à prendre de meilleures décisions.",
      color: "#6E7D18",
    },
    {
      id: "career_004",
      title: "Architecte",
      category: "Création & espace",
      initials: "AR",
      match: 78,
      studyYears: 6,
      description:
        "Concevoir des espaces adaptés aux besoins des personnes et des villes.",
      longDescription:
        "L’architecte imagine des bâtiments, dessine des plans et coordonne leur réalisation en tenant compte des usages, du climat et du territoire.",
      color: "#D84F12",
    },
    {
      id: "career_005",
      title: "Psychologue",
      category: "Humain & société",
      initials: "PS",
      match: 74,
      studyYears: 5,
      description:
        "Écouter, comprendre et accompagner les personnes à chaque étape de leur vie.",
      longDescription:
        "La psychologue accompagne les personnes grâce à l’écoute et à des méthodes scientifiques, dans les écoles, les entreprises ou le domaine de la santé.",
      color: "#28447D",
    },
    {
      id: "career_006",
      title: "Biologiste",
      category: "Sciences du vivant",
      initials: "BI",
      match: 73,
      studyYears: 5,
      description:
        "Étudier le vivant pour mieux comprendre la santé et les écosystèmes.",
      longDescription:
        "La biologiste observe, expérimente et analyse les organismes vivants dans des laboratoires, des universités ou sur le terrain.",
      color: "#7D8D19",
    },
  ],
};

export const mockDashboard = demoSeed;
