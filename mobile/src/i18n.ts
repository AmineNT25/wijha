export type Language = "fr" | "en" | "ar";

const translations = {
  fr: {
    welcome: "Ton parcours, notre guide",
    introduction:
      "Découvre tes intérêts, explore des métiers et avance à ton rythme.",
    chooseLanguage: "Choisis ta langue",
    getStarted: "Commencer",
    home: "Accueil",
    explore: "Carrières",
    goals: "Objectifs",
    activities: "Activités",
    assistant: "Assistant",
    profile: "Profil",
    hello: "Bonjour",
    journey: "Ton parcours se construit pas à pas.",
    demoMode: "Aperçu avec des données d’exemple",
    demoHint: "Connecte un service WIJHA pour afficher tes vraies données.",
    progress: "Profil complété",
    interests: "Centres d’intérêt",
    careers: "Pistes métiers",
    subjects: "Matières suivies",
    average: "Moyenne",
    exploreCareers: "Découvrir des métiers",
    suggestionsOnly: "Des pistes pour réfléchir, jamais des décisions.",
    searchCareers: "Rechercher un métier",
    studyYears: "ans d’études indicatifs",
    viewCareer: "Découvrir ce métier",
    activitiesTitle: "Petits défis, grandes découvertes",
    activitiesHint:
      "Des idées à essayer. Elles ne sont pas suivies par un serveur.",
    tryActivity: "Voir l’idée",
    assistantTitle: "Ton guide d’orientation",
    assistantHint: "Pose une question sur tes études ou un métier.",
    assistantUnavailable:
      "Le service de l’assistant n’est pas connecté. Configure l’API WIJHA pour envoyer un message.",
    messagePlaceholder: "Écris ta question…",
    send: "Envoyer",
    profileTitle: "Mon espace",
    studentProfile: "Profil élève",
    learningStage: "Étape du parcours",
    reviewTitle: "Vérifier les notes",
    reviewHint:
      "Ces notes ne sont pas encore enregistrées. Modifie, ajoute ou supprime des lignes, puis confirme.",
    reviewReplace: "Sera remplacée",
    reviewSubject: "Matière",
    reviewGrade: "Note",
    reviewMax: "Max",
    reviewAdd: "Ajouter une matière",
    reviewRemove: "Supprimer",
    reviewCancel: "Annuler",
    reviewConfirm: "Confirmer et enregistrer",
    reviewSaved: "Notes enregistrées.",
    reviewInvalid: "Chaque note doit être comprise entre 0 et son maximum.",
    analyzeReport: "Analyser le bulletin",
    ageStage: "Collège · 14 ans",
    preferences: "Préférences",
    language: "Langue",
    theme: "Thème",
    light: "Clair",
    dark: "Sombre",
    schoolResults: "Résultats scolaires",
    schoolResultsHint:
      "Choisis un bulletin PDF contenant du texte (5 Mo maximum). Les notes extraites restent à vérifier et ne sont pas enregistrées.",
    choosePdf: "Choisir un PDF",
    uploadReport: "Envoyer le bulletin",
    pendingUpload: "En attente de connexion au service WIJHA.",
    fileTooLarge: "Le fichier ne doit pas dépasser 5 Mo.",
    selectReport: "Choisis d’abord un bulletin.",
    notificationDenied: "Les notifications n’ont pas été autorisées.",
    uploadSuccess:
      "Notes extraites. Elles doivent être vérifiées et ne sont pas enregistrées.",
    reviewExtractedNotes: "Notes extraites · à vérifier",
    notificationPermissions: "Rappels",
    enableReminders: "Autoriser les notifications",
    notificationPermissionHint:
      "Cela autorise seulement les notifications sur cet appareil. La livraison par le serveur n’est pas configurée.",
    loading: "Chargement…",
    retry: "Réessayer",
    emptyCareers: "Aucun métier ne correspond à cette recherche.",
    error: "Une erreur est survenue.",
    preview: "Aperçu",
    settings: "Paramètres",
  },
  en: {
    welcome: "Your path, our guide",
    introduction:
      "Discover interests, explore careers and move forward at your own pace.",
    chooseLanguage: "Choose your language",
    getStarted: "Get started",
    home: "Home",
    explore: "Careers",
    goals: "Goals",
    activities: "Activities",
    assistant: "Assistant",
    profile: "Profile",
    hello: "Hello",
    journey: "Your journey grows one step at a time.",
    demoMode: "Preview with sample data",
    demoHint: "Connect a WIJHA service to see your own data.",
    progress: "Profile complete",
    interests: "Interests",
    careers: "Career ideas",
    subjects: "Subjects tracked",
    average: "Average",
    exploreCareers: "Explore careers",
    suggestionsOnly: "Ideas to consider, never decisions.",
    searchCareers: "Search careers",
    studyYears: "indicative study years",
    viewCareer: "Explore this career",
    activitiesTitle: "Small challenges, big discoveries",
    activitiesHint:
      "Ideas to try. These are not tracked by a server.",
    tryActivity: "View idea",
    assistantTitle: "Your career guide",
    assistantHint: "Ask a question about school or a career.",
    assistantUnavailable:
      "The assistant service is not connected. Configure the WIJHA API to send a message.",
    messagePlaceholder: "Write your question…",
    send: "Send",
    profileTitle: "My space",
    studentProfile: "Student profile",
    learningStage: "Learning stage",
    reviewTitle: "Review grades",
    reviewHint:
      "These grades are not saved yet. Edit, add or remove rows, then confirm.",
    reviewReplace: "Will be replaced",
    reviewSubject: "Subject",
    reviewGrade: "Grade",
    reviewMax: "Max",
    reviewAdd: "Add a subject",
    reviewRemove: "Remove",
    reviewCancel: "Cancel",
    reviewConfirm: "Confirm and save",
    reviewSaved: "Grades saved.",
    reviewInvalid: "Each grade must be between 0 and its maximum.",
    analyzeReport: "Analyze report",
    ageStage: "Middle school · age 14",
    preferences: "Preferences",
    language: "Language",
    theme: "Theme",
    light: "Light",
    dark: "Dark",
    schoolResults: "School results",
    schoolResultsHint:
      "Choose a text-based PDF report (5 MB maximum). Extracted grades need review and are not saved.",
    choosePdf: "Choose a PDF",
    uploadReport: "Send report",
    pendingUpload: "Waiting for a WIJHA service connection.",
    fileTooLarge: "The file must be 5 MB or smaller.",
    selectReport: "Choose a report first.",
    notificationDenied: "Notifications were not allowed.",
    uploadSuccess:
      "Grades extracted. They need review and are not saved.",
    reviewExtractedNotes: "Extracted grades · review required",
    notificationPermissions: "Reminders",
    enableReminders: "Allow notifications",
    notificationPermissionHint:
      "This only enables notifications on this device. Server delivery is not configured.",
    loading: "Loading…",
    retry: "Try again",
    emptyCareers: "No careers match this search.",
    error: "Something went wrong.",
    preview: "Preview",
    settings: "Settings",
  },
  ar: {
    welcome: "مسارك، مرشدك",
    introduction:
      "اكتشف اهتماماتك واستكشف المهن وتقدم وفق إيقاعك.",
    chooseLanguage: "اختر لغتك",
    getStarted: "ابدأ",
    home: "الرئيسية",
    explore: "المهن",
    goals: "الأهداف",
    activities: "أنشطة",
    assistant: "المساعد",
    profile: "الملف",
    hello: "مرحباً",
    journey: "يتطور مسارك خطوة بخطوة.",
    demoMode: "معاينة ببيانات تجريبية",
    demoHint: "اربط خدمة WIJHA لعرض بياناتك الحقيقية.",
    progress: "اكتمال الملف",
    interests: "الاهتمامات",
    careers: "مسارات مهنية",
    subjects: "المواد الدراسية",
    average: "المعدل",
    exploreCareers: "اكتشف المهن",
    suggestionsOnly: "أفكار للتفكير وليست قرارات نهائية.",
    searchCareers: "ابحث عن مهنة",
    studyYears: "سنوات دراسة تقريبية",
    viewCareer: "اكتشف هذه المهنة",
    activitiesTitle: "تحديات صغيرة واكتشافات كبيرة",
    activitiesHint: "أفكار للتجربة. لا يتابعها خادم.",
    tryActivity: "عرض الفكرة",
    assistantTitle: "مرشدك للتوجيه",
    assistantHint: "اسأل عن دراستك أو عن مهنة.",
    assistantUnavailable:
      "خدمة المساعد غير متصلة. أعد إعداد واجهة WIJHA لإرسال رسالة.",
    messagePlaceholder: "اكتب سؤالك…",
    send: "إرسال",
    profileTitle: "مساحتي",
    studentProfile: "ملف التلميذ",
    learningStage: "المرحلة الدراسية",
    reviewTitle: "مراجعة النقط",
    reviewHint:
      "لم تُحفظ هذه النقط بعد. عدّل أو أضف أو احذف الصفوف ثم أكّد.",
    reviewReplace: "سيتم استبدالها",
    reviewSubject: "المادة",
    reviewGrade: "النقطة",
    reviewMax: "الحد الأقصى",
    reviewAdd: "إضافة مادة",
    reviewRemove: "حذف",
    reviewCancel: "إلغاء",
    reviewConfirm: "تأكيد وحفظ",
    reviewSaved: "تم حفظ النقط.",
    reviewInvalid: "يجب أن تكون كل نقطة بين 0 والحد الأقصى.",
    analyzeReport: "تحليل الكشف",
    ageStage: "الإعدادي · 14 سنة",
    preferences: "التفضيلات",
    language: "اللغة",
    theme: "المظهر",
    light: "فاتح",
    dark: "داكن",
    schoolResults: "النتائج الدراسية",
    schoolResultsHint:
      "اختر بيان نقط PDF يحتوي على نص (بحد أقصى 5 ميغابايت). يجب مراجعة النقط المستخرجة وهي غير محفوظة.",
    choosePdf: "اختر ملف PDF",
    uploadReport: "إرسال البيان",
    pendingUpload: "في انتظار الاتصال بخدمة WIJHA.",
    fileTooLarge: "يجب ألا يتجاوز حجم الملف 5 ميغابايت.",
    selectReport: "اختر بيان النقط أولاً.",
    notificationDenied: "لم يتم السماح بالإشعارات.",
    uploadSuccess: "تم استخراج النقط. يجب مراجعتها وهي غير محفوظة.",
    reviewExtractedNotes: "النقط المستخرجة · تتطلب المراجعة",
    notificationPermissions: "التذكيرات",
    enableReminders: "السماح بالإشعارات",
    notificationPermissionHint:
      "يسمح هذا بإشعارات هذا الجهاز فقط. لم يتم إعداد الإرسال عبر الخادم.",
    loading: "جارٍ التحميل…",
    retry: "أعد المحاولة",
    emptyCareers: "لا توجد مهن تطابق بحثك.",
    error: "حدث خطأ.",
    preview: "معاينة",
    settings: "الإعدادات",
  },
} as const;

export type TranslationKey = keyof (typeof translations)["fr"];

export function translate(language: Language, key: TranslationKey): string {
  return translations[language][key];
}

export function isRtl(language: Language): boolean {
  return language === "ar";
}

export function learningStage(age: number | null, language: Language): string {
  if (age === null) {
    if (language === "ar") return "المرحلة الدراسية غير محددة";
    if (language === "en") return "Learning stage not specified";
    return "Étape du parcours non précisée";
  }
  if (language === "ar") {
    if (age <= 11) return `الابتدائي · ${age} سنة`;
    if (age <= 15) return `الإعدادي · ${age} سنة`;
    if (age <= 18) return `الثانوي · ${age} سنة`;
    return `التعليم العالي · ${age} سنة`;
  }
  if (language === "en") {
    if (age <= 11) return `Primary school · age ${age}`;
    if (age <= 15) return `Middle school · age ${age}`;
    if (age <= 18) return `High school · age ${age}`;
    return `Higher education · age ${age}`;
  }
  if (age <= 11) return `Primaire · ${age} ans`;
  if (age <= 15) return `Collège · ${age} ans`;
  if (age <= 18) return `Lycée · ${age} ans`;
  return `Études supérieures · ${age} ans`;
}
