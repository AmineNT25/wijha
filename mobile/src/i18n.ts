export type Language = "fr" | "en" | "ar";

const translations = {
  fr: {
    welcome: "Ton parcours, notre guide",
    introduction:
      "Découvre tes intérêts, explore des métiers et avance à ton rythme.",
    chooseLanguage: "Choisis ta langue",
    getStarted: "Commencer",
    home: "Accueil",
    explore: "Explorer",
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
    ageStage: "Collège · 14 ans",
    preferences: "Préférences",
    language: "Langue",
    theme: "Thème",
    light: "Clair",
    dark: "Sombre",
    schoolResults: "Résultats scolaires",
    schoolResultsHint:
      "Choisis un bulletin PDF ou une photo. Les notes extraites devront être confirmées par une personne autorisée.",
    choosePdf: "Choisir un PDF",
    choosePhoto: "Choisir une photo",
    takePhoto: "Prendre une photo",
    uploadReport: "Envoyer le bulletin",
    pendingUpload: "En attente de connexion au service WIJHA.",
    fileTooLarge: "Le fichier ne doit pas dépasser 10 Mo.",
    selectReport: "Choisis d’abord un bulletin.",
    notificationDenied: "Les notifications n’ont pas été autorisées.",
    uploadSuccess:
      "Document envoyé. Les informations extraites ne sont pas validées.",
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
    explore: "Explore",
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
    ageStage: "Middle school · age 14",
    preferences: "Preferences",
    language: "Language",
    theme: "Theme",
    light: "Light",
    dark: "Dark",
    schoolResults: "School results",
    schoolResultsHint:
      "Choose a PDF report or photo. Extracted grades must be confirmed by an authorized person.",
    choosePdf: "Choose a PDF",
    choosePhoto: "Choose a photo",
    takePhoto: "Take a photo",
    uploadReport: "Send report",
    pendingUpload: "Waiting for a WIJHA service connection.",
    fileTooLarge: "The file must be 10 MB or smaller.",
    selectReport: "Choose a report first.",
    notificationDenied: "Notifications were not allowed.",
    uploadSuccess:
      "Document sent. Extracted information is not yet validated.",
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
    explore: "اكتشف",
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
    ageStage: "الإعدادي · 14 سنة",
    preferences: "التفضيلات",
    language: "اللغة",
    theme: "المظهر",
    light: "فاتح",
    dark: "داكن",
    schoolResults: "النتائج الدراسية",
    schoolResultsHint:
      "اختر بيان النقط بصيغة PDF أو صورة. يجب تأكيد النقط المستخرجة من شخص مخول.",
    choosePdf: "اختر ملف PDF",
    choosePhoto: "اختر صورة",
    takePhoto: "التقط صورة",
    uploadReport: "إرسال البيان",
    pendingUpload: "في انتظار الاتصال بخدمة WIJHA.",
    fileTooLarge: "يجب ألا يتجاوز حجم الملف 10 ميغابايت.",
    selectReport: "اختر بيان النقط أولاً.",
    notificationDenied: "لم يتم السماح بالإشعارات.",
    uploadSuccess: "تم إرسال الوثيقة. لم يتم التحقق من المعلومات المستخرجة.",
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

export function learningStage(age: number, language: Language): string {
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
