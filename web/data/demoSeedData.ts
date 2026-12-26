import { demoSeed } from "@/data/mockDashboard";
import type {
  DemoAccountOption,
  DemoCareer,
  DemoCareerRecommendation,
  DemoGoal,
  DemoInterest,
  DemoSchool,
  DemoStudent,
  DemoSubjectResult,
  DemoUser,
} from "@/types/demo";

export const DEMO_ADMIN_USER_ID = "usr_demo_admin";
export const DEMO_PARENT_USER_ID = "usr_demo_parent_karim";

export const DEMO_ACCOUNT_OPTIONS: DemoAccountOption[] = [
  {
    id: "usr_001",
    email: "lina.demo@demo.wijha.local",
    fullName: "Lina Benali",
    role: "student",
    description: {
      fr: "Élève fictive — peut modifier les fiches, notes, intérêts et objectifs de démo.",
      en: "Fictional student — can edit demo records, grades, interests, and goals.",
      ar: "تلميذة افتراضية — يمكنها تعديل السجلات والنقط والاهتمامات والأهداف التجريبية.",
    },
  },
  {
    id: DEMO_PARENT_USER_ID,
    email: "karim.demo@demo.wijha.local",
    fullName: "Karim Benali",
    role: "parent",
    description: {
      fr: "Parent fictif — peut suivre les élèves liés et valider les notes de démo.",
      en: "Fictional parent — can track linked students and validate demo grades.",
      ar: "ولي أمر افتراضي — يمكنه متابعة التلاميذ المرتبطين والمصادقة على النقط التجريبية.",
    },
  },
  {
    id: DEMO_ADMIN_USER_ID,
    email: "admin.demo@demo.wijha.local",
    fullName: "Admin Démo WIJHA",
    role: "admin",
    description: {
      fr: "Administrateur de démo — gestion complète + réinitialisation des données fictives.",
      en: "Demo administrator — full management plus dataset reset permission.",
      ar: "مشرف العرض التجريبي — إدارة كاملة مع صلاحية إعادة ضبط البيانات.",
    },
  },
];

export interface DemoSeedBundle {
  users: DemoUser[];
  schools: DemoSchool[];
  students: DemoStudent[];
  subjects: DemoSubjectResult[];
  interests: DemoInterest[];
  careers: DemoCareer[];
  recommendations: DemoCareerRecommendation[];
  goals: DemoGoal[];
}

const SEED_TIMESTAMP = "2026-12-01T09:00:00.000Z";

