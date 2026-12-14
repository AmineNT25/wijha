import { useEffect, useMemo, useState } from "react";
import { careerApi } from "./services/careerApi";
import type { Career, DashboardData, Language, Page, UserRole } from "./types/career";
import wijhaLogo from "./assets/wijha-logo.png";

const navigation: { id: Page; label: Record<Language, string> }[] = [
  { id: "dashboard", label: { fr: "Accueil", en: "Home", ar: "الرئيسية" } },
  { id: "school", label: { fr: "Parcours", en: "School", ar: "الدراسة" } },
  { id: "careers", label: { fr: "Métiers", en: "Careers", ar: "المهن" } },
  { id: "assistant", label: { fr: "Assistant", en: "Assistant", ar: "المساعد" } },
  { id: "reports", label: { fr: "Rapports", en: "Reports", ar: "التقارير" } },
];

const copy = {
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
    uploadHint: "PDF, JPG ou PNG · 10 Mo maximum",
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
    uploadHint: "PDF, JPG or PNG · 10 MB maximum",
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
    uploadHint: "PDF أو JPG أو PNG · بحد أقصى 10 ميغابايت",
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
};

function StatCard({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <article className="stat-card">
      <p>{label}</p>
      <strong>{value}</strong>
      <span>{note}</span>
    </article>
  );
}

function localized(language: Language, fr: string, en: string, ar: string) {
  return language === "ar" ? ar : language === "en" ? en : fr;
}

const arabicSubjects: Record<string, string> = {
  Mathématiques: "الرياضيات",
  Sciences: "العلوم",
  Français: "اللغة الفرنسية",
  Anglais: "اللغة الإنجليزية",
  "Histoire-géographie": "التاريخ والجغرافيا",
};

const arabicInterests: Record<string, string> = {
  "Sciences & environnement": "العلوم والبيئة",
  "Création numérique": "الإبداع الرقمي",
  "Comprendre les autres": "فهم الآخرين",
};

const arabicCareers: Record<string, { title: string; category: string; description: string }> = {
  career_001: { title: "مهندسة بيئية", category: "العلوم والتأثير", description: "ابتكار حلول عملية لحماية الموارد الطبيعية." },
  career_002: { title: "مصممة تفاعل", category: "الإبداع والتكنولوجيا", description: "تصميم تجارب رقمية بسيطة ومفيدة ومتاحة للجميع." },
  career_003: { title: "عالمة بيانات", category: "البيانات والبحث", description: "تحويل البيانات المعقدة إلى إجابات واضحة." },
  career_004: { title: "مهندسة معمارية", category: "الإبداع والفضاء", description: "تصميم فضاءات تناسب احتياجات الناس والمدن." },
  career_005: { title: "أخصائية نفسية", category: "الإنسان والمجتمع", description: "الاستماع والفهم ومرافقة الأشخاص في مراحل حياتهم." },
  career_006: { title: "عالمة أحياء", category: "علوم الحياة", description: "دراسة الكائنات الحية لفهم الصحة والأنظمة البيئية." },
};

function subjectLabel(name: string, language: Language) {
  return language === "ar" ? arabicSubjects[name] ?? name : name;
}

function careerLabel(career: Career, language: Language) {
  return language === "ar" ? arabicCareers[career.id] ?? career : career;
}

function CareerCard({
  career,
  language,
  onSelect,
}: {
  career: Career;
  language: Language;
  onSelect: (career: Career) => void;
}) {
  const translatedCareer = careerLabel(career, language);
  return (
    <article className="career-card">
      <div className="career-image" style={{ background: career.color }}>
        <span>{career.initials}</span>
        <small>{translatedCareer.category}</small>
      </div>
      <div className="career-body">
        <div className="match-row">
          <span>
            {career.match}% {localized(language, "compatible", "match", "توافق")}
          </span>
          <small>
            {career.studyYears} {localized(language, "ans d’études", "years of study", "سنوات دراسة")}
          </small>
        </div>
        <h3>{translatedCareer.title}</h3>
        <p>{translatedCareer.description}</p>
        <button onClick={() => onSelect(career)} type="button">
          {localized(language, "Découvrir ce métier", "Explore this career", "اكتشف هذه المهنة")}
        </button>
      </div>
    </article>
  );
}

