import type { Career } from "@/src/api/contracts";
import type { Language } from "@/src/i18n";

const careerTranslations: Record<
  string,
  Record<Language, { title: string; category: string; description: string }>
> = {
  career_001: {
    fr: {
      title: "Ingénieure environnement",
      category: "Sciences & impact",
      description: "Protéger les ressources naturelles avec des solutions durables.",
    },
    en: {
      title: "Environmental engineer",
      category: "Science & impact",
      description: "Protect natural resources with practical, sustainable solutions.",
    },
    ar: {
      title: "مهندسة بيئية",
      category: "العلوم والتأثير",
      description: "ابتكار حلول عملية لحماية الموارد الطبيعية.",
    },
  },
  career_002: {
    fr: {
      title: "Designer d’interaction",
      category: "Création & technologie",
      description: "Créer des expériences numériques simples et accessibles.",
    },
    en: {
      title: "Interaction designer",
      category: "Design & technology",
      description: "Create simple and accessible digital experiences.",
    },
    ar: {
      title: "مصممة تفاعل",
      category: "الإبداع والتكنولوجيا",
      description: "تصميم تجارب رقمية بسيطة ومفيدة ومتاحة للجميع.",
    },
  },
  career_003: {
    fr: {
      title: "Data scientist",
      category: "Données & recherche",
      description: "Transformer des données en réponses compréhensibles.",
    },
    en: {
      title: "Data scientist",
      category: "Data & research",
      description: "Turn complex data into clear, useful answers.",
    },
    ar: {
      title: "عالمة بيانات",
      category: "البيانات والبحث",
      description: "تحويل البيانات المعقدة إلى إجابات واضحة.",
    },
  },
  career_004: {
    fr: {
      title: "Architecte",
      category: "Création & espace",
      description: "Concevoir des espaces adaptés aux personnes et aux villes.",
    },
    en: {
      title: "Architect",
      category: "Design & spaces",
      description: "Design places that work for people and communities.",
    },
    ar: {
      title: "مهندسة معمارية",
      category: "الإبداع والفضاء",
      description: "تصميم فضاءات تناسب احتياجات الناس والمدن.",
    },
  },
  career_005: {
    fr: {
      title: "Psychologue",
      category: "Humain & société",
      description: "Écouter et accompagner les personnes avec bienveillance.",
    },
    en: {
      title: "Psychologist",
      category: "People & society",
      description: "Listen to and support people with care.",
    },
    ar: {
      title: "أخصائية نفسية",
      category: "الإنسان والمجتمع",
      description: "الاستماع والفهم ومرافقة الأشخاص في مراحل حياتهم.",
    },
  },
  career_006: {
    fr: {
      title: "Biologiste",
      category: "Sciences du vivant",
      description: "Étudier le vivant et les écosystèmes.",
    },
    en: {
      title: "Biologist",
      category: "Life sciences",
      description: "Study living organisms and ecosystems.",
    },
    ar: {
      title: "عالمة أحياء",
      category: "علوم الحياة",
      description: "دراسة الكائنات الحية والأنظمة البيئية.",
    },
  },
};

const subjectTranslations: Record<string, Record<Language, string>> = {
  Mathématiques: { fr: "Mathématiques", en: "Mathematics", ar: "الرياضيات" },
  Sciences: { fr: "Sciences", en: "Science", ar: "العلوم" },
  Français: { fr: "Français", en: "French", ar: "اللغة الفرنسية" },
  Anglais: { fr: "Anglais", en: "English", ar: "اللغة الإنجليزية" },
};

const interestTranslations: Record<string, Record<Language, string>> = {
  "Sciences & environnement": {
    fr: "Sciences & environnement",
    en: "Science & environment",
    ar: "العلوم والبيئة",
  },
  "Création numérique": {
    fr: "Création numérique",
    en: "Digital creativity",
    ar: "الإبداع الرقمي",
  },
  "Comprendre les autres": {
    fr: "Comprendre les autres",
    en: "Understanding people",
    ar: "فهم الآخرين",
  },
};

export function careerCopy(career: Career, language: Language) {
  return careerTranslations[career.id]?.[language] ?? {
    title: career.title,
    category: career.category,
    description: career.description,
  };
}

export function interestCopy(name: string, language: Language): string {
  return interestTranslations[name]?.[language] ?? name;
}

export function subjectCopy(name: string, language: Language): string {
  return subjectTranslations[name]?.[language] ?? name;
}