export function buildDemoSeedBundle(): DemoSeedBundle {
  const users: DemoUser[] = [
    {
      id: "usr_001",
      email: "lina.demo@demo.wijha.local",
      fullName: "Lina Benali",
      role: "student",
      isDemo: true,
      createdAt: SEED_TIMESTAMP,
    },
    {
      id: "usr_002",
      email: "youssef.demo@demo.wijha.local",
      fullName: "Youssef Mansouri",
      role: "student",
      isDemo: true,
      createdAt: SEED_TIMESTAMP,
    },
    {
      id: "usr_003",
      email: "salma.demo@demo.wijha.local",
      fullName: "Salma Idrissi",
      role: "student",
      isDemo: true,
      createdAt: SEED_TIMESTAMP,
    },
    {
      id: DEMO_PARENT_USER_ID,
      email: "karim.demo@demo.wijha.local",
      fullName: "Karim Benali",
      role: "parent",
      isDemo: true,
      createdAt: SEED_TIMESTAMP,
    },
    {
      id: DEMO_ADMIN_USER_ID,
      email: "admin.demo@demo.wijha.local",
      fullName: "Admin Démo WIJHA",
      role: "admin",
      isDemo: true,
      createdAt: SEED_TIMESTAMP,
    },
  ];

  const schools: DemoSchool[] = [
    {
      id: "school_001",
      name: "Collège Ibn Sina",
      city: "Rabat",
      levelType: "Collège",
      createdAt: SEED_TIMESTAMP,
    },
    {
      id: "school_002",
      name: "Lycée Al Khawarizmi",
      city: "Casablanca",
      levelType: "Lycée",
      createdAt: SEED_TIMESTAMP,
    },
    {
      id: "school_003",
      name: "Faculté des Sciences — Démo",
      city: "Tanger",
      levelType: "Université",
      createdAt: SEED_TIMESTAMP,
    },
  ];

  const students: DemoStudent[] = [
    {
      id: "usr_001",
      userId: "usr_001",
      email: "lina.demo@demo.wijha.local",
      parentUserId: DEMO_PARENT_USER_ID,
      schoolId: "school_001",
      fullName: "Lina Benali",
      firstName: demoSeed.user.firstName,
      age: demoSeed.user.age,
      schoolLevel: "Collège",
      preferredLanguage: "fr",
      profileCompletion: demoSeed.profileCompletion,
      isDemo: true,
      createdAt: SEED_TIMESTAMP,
      updatedAt: SEED_TIMESTAMP,
    },
    {
      id: "usr_002",
      userId: "usr_002",
      email: "youssef.demo@demo.wijha.local",
      parentUserId: DEMO_PARENT_USER_ID,
      schoolId: "school_002",
      fullName: "Youssef Mansouri",
      firstName: "Youssef",
      age: 16,
      schoolLevel: "Lycée",
      preferredLanguage: "fr",
      profileCompletion: 80,
      isDemo: true,
      createdAt: SEED_TIMESTAMP,
      updatedAt: SEED_TIMESTAMP,
    },
    {
      id: "usr_003",
      userId: "usr_003",
      email: "salma.demo@demo.wijha.local",
      parentUserId: null,
      schoolId: "school_003",
      fullName: "Salma Idrissi",
      firstName: "Salma",
      age: 19,
      schoolLevel: "Université",
      preferredLanguage: "en",
      profileCompletion: 100,
      isDemo: true,
      createdAt: SEED_TIMESTAMP,
      updatedAt: SEED_TIMESTAMP,
    },
  ];

  const linaSubjects: DemoSubjectResult[] = demoSeed.subjects.map(
    (subject, idx) => ({
      id: `subj_lina_${idx + 1}`,
      studentId: "usr_001",
      subject: subject.name,
      score: subject.score,
      maxScore: 20,
      term: "Trimestre 2 · 2025",
      trend: subject.trend,
      validatedByParent: idx < 3,
      updatedAt: SEED_TIMESTAMP,
    }),
  );

  const extraSubjects: DemoSubjectResult[] = [
    {
      id: "subj_youssef_1",
      studentId: "usr_002",
      subject: "Mathématiques",
      score: 16.0,
      maxScore: 20,
      term: "Trimestre 2 · 2025",
      trend: 1.2,
      validatedByParent: true,
      updatedAt: SEED_TIMESTAMP,
    },
    {
      id: "subj_youssef_2",
      studentId: "usr_002",
      subject: "Sciences",
      score: 15.2,
      maxScore: 20,
      term: "Trimestre 2 · 2025",
      trend: 0.4,
      validatedByParent: false,
      updatedAt: SEED_TIMESTAMP,
    },
    {
      id: "subj_youssef_3",
      studentId: "usr_002",
      subject: "Anglais",
      score: 14.0,
      maxScore: 20,
      term: "Trimestre 2 · 2025",
      trend: 0.7,
      validatedByParent: false,
      updatedAt: SEED_TIMESTAMP,
    },
    {
      id: "subj_salma_1",
      studentId: "usr_003",
      subject: "Mathématiques",
      score: 14.8,
      maxScore: 20,
      term: "Semestre 1 · 2025",
      trend: 0.6,
      validatedByParent: true,
      updatedAt: SEED_TIMESTAMP,
    },
    {
      id: "subj_salma_2",
      studentId: "usr_003",
      subject: "Français",
      score: 16.8,
      maxScore: 20,
      term: "Semestre 1 · 2025",
      trend: 1.0,
      validatedByParent: true,
      updatedAt: SEED_TIMESTAMP,
    },
    {
      id: "subj_salma_3",
      studentId: "usr_003",
      subject: "Histoire-géographie",
      score: 15.4,
      maxScore: 20,
      term: "Semestre 1 · 2025",
      trend: 0.2,
      validatedByParent: true,
      updatedAt: SEED_TIMESTAMP,
    },
  ];

  const linaInterests: DemoInterest[] = demoSeed.interests.map((interest, idx) => ({
    id: `int_lina_${idx + 1}`,
    studentId: "usr_001",
    category: interest.name,
    score: interest.score,
    updatedAt: SEED_TIMESTAMP,
  }));

  const extraInterests: DemoInterest[] = [
    {
      id: "int_youssef_1",
      studentId: "usr_002",
      category: "Création numérique",
      score: 91,
      updatedAt: SEED_TIMESTAMP,
    },
    {
      id: "int_youssef_2",
      studentId: "usr_002",
      category: "Sciences & environnement",
      score: 72,
      updatedAt: SEED_TIMESTAMP,
    },
    {
      id: "int_salma_1",
      studentId: "usr_003",
      category: "Comprendre les autres",
      score: 94,
      updatedAt: SEED_TIMESTAMP,
    },
    {
      id: "int_salma_2",
      studentId: "usr_003",
      category: "Sciences & environnement",
      score: 68,
      updatedAt: SEED_TIMESTAMP,
    },
  ];

  const careers: DemoCareer[] = demoSeed.careers.map((career) => ({
    id: career.id,
    code: career.initials,
    title: career.title,
    category: career.category,
    initials: career.initials,
    studyYears: career.studyYears,
    description: career.description,
    longDescription: career.longDescription,
    color: career.color,
    minAverageRecommended: 12,
    createdAt: SEED_TIMESTAMP,
  }));

  const linaRecs: DemoCareerRecommendation[] = demoSeed.careers.map(
    (career, idx) => ({
      id: `rec_lina_${idx + 1}`,
      studentId: "usr_001",
      careerId: career.id,
      isDiscovered: true,
      isFavorite: idx < 4,
      match: career.match,
      updatedAt: SEED_TIMESTAMP,
    }),
  );

  const extraRecs: DemoCareerRecommendation[] = [
    {
      id: "rec_youssef_1",
      studentId: "usr_002",
      careerId: "career_002",
      isDiscovered: true,
      isFavorite: true,
      match: 90,
      updatedAt: SEED_TIMESTAMP,
    },
    {
      id: "rec_youssef_2",
      studentId: "usr_002",
      careerId: "career_003",
      isDiscovered: true,
      isFavorite: true,
      match: 85,
      updatedAt: SEED_TIMESTAMP,
    },
    {
      id: "rec_youssef_3",
      studentId: "usr_002",
      careerId: "career_004",
      isDiscovered: true,
      isFavorite: false,
      match: 77,
      updatedAt: SEED_TIMESTAMP,
    },
    {
      id: "rec_salma_1",
      studentId: "usr_003",
      careerId: "career_005",
      isDiscovered: true,
      isFavorite: true,
      match: 93,
      updatedAt: SEED_TIMESTAMP,
    },
    {
      id: "rec_salma_2",
      studentId: "usr_003",
      careerId: "career_006",
      isDiscovered: true,
      isFavorite: false,
      match: 82,
      updatedAt: SEED_TIMESTAMP,
    },
  ];

  const goals: DemoGoal[] = [
    {
      id: "goal_lina_1",
      studentId: "usr_001",
      titleFr: "Terminer le questionnaire de compétences",
      titleEn: "Complete the skills questionnaire",
      titleAr: "أكمل استبيان المهارات",
      progress: 100,
      completedMonth: "Sep",
      updatedAt: SEED_TIMESTAMP,
    },
    {
      id: "goal_lina_2",
      studentId: "usr_001",
      titleFr: "Explorer 6 métiers",
      titleEn: "Explore 6 careers",
      titleAr: "استكشف 6 مهن",
      progress: 100,
      completedMonth: "Oct",
      updatedAt: SEED_TIMESTAMP,
    },
    {
      id: "goal_lina_3",
      studentId: "usr_001",
      titleFr: "Importer les 3 bulletins",
      titleEn: "Upload 3 school reports",
      titleAr: "ارفع 3 كشوف للنقط",
      progress: 100,
      completedMonth: "Nov",
      updatedAt: SEED_TIMESTAMP,
    },
    {
      id: "goal_lina_4",
      studentId: "usr_001",
      titleFr: "Atteindre 16 de moyenne",
      titleEn: "Reach an average of 16",
      titleAr: "حقق معدل 16",
      progress: 88,
      completedMonth: null,
      updatedAt: SEED_TIMESTAMP,
    },
    {
      id: "goal_lina_5",
      studentId: "usr_001",
      titleFr: "Rencontrer un conseiller d’orientation",
      titleEn: "Meet a guidance counselor",
      titleAr: "قابل مستشاراً للتوجيه",
      progress: 40,
      completedMonth: null,
      updatedAt: SEED_TIMESTAMP,
    },
    {
      id: "goal_lina_6",
      studentId: "usr_001",
      titleFr: "Choisir 3 filières favorites",
      titleEn: "Choose 3 favorite study paths",
      titleAr: "اختر 3 مسارات دراسية مفضلة",
      progress: 67,
      completedMonth: null,
      updatedAt: SEED_TIMESTAMP,
    },
    {
      id: "goal_youssef_1",
      studentId: "usr_002",
      titleFr: "Comparer deux écoles d’ingénieurs",
      titleEn: "Compare two engineering schools",
      titleAr: "قارن بين مدرستين للمهندسين",
      progress: 100,
      completedMonth: "Dec",
      updatedAt: SEED_TIMESTAMP,
    },
    {
      id: "goal_salma_1",
      studentId: "usr_003",
      titleFr: "Préparer un entretien d’orientation",
      titleEn: "Prepare a guidance interview",
      titleAr: "استعد لمقابلة التوجيه",
      progress: 100,
      completedMonth: "Oct",
      updatedAt: SEED_TIMESTAMP,
    },
  ];

  return {
    users,
    schools,
    students,
    subjects: [...linaSubjects, ...extraSubjects],
    interests: [...linaInterests, ...extraInterests],
    careers,
    recommendations: [...linaRecs, ...extraRecs],
    goals,
  };
}