function Dashboard({
  data,
  language,
  onNavigate,
}: {
  data: DashboardData;
  language: Language;
  onNavigate: (page: Page) => void;
}) {
  const t = copy[language];
  return (
    <>
      <section className="hero">
        <div>
          <p className="overline">{localized(language, "Mon espace personnel", "My space", "مساحتي الشخصية")}</p>
          <h1>
            {t.greeting}, {data.user.firstName}.
          </h1>
          <p className="hero-copy">{t.subtitle}</p>
          <div className="hero-actions">
            <button className="primary-button" onClick={() => onNavigate("careers")} type="button">
              {t.explore}
            </button>
            <button className="secondary-button" onClick={() => onNavigate("assistant")} type="button">
              {t.ask}
            </button>
          </div>
        </div>
        <div className="profile-progress">
          <div className="progress-value">
            <strong>{data.profileCompletion}%</strong>
            <span>{t.progress}</span>
          </div>
          <div className="progress-bar">
            <span style={{ width: `${data.profileCompletion}%` }} />
          </div>
          <p>{localized(language, "Encore 2 étapes pour enrichir tes recommandations.", "Two more steps to improve your recommendations.", "خطوتان إضافيتان لتحسين اقتراحاتك.")}</p>
        </div>
      </section>

      <section className="stats-grid" aria-label="Aperçu du profil">
        <StatCard label={t.progress} value={`${data.profileCompletion}%`} note={localized(language, "+8% ce mois-ci", "+8% this month", "+8% هذا الشهر")} />
        <StatCard label={t.subjects} value={`${data.subjects.length}`} note={localized(language, "2 points forts", "2 strengths", "نقطتا قوة")} />
        <StatCard label={t.discoveries} value={`${data.discoveredCareers}`} note={localized(language, "3 favoris", "3 favourites", "3 مفضلة")} />
      </section>

      <div className="dashboard-grid">
        <section className="panel interests-panel">
          <div className="section-heading">
            <div>
              <p className="overline">{localized(language, "Profil évolutif", "Evolving profile", "ملف متطور")}</p>
              <h2>{t.interests}</h2>
              <span>{t.interestsHint}</span>
            </div>
          </div>
          <div className="interest-list">
            {data.interests.map((interest, index) => (
              <div className="interest-row" key={interest.name}>
                <span className="interest-rank">0{index + 1}</span>
                <div>
                  <strong>{language === "ar" ? arabicInterests[interest.name] ?? interest.name : interest.name}</strong>
                  <div className="mini-track">
                    <span style={{ width: `${interest.score}%` }} />
                  </div>
                </div>
                <small>{interest.score}%</small>
              </div>
            ))}
          </div>
          <button className="text-button" onClick={() => onNavigate("school")} type="button">
            {localized(language, "Mettre à jour mes intérêts", "Update my interests", "تحديث اهتماماتي")}
          </button>
        </section>

        <section className="panel school-panel">
          <div className="section-heading">
            <div>
              <p className="overline">{localized(language, "Cette année", "This year", "هذه السنة")}</p>
              <h2>{localized(language, "Progression scolaire", "School progress", "التقدم الدراسي")}</h2>
              <span>{localized(language, "Résultats du dernier trimestre", "Latest term results", "نتائج الدورة الأخيرة")}</span>
            </div>
            <strong className="average">{data.average}/20</strong>
          </div>
          <div className="subject-list">
            {data.subjects.slice(0, 4).map((subject) => (
              <div className="subject-row" key={subject.name}>
                <span>{subjectLabel(subject.name, language)}</span>
                <div className="subject-track">
                  <span style={{ width: `${subject.score * 5}%` }} />
                </div>
                <strong>{subject.score}</strong>
                <small className={subject.trend >= 0 ? "positive" : "negative"}>
                  {subject.trend >= 0 ? "+" : ""}
                  {subject.trend}
                </small>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="recommendations">
        <div className="section-heading horizontal">
          <div>
            <p className="overline">{localized(language, "Selon ton profil actuel", "Based on your current profile", "حسب ملفك الحالي")}</p>
            <h2>{t.recommendations}</h2>
            <span>{t.recommendationsHint}</span>
          </div>
          <button className="text-button" onClick={() => onNavigate("careers")} type="button">
            {t.viewAll}
          </button>
        </div>
        <div className="career-grid">
          {data.careers.slice(0, 3).map((career) => (
            <CareerCard career={career} key={career.id} language={language} onSelect={() => onNavigate("careers")} />
          ))}
        </div>
      </section>
    </>
  );
}

function SchoolPage({
  data,
  language,
}: {
  data: DashboardData;
  language: Language;
}) {
  const t = copy[language];
  const [fileName, setFileName] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadState, setUploadState] = useState<"idle" | "uploading" | "ready">("idle");

  const prepareAnalysis = async () => {
    if (!selectedFile) return;
    setUploadState("uploading");
    await careerApi.uploadSchoolReport(selectedFile);
    setUploadState("ready");
  };
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="overline">{localized(language, "Analyse scolaire", "School analysis", "التحليل الدراسي")}</p>
          <h1>{t.schoolTitle}</h1>
          <p>{t.schoolHint}</p>
        </div>
        <button className="primary-button" onClick={() => document.getElementById("report-file")?.click()} type="button">
          {t.addReport}
        </button>
      </div>
      <div className="school-layout">
        <section className="panel results-panel">
          <div className="section-heading horizontal">
            <div>
              <p className="overline">{localized(language, "Trimestre 2 · 2025", "Term 2 · 2025", "الدورة الثانية · 2025")}</p>
              <h2>{t.latest}</h2>
            </div>
            <strong className="average">{data.average}/20</strong>
          </div>
          <div className="result-table">
            <div className="table-row table-head">
              <span>{localized(language, "Matière", "Subject", "المادة")}</span>
              <span>{localized(language, "Résultat", "Result", "النتيجة")}</span>
              <span>{localized(language, "Évolution", "Progress", "التطور")}</span>
            </div>
            {data.subjects.map((subject) => (
              <div className="table-row" key={subject.name}>
                <strong>{subjectLabel(subject.name, language)}</strong>
                <span>{subject.score}/20</span>
                <span className={subject.trend >= 0 ? "positive" : "negative"}>
                  {subject.trend >= 0 ? "+" : ""}
                  {subject.trend} {localized(language, "point", "point", "نقطة")}
                </span>
              </div>
            ))}
          </div>
        </section>
        <aside className="upload-card">
          <p className="overline">{localized(language, "Nouveau document", "New document", "وثيقة جديدة")}</p>
          <h2>{t.uploadTitle}</h2>
          <p>{fileName || t.uploadHint}</p>
          <input
            accept=".pdf,.jpg,.jpeg,.png"
            id="report-file"
            onChange={(event) => {
              const file = event.target.files?.[0] ?? null;
              setSelectedFile(file);
              setFileName(file?.name ?? "");
              setUploadState("idle");
            }}
            type="file"
          />
          <label htmlFor="report-file">{fileName ? localized(language, "Changer de fichier", "Change file", "تغيير الملف") : t.chooseFile}</label>
          {fileName && (
            <button disabled={uploadState === "uploading"} onClick={prepareAnalysis} type="button">
              {uploadState === "uploading"
                ? localized(language, "Envoi en cours…", "Uploading…", "جارٍ الرفع…")
                : uploadState === "ready"
                  ? localized(language, "Analyse programmée", "Analysis scheduled", "تمت برمجة التحليل")
                  : localized(language, "Préparer l’analyse", "Prepare analysis", "تحضير التحليل")}
            </button>
          )}
          <small>{localized(language, "Le document sera vérifié avant toute analyse.", "The document will be checked before analysis.", "سيتم التحقق من الوثيقة قبل تحليلها.")}</small>
        </aside>
      </div>
    </>
  );
}

function CareersPage({ data, language }: { data: DashboardData; language: Language }) {
  const t = copy[language];
  const [query, setQuery] = useState("");
  const [selectedCareer, setSelectedCareer] = useState<Career | null>(null);
  const careers = data.careers.filter((career) =>
    `${careerLabel(career, language).title} ${careerLabel(career, language).category}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );

  return (
    <>
      <div className="page-heading careers-heading">
        <div>
          <p className="overline">{localized(language, "Bibliothèque des métiers", "Career library", "دليل المهن")}</p>
          <h1>{t.careerTitle}</h1>
          <p>{t.careerHint}</p>
        </div>
        <input
          aria-label={t.search}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t.search}
          type="search"
          value={query}
        />
      </div>
      <div className="career-grid full">
        {careers.map((career) => (
          <CareerCard career={career} key={career.id} language={language} onSelect={setSelectedCareer} />
        ))}
      </div>
      {selectedCareer && (
        <div className="career-detail">
          <button aria-label="Fermer" onClick={() => setSelectedCareer(null)} type="button">
            {localized(language, "Fermer", "Close", "إغلاق")}
          </button>
          <p className="overline">{careerLabel(selectedCareer, language).category}</p>
          <h2>{careerLabel(selectedCareer, language).title}</h2>
          <p>{language === "ar" ? careerLabel(selectedCareer, language).description : selectedCareer.longDescription}</p>
          <div>
            <span>{localized(language, "Compatibilité actuelle", "Current match", "التوافق الحالي")}</span>
            <strong>{selectedCareer.match}%</strong>
          </div>
          <small>
            {localized(language, "Cette suggestion est une piste de découverte basée sur ton profil actuel. Elle évoluera avec toi.", "This suggestion is based on your current profile and will evolve with you.", "هذا الاقتراح مبني على ملفك الحالي وسيتطور معك.")}
          </small>
        </div>
      )}
    </>
  );
}

function AssistantPage({ language }: { language: Language }) {
  const t = copy[language];
  const [message, setMessage] = useState("");
  const welcomeMessage = localized(
    language,
    "Bonjour Lina. Je peux t’aider à comprendre un métier, réfléchir à tes centres d’intérêt ou préparer une question sur tes études.",
    "Hello Lina. I can help you understand a career, explore your interests or think about your studies.",
    "مرحباً لينا. يمكنني مساعدتك على فهم مهنة، واستكشاف اهتماماتك، والتفكير في دراستك.",
  );
  const [conversation, setConversation] = useState([
    {
      from: "assistant",
      text: welcomeMessage,
    },
  ]);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    setConversation((current) =>
      current.length === 1 && current[0].from === "assistant"
        ? [{ from: "assistant", text: welcomeMessage }]
        : current,
    );
  }, [welcomeMessage]);

  const sendMessage = async () => {
    const content = message.trim();
    if (!content || isSending) return;
    setConversation((current) => [
      ...current,
      { from: "user", text: content },
    ]);
    setMessage("");
    setIsSending(true);
    const response = await careerApi.sendAssistantMessage(content);
    setConversation((current) => [...current, { from: "assistant", text: response.reply }]);
    setIsSending(false);
  };

  return (
    <div className="assistant-layout">
      <section className="assistant-intro">
        <p className="overline">{localized(language, "Conversation guidée", "Guided conversation", "محادثة موجهة")}</p>
        <h1>{t.assistantTitle}</h1>
        <p>{t.assistantHint}</p>
        <div className="prompt-list">
          <button onClick={() => setMessage(localized(language, "Quels métiers utilisent les mathématiques ?", "Which careers use mathematics?", "ما المهن التي تستخدم الرياضيات؟"))} type="button">
            {localized(language, "Métiers et mathématiques", "Careers and mathematics", "المهن والرياضيات")}
          </button>
          <button onClick={() => setMessage(localized(language, "Comment découvrir si j’aime programmer ?", "How can I discover whether I like programming?", "كيف أكتشف إن كنت أحب البرمجة؟"))} type="button">
            {localized(language, "Découvrir la programmation", "Discover programming", "اكتشاف البرمجة")}
          </button>
          <button onClick={() => setMessage(localized(language, "Quelles études pour devenir architecte ?", "What should I study to become an architect?", "ما الدراسة اللازمة لأصبح مهندسة معمارية؟"))} type="button">
            {localized(language, "Études d’architecture", "Architecture studies", "دراسة الهندسة المعمارية")}
          </button>
        </div>
      </section>
      <section className="chat-panel">
        <div className="chat-status">
          <span />
          {localized(language, "Guide disponible", "Guide available", "المرشد متاح")}
          <small>{localized(language, "Les réponses restent des conseils", "Answers are guidance only", "الإجابات إرشادية فقط")}</small>
        </div>
        <div className="messages" aria-live="polite">
          {conversation.map((item, index) => (
            <p className={item.from} key={`${item.from}-${index}`}>
              {item.text}
            </p>
          ))}
        </div>
        <div className="message-form">
          <input
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") void sendMessage();
            }}
            placeholder={t.message}
            value={message}
          />
          <button disabled={isSending} onClick={() => void sendMessage()} type="button">
            {isSending ? "…" : t.send}
          </button>
        </div>
      </section>
    </div>
  );
}

function ReportsPage({ language, role }: { language: Language; role: UserRole }) {
  const t = copy[language];
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="overline">
            {role === "parent"
              ? localized(language, "Espace parent", "Parent space", "فضاء ولي الأمر")
              : localized(language, "Mon évolution", "My progress", "تطوري")}
          </p>
          <h1>{t.reportTitle}</h1>
          <p>{t.reportHint}</p>
        </div>
        <button className="primary-button" type="button">
          {localized(language, "Générer une synthèse", "Generate summary", "إنشاء ملخص")}
        </button>
      </div>
      <div className="report-grid">
        {[
          [
            localized(language, "Rapport mensuel", "Monthly report", "التقرير الشهري"),
            localized(language, "Mai 2025", "May 2025", "ماي 2025"),
            localized(language, "Les intérêts scientifiques se confirment et la curiosité reste stable.", "Scientific interests are becoming clearer and curiosity remains steady.", "تتضح الاهتمامات العلمية ويستمر الفضول المعرفي."),
          ],
          [
            localized(language, "Bilan semestriel", "Semester review", "الحصيلة النصف سنوية"),
            localized(language, "Janvier — Juin 2025", "January — June 2025", "يناير — يونيو 2025"),
            localized(language, "Une progression régulière en mathématiques et en sciences.", "Steady progress in mathematics and science.", "تقدم منتظم في الرياضيات والعلوم."),
          ],
          [
            localized(language, "Synthèse annuelle", "Annual summary", "الملخص السنوي"),
            localized(language, "Année scolaire 2024–2025", "School year 2024–2025", "السنة الدراسية 2024–2025"),
            localized(language, "Disponible à la fin du troisième trimestre.", "Available at the end of the third term.", "متاح في نهاية الدورة الثالثة."),
          ],
        ].map(([title, period, description], index) => (
          <article className="report-card" key={title}>
            <span>0{index + 1}</span>
            <p className="overline">{period}</p>
            <h2>{title}</h2>
            <p>{description}</p>
            <button disabled={index === 2} type="button">
              {index === 2
                ? localized(language, "Bientôt disponible", "Coming soon", "متاح قريباً")
                : localized(language, "Consulter le rapport", "View report", "عرض التقرير")}
            </button>
          </article>
        ))}
      </div>
    </>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>("dashboard");
  const [language, setLanguage] = useState<Language>("fr");
  const [role, setRole] = useState<UserRole>("child");
  const [darkMode, setDarkMode] = useState(false);
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    careerApi
      .getDashboard()
      .then((response) => active && setData(response))
      .catch(() => active && setError("Impossible de charger le tableau de bord."));
    return () => {
      active = false;
    };
  }, []);

  const activeLabel = useMemo(
    () => navigation.find((item) => item.id === page)?.label[language] ?? "",
    [language, page],
  );

  if (error) return <div className="state-screen">{error}</div>;
  if (!data) return <div className="state-screen">Préparation de ton espace…</div>;

  return (
    <div
      className="career-app"
      data-theme={darkMode ? "dark" : "light"}
      dir={language === "ar" ? "rtl" : "ltr"}
    >
      <aside className="app-sidebar">
        <div className="logo">
          <img alt="WIJHA — Ton parcours, notre guide" src={wijhaLogo} />
        </div>
        <nav aria-label="Navigation principale">
          {navigation.map((item, index) => (
            <button
              className={page === item.id ? "active" : ""}
              key={item.id}
              onClick={() => setPage(item.id)}
              type="button"
            >
              <span>0{index + 1}</span>
              {item.label[language]}
            </button>
          ))}
        </nav>
        <div className="sidebar-profile">
          <div className="avatar">LB</div>
          <div>
            <strong>{data.user.firstName} B.</strong>
            <span>
              {role === "child"
                ? localized(language, "Profil enfant", "Child profile", "ملف الطفل")
                : localized(language, "Vue parent", "Parent view", "عرض ولي الأمر")}
            </span>
          </div>
        </div>
      </aside>

      <main className="app-main">
        <header className="app-header">
          <div>
            <span className="mobile-logo">W</span>
            <p>{activeLabel}</p>
          </div>
          <div className="header-actions">
            <select
              aria-label="Langue"
              onChange={(event) => setLanguage(event.target.value as Language)}
              value={language}
            >
              <option value="fr">FR</option>
              <option value="en">EN</option>
              <option value="ar">AR</option>
            </select>
            <button className="mode-button" onClick={() => setRole((value) => (value === "child" ? "parent" : "child"))} type="button">
              {role === "child"
                ? localized(language, "Espace parent", "Parent space", "فضاء ولي الأمر")
                : localized(language, "Espace enfant", "Child space", "فضاء الطفل")}
            </button>
            <label className="theme-switch">
              <input
                aria-label={localized(language, "Activer le mode sombre", "Enable dark mode", "تفعيل الوضع الداكن")}
                checked={darkMode}
                onChange={(event) => setDarkMode(event.target.checked)}
                type="checkbox"
              />
              <span className="switch-track"><span /></span>
              <b>{darkMode ? localized(language, "Clair", "Light", "فاتح") : localized(language, "Sombre", "Dark", "داكن")}</b>
            </label>
          </div>
        </header>

        <div className="page-content">
          {page === "dashboard" && <Dashboard data={data} language={language} onNavigate={setPage} />}
          {page === "school" && <SchoolPage data={data} language={language} />}
          {page === "careers" && <CareersPage data={data} language={language} />}
          {page === "assistant" && <AssistantPage language={language} />}
          {page === "reports" && <ReportsPage language={language} role={role} />}
        </div>
      </main>

      <nav className="mobile-navigation" aria-label="Navigation mobile">
        {navigation.map((item) => (
          <button
            className={page === item.id ? "active" : ""}
            key={item.id}
            onClick={() => setPage(item.id)}
            type="button"
          >
            {item.label[language]}
          </button>
        ))}
      </nav>
    </div>
  );
}
