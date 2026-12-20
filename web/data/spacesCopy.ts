import type { Career, Language, SpacePage } from "@/types/career";

export const spaceNavigation: { id: SpacePage; label: Record<Language, string> }[] = [
  { id: "dashboard", label: { fr: "Tableau de bord", en: "Dashboard", ar: "لوحة التحكم" } },
  { id: "careers", label: { fr: "Carrières", en: "Careers", ar: "المهن" } },
  { id: "bulletins", label: { fr: "Bulletins", en: "School reports", ar: "كشوف النقط" } },
  { id: "goals", label: { fr: "Objectifs", en: "Goals", ar: "الأهداف" } },
  { id: "assistant", label: { fr: "Assistant", en: "Assistant", ar: "المساعد" } },
];

export const spaceCopy = {
  fr: {
    greeting: "Bonjour",
    subtitle: "Voici ce qui se dessine dans ton parcours.",
    explore: "Explorer les métiers",
    ask: "Parler à mon guide",
    progress: "Profil complété",
    subjects: "Matières suivies",
    discoveries: "Métiers découverts",
    interests: "Tes centres d’intérêt",
    interestsHint: "Ils évoluent avec tes découvertes.",
    recommendations: "Des métiers à explorer",
    recommendationsHint: "Des pistes, jamais des choix définitifs.",
    viewAll: "Tout afficher",
    schoolTitle: "Ton parcours scolaire",
    schoolHint: "Une vue simple de tes progrès, sans jugement.",
    addReport: "Importer un bulletin",
    latest: "Derniers résultats",
    uploadTitle: "Ajouter un nouveau bulletin",
    uploadHint: "Bulletin PDF avec texte · 5 Mo maximum",
    chooseFile: "Choisir un fichier",
    careerTitle: "Découvre les métiers autrement",
    careerHint: "Recherche un domaine, une passion ou un métier.",
    search: "Rechercher un métier",
    assistantTitle: "Ton guide d’orientation",
    assistantHint: "Pose une question sur tes études, tes talents ou un métier.",
    message: "Écris ton message…",
    send: "Envoyer",
    reportTitle: "Rapports d’évolution",
    reportHint: "Des synthèses claires pour comprendre le parcours dans le temps.",
  },
  en: {
    greeting: "Hello",
    subtitle: "Here is what your journey is beginning to reveal.",
    explore: "Explore careers",
    ask: "Talk to my guide",
    progress: "Profile completed",
    subjects: "Subjects tracked",
    discoveries: "Careers discovered",
    interests: "Your interests",
    interestsHint: "They evolve as you discover new things.",
    recommendations: "Careers to explore",
    recommendationsHint: "Suggestions, never final decisions.",
    viewAll: "View all",
    schoolTitle: "Your school journey",
    schoolHint: "A simple view of your progress, without judgement.",
    addReport: "Upload report",
    latest: "Latest results",
    uploadTitle: "Add a new school report",
    uploadHint: "Text-based PDF report · 5 MB maximum",
    chooseFile: "Choose a file",
    careerTitle: "Discover careers differently",
    careerHint: "Search for a field, an interest or a career.",
    search: "Search for a career",
    assistantTitle: "Your career guide",
    assistantHint: "Ask about your studies, talents or a career.",
    message: "Write your message…",
    send: "Send",
    reportTitle: "Progress reports",
    reportHint: "Clear summaries to understand the journey over time.",
  },
  ar: {
    greeting: "مرحباً",
    subtitle: "إليك ما بدأ يظهر في مسارك.",
    explore: "استكشف المهن",
    ask: "تحدث مع مرشدي",
    progress: "اكتمال الملف",
    subjects: "المواد المتابعة",
    discoveries: "المهن المكتشفة",
    interests: "اهتماماتك",
    interestsHint: "تتطور مع اكتشافاتك.",
    recommendations: "مهن للاستكشاف",
    recommendationsHint: "اقتراحات وليست قرارات نهائية.",
    viewAll: "عرض الكل",
    schoolTitle: "مسارك الدراسي",
    schoolHint: "نظرة بسيطة على تقدمك، دون أحكام.",
    addReport: "رفع بيان النقط",
    latest: "أحدث النتائج",
    uploadTitle: "أضف بيان نقط جديد",
    uploadHint: "بيان نقط PDF نصي · بحد أقصى 5 ميغابايت",
    chooseFile: "اختر ملفاً",
    careerTitle: "اكتشف المهن بطريقة مختلفة",
    careerHint: "ابحث عن مجال أو شغف أو مهنة.",
    search: "ابحث عن مهنة",
    assistantTitle: "مرشدك للتوجيه",
    assistantHint: "اسأل عن دراستك أو مواهبك أو مهنة.",
    message: "اكتب رسالتك…",
    send: "إرسال",
    reportTitle: "تقارير التطور",
    reportHint: "ملخصات واضحة لفهم المسار مع مرور الوقت.",
  },
} as const;

export function localized(language: Language, fr: string, en: string, ar: string) {
  return language === "ar" ? ar : language === "en" ? en : fr;
}

const arabicSubjects: Record<string, string> = {
  Mathématiques: "الرياضيات",
  Sciences: "العلوم",
  Français: "اللغة الفرنسية",
  Anglais: "اللغة الإنجليزية",
  "Histoire-géographie": "التاريخ والجغرافيا",
};

export const arabicInterests: Record<string, string> = {
  "Sciences & environnement": "العلوم والبيئة",
  "Création numérique": "الإبداع الرقمي",
  "Comprendre les autres": "فهم الآخرين",
};

const arabicCareers: Record<
  string,
  { title: string; category: string; description: string }
> = {
  career_001: {
    title: "مهندسة بيئية",
    category: "العلوم والتأثير",
    description: "ابتكار حلول عملية لحماية الموارد الطبيعية.",
  },
  career_002: {
    title: "مصممة تفاعل",
    category: "الإبداع والتكنولوجيا",
    description: "تصميم تجارب رقمية بسيطة ومفيدة ومتاحة للجميع.",
  },
  career_003: {
    title: "عالمة بيانات",
    category: "البيانات والبحث",
    description: "تحويل البيانات المعقدة إلى إجابات واضحة.",
  },
  career_004: {
    title: "مهندسة معمارية",
    category: "الإبداع والفضاء",
    description: "تصميم فضاءات تناسب احتياجات الناس والمدن.",
  },
  career_005: {
    title: "أخصائية نفسية",
    category: "الإنسان والمجتمع",
    description: "الاستماع والفهم ومرافقة الأشخاص في مراحل حياتهم.",
  },
  career_006: {
    title: "عالمة أحياء",
    category: "علوم الحياة",
    description: "دراسة الكائنات الحية لفهم الصحة والأنظمة البيئية.",
  },
};

export function subjectLabel(name: string, language: Language) {
  return language === "ar" ? arabicSubjects[name] ?? name : name;
}

export function careerLabel(career: Career, language: Language) {
  return language === "ar" ? arabicCareers[career.id] ?? career : career;
}
