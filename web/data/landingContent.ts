export type Language = "en" | "fr" | "ar";

export interface LandingContent {
  dir: "ltr" | "rtl";
  nav: {
    brandSubtitle: string;
    links: {
      mission: string;
      spaces: string;
      features: string;
      journey: string;
      ai: string;
      security: string;
    };
    ctaPrimary: string;
    ctaGetStarted: string;
    ctaSignIn: string;
    ctaSignUp: string;
  };
  hero: {
    eyebrow: string;
    titleLine1: string;
    titleHighlight: string;
    subtitle: string;
    pills: string[];
    ctaExplore: string;
    ctaSpaces: string;
    ctaGetStarted: string;
    logoAlt: string;
  };
  corePrinciple: {
    eyebrow: string;
    quote: string;
    cards: { title: string; description: string }[];
  };
  problem: {
    eyebrow: string;
    title: string;
    items: string[];
  };
  objectives: {
    eyebrow: string;
    title: string;
    items: string[];
  };
  spaces: {
    eyebrow: string;
    title: string;
    child: {
      title: string;
      subtitle: string;
      items: string[];
    };
    parent: {
      title: string;
      subtitle: string;
      items: string[];
    };
  };
  pillars: {
    eyebrow: string;
    title: string;
    items: {
      title: string;
      description: string;
      tone: "lime" | "orange" | "blue";
    }[];
  };
  resultsAnalysis: {
    eyebrow: string;
    title: string;
    sourcesLabel: string;
    sources: {
      title: string;
      subtitle: string;
      tone: "orange" | "blue";
    }[];
    aiAnalysis: {
      title: string;
      items: string[];
    };
    validation: {
      title: string;
      description: string;
    };
    footerLeft: string;
    footerRight: string;
  };
  journey: {
    eyebrow: string;
    title: string;
    stages: {
      title: string;
      tone: "orange" | "blue" | "slate";
      items: string[];
    }[];
  };
  discovery: {
    eyebrow: string;
    title: string;
    waysLabel: string;
    ways: {
      title: string;
      description: string;
      tone: "orange" | "blue";
    }[];
    profileCard: {
      title: string;
      items: string[];
    };
    activitiesCard: {
      title: string;
      items: string[];
    };
    caption: string;
  };
  howItWorks: {
    eyebrow: string;
    title: string;
    steps: string[];
    caption: string;
  };
  aiSection: {
    eyebrow: string;
    title: string;
    centerTitle: string;
    centerSubtitle: string;
    leftItems: string[];
    rightItems: string[];
    note: string;
  };
  tracking: {
    eyebrow: string;
    title: string;
    childDashboard: {
      title: string;
      description: string;
    };
    parentDashboard: {
      title: string;
      description: string;
    };
    reports: {
      title: string;
      types: string[];
    };
    bottomCards: string[];
  };
  accessibility: {
    eyebrow: string;
    title: string;
    languagesTitle: string;
    platformsTitle: string;
    platforms: string[];
    modesTitle: string;
    modes: string[];
    footerNote: string;
    accentLabel: string;
  };
  security: {
    eyebrow: string;
    title: string;
    items: string[];
    banner: string;
  };
  scope: {
    eyebrow: string;
    title: string;
    moroccoTitle: string;
    moroccoItems: string[];
    moroccoFooter: string;
    evolutionsTitle: string;
    evolutionsItems: string[];
  };
  conclusion: {
    eyebrow: string;
    statement: string;
    highlight: string;
    backToTop: string;
    exploreSpaces: string;
    footerTagline: string;
  };
}

export const LANDING_CONTENT: Record<Language, LandingContent> = {
  en: {
    dir: "ltr",
    nav: {
      brandSubtitle: "Your path, our guide",
      links: {
        mission: "Mission",
        spaces: "Spaces",
        features: "Features",
        journey: "Journey",
        ai: "Modular AI",
        security: "Security",
      },
      ctaPrimary: "Dashboard",
      ctaGetStarted: "Get started",
      ctaSignIn: "Sign in",
      ctaSignUp: "Sign up",
    },
    hero: {
      eyebrow: "WIJHA",
      titleLine1: "Your path,",
      titleHighlight: "our guide",
      subtitle:
        "From school to your first job, WIJHA uses your grades and interests to suggest study paths and careers that may fit you.",
      pills: [
        "From age 6",
        "French · Arabic · English",
        "Morocco first",
        "Web · Android · iPhone",
      ],
      ctaExplore: "View dashboard",
      ctaSpaces: "Explore careers",
      ctaGetStarted: "Get started",
      logoAlt: "WIJHA — Ton parcours, notre guide",
    },
    corePrinciple: {
      eyebrow: "CORE PRINCIPLE",
      quote:
        "Artificial intelligence supports and advises, but never decides in place of the child.",
      cards: [
        {
          title: "Continuous",
          description: "Support from age 6 until entry into the working world.",
        },
        {
          title: "Personalized",
          description:
            "A profile that grows and evolves with the child, never locking them into a label.",
        },
        {
          title: "Under control",
          description:
            "The child and the parent stay in charge of decisions and of data.",
        },
      ],
    },
    problem: {
      eyebrow: "THE PROBLEM",
      title: "Why WIJHA?",
      items: [
        "Children know little about the careers and possibilities that exist.",
        "Interests and abilities change over time.",
        "Guidance decisions are sometimes made without knowing the student's profile well.",
        "Parents and students lack suitable information to prepare for the future.",
        "Traditional tools do not follow a student's evolution over several years.",
      ],
    },
    objectives: {
      eyebrow: "OBJECTIVES",
      title: "Ten objectives to support every journey",
      items: [
        "Support the child from age 6",
        "Build a school, personal and professional profile",
        "Analyze school results and how they evolve",
        "Identify interests, talents and skills",
        "Introduce fields of study and careers",
        "Offer activities to explore careers",
        "Guide school and university choices",
        "Gradually prepare for working life",
        "Help parents support their child's journey",
        "Keep a history while giving control over data",
      ],
    },
    spaces: {
      eyebrow: "USERS",
      title: "Two spaces, one journey",
      child: {
        title: "Child space",
        subtitle: "Interface and content adapted to age",
        items: [
          "View their profile",
          "Discover their interests",
          "Track school results",
          "Explore careers",
          "Take questionnaires and activities",
          "Chat with the AI assistant",
          "Set their own goals",
          "Review progress and reports",
        ],
      },
      parent: {
        title: "Parent space",
        subtitle: "Access rights evolve with the child's age and applicable rules",
        items: [
          "Follow their child's progress",
          "View authorized results and reports",
          "Understand interests and progress",
          "Receive tailored notifications",
          "Take part in the guidance",
          "Manage parental permissions and settings",
        ],
      },
    },
    pillars: {
      eyebrow: "FEATURES",
      title: "The six pillars of the app",
      items: [
        {
          title: "Accounts and profiles",
          description:
            "E-mail sign-up, secure authentication, mandatory parental consent for minors.",
          tone: "lime",
        },
        {
          title: "School results",
          description:
            "Report card import or connection to school platforms, analyzed at every import.",
          tone: "orange",
        },
        {
          title: "Interests and personality",
          description:
            "Questionnaires, games and observations: an evolving profile, never a final label.",
          tone: "blue",
        },
        {
          title: "Careers and guidance",
          description:
            "Automatic suggestions or free search, with age-adapted career profiles.",
          tone: "orange",
        },
        {
          title: "Hands-on activities",
          description:
            "Small projects, videos, career simulations and interactive exercises.",
          tone: "blue",
        },
        {
          title: "Continuous support",
          description:
            "Guidance that evolves from childhood to the job search.",
          tone: "lime",
        },
      ],
    },
    resultsAnalysis: {
      eyebrow: "RESULTS ANALYSIS",
      title: "From report card to insight, transparently",
      sourcesLabel: "SOURCES",
      sources: [
        {
          title: "PDF report card or photo",
          subtitle: "Uploaded by the user",
          tone: "orange",
        },
        {
          title: "School platform",
          subtitle: "Where an official integration exists",
          tone: "blue",
        },
      ],
      aiAnalysis: {
        title: "AI analysis",
        items: [
          "Grades by subject",
          "Strengths and difficulties",
          "Progress and changes",
          "Trends over time",
        ],
      },
      validation: {
        title: "Validation",
        description:
          "Imported information is checked and validated by the child and the parent, according to their permissions.",
      },
      footerLeft: "A new analysis at every import",
      footerRight:
        "First system targeted: Morocco, with possible international expansion",
    },
    journey: {
      eyebrow: "THE JOURNEY",
      title: "A companion at every stage of life",
      stages: [
        {
          title: "Childhood",
          tone: "orange",
          items: [
            "Discovering interests",
            "Developing skills",
            "Discovering careers",
          ],
        },
        {
          title: "Secondary school",
          tone: "blue",
          items: [
            "Exploring study tracks",
            "Comparing pathways",
            "Preparing guidance choices",
          ],
        },
        {
          title: "Higher education",
          tone: "slate",
          items: [
            "University guidance",
            "Discovering programs",
            "Finding courses and internships",
          ],
        },
        {
          title: "Professional life",
          tone: "orange",
          items: [
            "Creating and improving the CV",
            "Interview preparation",
            "Job search and opportunities",
          ],
        },
      ],
    },
    discovery: {
      eyebrow: "GUIDANCE AND DISCOVERY",
      title: "Explore careers, then try them out",
      waysLabel: "TWO WAYS TO DISCOVER",
      ways: [
        {
          title: "Automatic suggestions",
          description: "Based on the user's profile",
          tone: "orange",
        },
        {
          title: "Free search",
          description: "To explore the careers they care about",
          tone: "blue",
        },
      ],
      profileCard: {
        title: "Each career profile covers",
        items: [
          "Description and main missions",
          "Required skills",
          "Possible studies and training",
          "Job outlook and career growth",
          "Options in Morocco and abroad",
        ],
      },
      activitiesCard: {
        title: "Activities to experiment",
        items: [
          "Small hands-on projects",
          "Videos and educational resources",
          "Career simulations",
          "Interactive exercises",
        ],
      },
      caption:
        "Simple explanations for young children, richer ones as they grow.",
    },
    howItWorks: {
      eyebrow: "HOW IT WORKS",
      title: "A loop that repeats and grows richer",
      steps: [
        "Account and parental consent",
        "Profile creation",
        "Collecting information",
        "Analyzing results",
        "Interests and skills",
        "Building the profile",
        "Careers and programs",
        "Discovery activities",
        "Goals and progress",
        "University and career support",
      ],
      caption:
        "These steps repeat and evolve throughout the user's journey.",
    },
    aiSection: {
      eyebrow: "ARTIFICIAL INTELLIGENCE",
      title: "The heart of the project",
      centerTitle: "Modular AI",
      centerSubtitle: "Several specialized modules working together",
      leftItems: [
        "Analyze school results",
        "Identify trends and progress",
        "Gradually understand interests",
        "Update the profile",
      ],
      rightItems: [
        "Suggest careers and programs",
        "Adapt explanations to age",
        "Suggest discovery activities",
        "Support decisions and the move into work",
      ],
      note: "The AI engine and technical architecture will be confirmed at step 9.",
    },
    tracking: {
      eyebrow: "TRACKING",
      title: "Dashboards and reports",
      childDashboard: {
        title: "Child dashboard",
        description:
          "Journey, results, goals, interests and recommendations.",
      },
      parentDashboard: {
        title: "Parent dashboard",
        description: "The information they are authorized to access.",
      },
      reports: {
        title: "Three types of reports",
        types: ["Monthly", "Semi-annual", "Annual"],
      },
      bottomCards: [
        "Event timeline and archived reports",
        "Goals set by the child, completed by the AI",
        "Notifications tailored to child and parent",
      ],
    },
    accessibility: {
      eyebrow: "ACCESSIBILITY",
      title: "For everyone, everywhere, their way",
      languagesTitle: "Languages",
      platformsTitle: "Platforms",
      platforms: ["Web", "Android", "iPhone"],
      modesTitle: "Interaction modes",
      modes: ["Written chat", "Voice interaction", "Interactive activities"],
      footerNote:
        "Users choose their own interface while content stays age-appropriate. Customizable colors.",
      accentLabel: "Preview theme accent:",
    },
    security: {
      eyebrow: "SECURITY",
      title: "Data protection comes first",
      items: [
        "Secure authentication and advanced protections",
        "Optional two-factor authentication",
        "Access limited to the child and the authorized parent",
        "No automatic transmission to third parties",
        "Sharing only with explicit authorization",
        "Automatic backups",
        "Manual data export",
        "Deletion and control rights based on age and rules",
      ],
      banner:
        "Using personal data to train a shared AI model requires separate, explicit consent.",
    },
    scope: {
      eyebrow: "SCOPE AND FUTURE",
      title: "From Morocco to the world",
      moroccoTitle: "Starting point: Morocco",
      moroccoItems: [
        "The Moroccan education system",
        "School subjects and levels",
        "Available tracks and programs",
        "Institutions and study options",
        "The Moroccan job market",
      ],
      moroccoFooter: "+ international career and program information",
      evolutionsTitle: "Possible evolutions",
      evolutionsItems: [
        "New school platforms",
        "New languages",
        "New education systems",
        "Improved AI modules",
        "New interactive activities",
        "Richer career information",
        "New countries and job markets",
      ],
    },
    conclusion: {
      eyebrow: "CONCLUSION",
      statement:
        "The project does not try to decide a child's career. It gives them the information, experiences and support to build their own choices.",
      highlight:
        "Discover your abilities today, explore your possibilities tomorrow, and freely build your future.",
      backToTop: "Back to top",
      exploreSpaces: "Explore Spaces",
      footerTagline: "WIJHA · AI Career Guide — Ton parcours, notre guide",
    },
  },
  fr: {
    dir: "ltr",
    nav: {
      brandSubtitle: "Ton parcours, notre guide",
      links: {
        mission: "Mission",
        spaces: "Espaces",
        features: "Fonctionnalités",
        journey: "Parcours",
        ai: "IA Modulaire",
        security: "Sécurité",
      },
      ctaPrimary: "Tableau de bord",
      ctaGetStarted: "Commencer",
      ctaSignIn: "Connexion",
      ctaSignUp: "Créer un compte",
    },
    hero: {
      eyebrow: "WIJHA",
      titleLine1: "Ton parcours,",
      titleHighlight: "notre guide",
      subtitle:
        "De l’école au premier emploi, WIJHA analyse tes notes et tes intérêts pour te proposer les filières et les métiers qui te correspondent.",
      pills: [
        "Dès l'âge de 6 ans",
        "Français · Arabe · Anglais",
        "Maroc d'abord",
        "Web · Android · iPhone",
      ],
      ctaExplore: "Voir le tableau de bord",
      ctaSpaces: "Explorer les carrières",
      ctaGetStarted: "Commencer",
      logoAlt: "WIJHA — Ton parcours, notre guide",
    },
    corePrinciple: {
      eyebrow: "PRINCIPE FONDAMENTAL",
      quote:
        "L'intelligence artificielle accompagne et conseille, mais ne décide jamais à la place de l'enfant.",
      cards: [
        {
          title: "Continu",
          description:
            "Un accompagnement dès l'âge de 6 ans jusqu'à l'entrée dans le monde du travail.",
        },
        {
          title: "Personnalisé",
          description:
            "Un profil qui grandit et évolue avec l'enfant, sans jamais l'enfermer dans une étiquette.",
        },
        {
          title: "Sous contrôle",
          description:
            "L'enfant et le parent restent maîtres des décisions et de leurs données.",
        },
      ],
    },
    problem: {
      eyebrow: "PROBLÉMATIQUE",
      title: "Pourquoi WIJHA ?",
      items: [
        "Les enfants ne connaissent pas suffisamment les métiers et les possibilités qui existent.",
        "Les intérêts et les capacités d'un enfant évoluent avec le temps.",
        "Les décisions d'orientation sont parfois prises sans connaissance suffisante du profil de l'élève.",
        "Les parents et les élèves manquent parfois d'informations adaptées pour préparer l'avenir.",
        "Les outils d'orientation traditionnels ne suivent pas toujours l'évolution de l'élève sur plusieurs années.",
      ],
    },
    objectives: {
      eyebrow: "OBJECTIFS",
      title: "Dix objectifs pour accompagner chaque parcours",
      items: [
        "Accompagner l'enfant dès l'âge de 6 ans",
        "Construire progressivement un profil scolaire, personnel et professionnel",
        "Analyser les résultats scolaires et leur évolution",
        "Identifier les intérêts, les talents et les compétences",
        "Faire découvrir différents domaines d'études et métiers",
        "Proposer des activités permettant d'explorer les métiers",
        "Accompagner les choix d'orientation scolaire et universitaire",
        "Préparer progressivement l'utilisateur à la vie professionnelle",
        "Aider les parents à comprendre et soutenir le parcours de leur enfant",
        "Conserver un historique de l'évolution tout en donnant le contrôle des données",
      ],
    },
    spaces: {
      eyebrow: "UTILISATEURS",
      title: "Deux espaces, un même parcours",
      child: {
        title: "Espace enfant / utilisateur",
        subtitle: "L'interface et les contenus sont adaptés à son âge",
        items: [
          "Consulter son profil",
          "Découvrir ses centres d'intérêt",
          "Suivre ses résultats scolaires",
          "Explorer des métiers",
          "Participer à des questionnaires et activités",
          "Discuter avec l'assistant IA",
          "Définir ses propres objectifs",
          "Consulter son évolution et ses rapports",
        ],
      },
      parent: {
        title: "Espace parent",
        subtitle:
          "Les droits d'accès évoluent selon l'âge de l'enfant et les règles applicables",
        items: [
          "Suivre l'évolution de son enfant",
          "Consulter les résultats et les rapports autorisés",
          "Comprendre les intérêts et les progrès de son enfant",
          "Recevoir des notifications adaptées",
          "Participer à l'accompagnement de son orientation",
          "Gérer les autorisations parentales et les paramètres",
        ],
      },
    },
    pillars: {
      eyebrow: "FONCTIONNALITÉS",
      title: "Les six piliers de l'application",
      items: [
        {
          title: "Comptes et profils",
          description:
            "Inscription par e-mail, authentification sécurisée et autorisation parentale obligatoire pour les mineurs.",
          tone: "lime",
        },
        {
          title: "Résultats scolaires",
          description:
            "Importation de bulletins (PDF/photo) ou connexion aux plateformes scolaires, analysés à chaque import.",
          tone: "orange",
        },
        {
          title: "Intérêts et personnalité",
          description:
            "Questionnaires, jeux et observations : un profil évolutif, jamais une étiquette définitive.",
          tone: "blue",
        },
        {
          title: "Métiers et orientation",
          description:
            "Suggestions automatiques ou recherche libre, avec des fiches métiers adaptées à l'âge.",
          tone: "orange",
        },
        {
          title: "Activités pratiques",
          description:
            "Petits projets pratiques, vidéos, simulations de métiers et exercices interactifs.",
          tone: "blue",
        },
        {
          title: "Accompagnement continu",
          description:
            "Un guidage qui évolue de l'enfance jusqu'à la recherche d'emploi.",
          tone: "lime",
        },
      ],
    },
    resultsAnalysis: {
      eyebrow: "ANALYSE DES RÉSULTATS",
      title: "Du bulletin scolaire aux recommandations, en toute transparence",
      sourcesLabel: "SOURCES",
      sources: [
        {
          title: "Bulletin PDF ou photo",
          subtitle: "Importé par l'utilisateur",
          tone: "orange",
        },
        {
          title: "Plateforme scolaire",
          subtitle: "Lorsqu'une intégration officielle existe",
          tone: "blue",
        },
      ],
      aiAnalysis: {
        title: "Analyse IA",
        items: [
          "Notes par matière",
          "Points forts et difficultés",
          "Progrès et changements",
          "Tendances dans le temps",
        ],
      },
      validation: {
        title: "Validation",
        description:
          "Les informations importées sont vérifiées et validées par l'enfant et le parent, selon leurs permissions.",
      },
      footerLeft: "Une nouvelle analyse à chaque importation",
      footerRight:
        "Premier système ciblé : le Maroc, avec extension internationale",
    },
    journey: {
      eyebrow: "LE PARCOURS",
      title: "Un compagnon à chaque étape de la vie",
      stages: [
        {
          title: "Enfance",
          tone: "orange",
          items: [
            "Découverte des intérêts",
            "Développement des compétences",
            "Découverte des métiers",
          ],
        },
        {
          title: "Études secondaires",
          tone: "blue",
          items: [
            "Exploration des filières",
            "Comparaison des parcours scolaires",
            "Préparation des choix d'orientation",
          ],
        },
        {
          title: "Études supérieures",
          tone: "slate",
          items: [
            "Orientation universitaire",
            "Découverte des formations",
            "Recherche de cours et de stages",
          ],
        },
        {
          title: "Vie professionnelle",
          tone: "orange",
          items: [
            "Création et amélioration du CV",
            "Préparation aux entretiens",
            "Recherche d'emploi et opportunités",
          ],
        },
      ],
    },
    discovery: {
      eyebrow: "ORIENTATION & DÉCOUVERTE",
      title: "Explorer les métiers, puis les expérimenter",
      waysLabel: "DEUX FAÇONS DE DÉCOUVRIR",
      ways: [
        {
          title: "Suggestions automatiques",
          description: "Basées sur le profil de l'utilisateur",
          tone: "orange",
        },
        {
          title: "Recherche libre",
          description: "Pour découvrir les métiers qui l'intéressent",
          tone: "blue",
        },
      ],
      profileCard: {
        title: "Chaque fiche métier couvre",
        items: [
          "Description et missions principales",
          "Compétences nécessaires",
          "Études et formations possibles",
          "Débouchés et perspectives d'évolution",
          "Possibilités au Maroc et à l'international",
        ],
      },
      activitiesCard: {
        title: "Activités pour expérimenter",
        items: [
          "Petits projets pratiques",
          "Vidéos et ressources éducatives",
          "Simulations de métiers",
          "Exercices interactifs",
        ],
      },
      caption:
        "Des explications simples pour les plus jeunes, plus complètes avec l'âge.",
    },
    howItWorks: {
      eyebrow: "FONCTIONNEMENT",
      title: "Une boucle qui se répète et s'enrichit",
      steps: [
        "Création du compte et autorisation parentale",
        "Création du profil personnel",
        "Collecte des informations",
        "Analyse des résultats",
        "Intérêts et compétences",
        "Construction du profil",
        "Métiers et formations",
        "Activités de découverte",
        "Objectifs et progrès",
        "Accompagnement universitaire et pro",
      ],
      caption:
        "Ces étapes se répètent et évoluent tout au long du parcours de l'utilisateur.",
    },
    aiSection: {
      eyebrow: "INTELLIGENCE ARTIFICIELLE",
      title: "Le cœur du projet",
      centerTitle: "IA Modulaire",
      centerSubtitle: "Plusieurs modules spécialisés qui travaillent ensemble",
      leftItems: [
        "Analyser les résultats scolaires",
        "Identifier les tendances et progrès",
        "Comprendre progressivement les intérêts",
        "Mettre à jour le profil",
      ],
      rightItems: [
        "Proposer des métiers et formations",
        "Adapter les explications à l'âge",
        "Suggérer des activités de découverte",
        "Accompagner les décisions et l'insertion pro",
      ],
      note: "Les choix définitifs concernant le moteur IA et l'architecture technique seront confirmés à l'étape 9.",
    },
    tracking: {
      eyebrow: "SUIVI & TABLEAUX DE BORD",
      title: "Tableaux de bord et rapports",
      childDashboard: {
        title: "Tableau de bord enfant",
        description:
          "Parcours, résultats, objectifs, centres d'intérêt et recommandations.",
      },
      parentDashboard: {
        title: "Tableau de bord parent",
        description:
          "Les informations auxquelles le parent est autorisé à accéder.",
      },
      reports: {
        title: "Trois types de rapports",
        types: ["Mensuels", "Semestriels", "Annuels"],
      },
      bottomCards: [
        "Chronologie des événements et rapports archivés",
        "Objectifs fixés par l'enfant, complétés par l'IA",
        "Notifications adaptées à l'enfant et au parent",
      ],
    },
    accessibility: {
      eyebrow: "ACCESSIBILITÉ & LANGUES",
      title: "Pour chacun, partout, à sa manière",
      languagesTitle: "Langues",
      platformsTitle: "Plateformes",
      platforms: ["Web", "Android", "iPhone"],
      modesTitle: "Modes d'interaction",
      modes: ["Chat écrit", "Interaction vocale", "Activités interactives"],
      footerNote:
        "L'utilisateur choisit son interface tout en gardant un contenu adapté à son âge. Couleurs personnalisables.",
      accentLabel: "Aperçu de couleur :",
    },
    security: {
      eyebrow: "SÉCURITÉ & DONNÉES",
      title: "La protection des données avant tout",
      items: [
        "Authentification sécurisée et protections avancées",
        "Authentification à deux facteurs facultative",
        "Accès réservé à l'enfant et au parent autorisé",
        "Aucune transmission automatique à des tiers",
        "Partage uniquement avec autorisation explicite",
        "Sauvegardes automatiques",
        "Possibilité d'exportation manuelle des données",
        "Droits de suppression et contrôle selon l'âge et les règles",
      ],
      banner:
        "L'utilisation des données personnelles pour entraîner un modèle IA partagé nécessite un consentement distinct et explicite.",
    },
    scope: {
      eyebrow: "PÉRIMÈTRE & ÉVOLUTION",
      title: "Du Maroc vers le monde",
      moroccoTitle: "Point de départ : Maroc",
      moroccoItems: [
        "Le système éducatif marocain",
        "Les matières et niveaux scolaires",
        "Les filières et formations disponibles",
        "Les établissements et possibilités d'études",
        "Le marché du travail marocain",
      ],
      moroccoFooter:
        "+ informations sur les métiers et formations à l'international",
      evolutionsTitle: "Évolutions possibles",
      evolutionsItems: [
        "Nouvelles plateformes scolaires",
        "Ajout de nouvelles langues",
        "Nouveaux systèmes éducatifs",
        "Amélioration des modules IA",
        "Nouvelles activités interactives",
        "Enrichissement des fiches métiers",
        "Nouveaux pays et marchés professionnels",
      ],
    },
    conclusion: {
      eyebrow: "CONCLUSION",
      statement:
        "Le projet ne cherche pas à déterminer définitivement le métier d'un enfant. Il lui donne les informations, les expériences et l'accompagnement nécessaires pour construire librement ses propres choix.",
      highlight:
        "Découvrir ses capacités aujourd'hui, explorer ses possibilités demain et construire librement son avenir.",
      backToTop: "Haut de page",
      exploreSpaces: "Voir les espaces",
      footerTagline: "WIJHA · AI Career Guide — Ton parcours, notre guide",
    },
  },
  ar: {
    dir: "rtl",
    nav: {
      brandSubtitle: "دليل التوجيه الذكي",
      links: {
        mission: "الرؤية",
        spaces: "الفضاءات",
        features: "المميزات",
        journey: "المسار",
        ai: "الذكاء الاصطناعي",
        security: "الأمان",
      },
      ctaPrimary: "لوحة التحكم",
      ctaGetStarted: "ابدأ الآن",
      ctaSignIn: "تسجيل الدخول",
      ctaSignUp: "إنشاء حساب",
    },
    hero: {
      eyebrow: "وجهة",
      titleLine1: "مسارك،",
      titleHighlight: "دليلنا",
      subtitle:
        "من المدرسة إلى أول وظيفة، تحلل WIJHA نتائجك واهتماماتك لتقترح عليك مسارات دراسية ومهنية تناسبك.",
      pills: [
        "ابتداءً من 6 سنوات",
        "الفرنسية · العربية · الإنجليزية",
        "المغرب أولاً",
        "الويب · أندرويد · آيفون",
      ],
      ctaExplore: "عرض لوحة التحكم",
      ctaSpaces: "استكشف المهن",
      ctaGetStarted: "ابدأ الآن",
      logoAlt: "وجهة — مسارك، دليلنا",
    },
    corePrinciple: {
      eyebrow: "المبدأ الأساسي",
      quote:
        "الذكاء الاصطناعي يرافق وينصح، لكنه لا يقرر أبداً مكان الطفل.",
      cards: [
        {
          title: "مرافقة مستمرة",
          description:
            "دعم متواصل من سن السادسة وحتى الولوج إلى عالم الشغل.",
        },
        {
          title: "تخصيص متجدد",
          description:
            "ملف ينمو ويتطور مع الطفل دون حصره في قالب ثابت.",
        },
        {
          title: "تحت السيطرة",
          description:
            "الطفل والوالدان يحتفظون بالقرار الكامل والتحكم في البيانات.",
        },
      ],
    },
    problem: {
      eyebrow: "الإشكالية",
      title: "لماذا وجهة؟",
      items: [
        "الأطفال لا يعرفون بما يكفي عن المهن والفرص المتاحة.",
        "اهتمامات وقدرات الطفل تتغير وتتطور مع مرور الوقت.",
        "قرارات التوجيه تُتخذ أحياناً دون معرفة كافية بملف التلميذ.",
        "يفتقر الآباء والتلاميذ أحياناً إلى معلومات مناسبة للاستعداد للمستقبل.",
        "الأدوات التقليدية لا تتابع تطور التلميذ عبر عدة سنوات.",
      ],
    },
    objectives: {
      eyebrow: "الأهداف",
      title: "عشرة أهداف لمرافقة كل مسار",
      items: [
        "مرافقة الطفل ابتداءً من سن السادسة",
        "بناء ملف دراسي وشخصي ومهني متكامل",
        "تحليل النتائج الدراسية وتتبع تطورها",
        "اكتشاف الاهتمامات والمواهب والمهارات",
        "التعريف بمختلف المجالات الدراسية والمهن",
        "اقتراح أنشطة عملية لاستكشاف المهن",
        "مواكبة اختيارات التوجيه المدرسي والجامعي",
        "التحضير التدريجي للحياة المهنية",
        "مساعدة الآباء على فهم ودعم مسار أبنائهم",
        "حفظ السجل التاريخي مع ضمان التحكم الكامل في البيانات",
      ],
    },
    spaces: {
      eyebrow: "المستخدمون",
      title: "فضاءان، ومسار واحد",
      child: {
        title: "فضاء الطفل / المستفيد",
        subtitle: "واجهة ومحتوى متكيفان مع الفئة العمرية",
        items: [
          "الاطلاع على الملف الشخصي",
          "اكتشاف الاهتمامات والميول",
          "تتبع النتائج الدراسية",
          "استكشاف المهن المختلفة",
          "المشاركة في الاستبيانات والأنشطة",
          "التحدث مع المساعد الذكي",
          "تحديد الأهداف الشخصية",
          "مراجعة التطور والتقارير الدورية",
        ],
      },
      parent: {
        title: "فضاء الوالدين",
        subtitle: "تتطور صلاحيات الوصول وفق سن الطفل والقواعد المعمول بها",
        items: [
          "متابعة تطور الطفل الدراسي والشخصي",
          "الاطلاع على النتائج والتقارير المصرح بها",
          "فهم اهتمامات الطفل ومجالات تقدمه",
          "تلقي إشعارات وتنبيهات مخصصة",
          "المشاركة في مواكبة التوجيه",
          "إدارة الأذونات والإعدادات الأبوية",
        ],
      },
    },
    pillars: {
      eyebrow: "المميزات",
      title: "الركائز الست للتطبيق",
      items: [
        {
          title: "الحسابات والملفات",
          description:
            "تسجيل بالبريد الإلكتروني، مصادقة آمنة، وموافقة أبوية إلزامية للقاصرين.",
          tone: "lime",
        },
        {
          title: "النتائج الدراسية",
          description:
            "استيراد بيانات النقط أو الربط مع المنصات المدرسية مع تحليل فوري عند كل تحديث.",
          tone: "orange",
        },
        {
          title: "الاهتمامات والشخصية",
          description:
            "استبيانات وألعاب وملاحظات لبناء ملف متطور لا يضع قيوداً نهائية.",
          tone: "blue",
        },
        {
          title: "المهن والتوجيه",
          description:
            "اقتراحات ذكية تلقائية أو بحث حر مع بطاقات مهن مبسطة حسب العمر.",
          tone: "orange",
        },
        {
          title: "أنشطة تطبيقية",
          description:
            "مشاريع صغيرة، فيديوهات تعليمية، محاكاة للمهن وتمارين تفاعلية.",
          tone: "blue",
        },
        {
          title: "مواكبة مستمرة",
          description:
            "توجيه يتطور مع المستخدم من الطفولة إلى مرحلة البحث عن عمل.",
          tone: "lime",
        },
      ],
    },
    resultsAnalysis: {
      eyebrow: "تحليل النتائج",
      title: "من كشف النقط إلى الرؤية الواضحة بكل شفافية",
      sourcesLabel: "المصادر",
      sources: [
        {
          title: "كشف نقط PDF أو صورة",
          subtitle: "يرفعها المستخدم",
          tone: "orange",
        },
        {
          title: "منصة مدرسية",
          subtitle: "عند توفر ربط رسمي",
          tone: "blue",
        },
      ],
      aiAnalysis: {
        title: "تحليل الذكاء الاصطناعي",
        items: [
          "النقط حسب كل مادة",
          "نقاط القوة والصعوبات",
          "التقدم والتغيرات",
          "الاتجاهات عبر الزمن",
        ],
      },
      validation: {
        title: "التحقق والاعتماد",
        description:
          "تُراجع المعلومات المستوردة ويتم التحقق منها من طرف الطفل والوالد حسب الصلاحيات.",
      },
      footerLeft: "تحليل جديد عند كل استيراد",
      footerRight: "النظام المستهدف أولاً: المغرب، مع قابلية التوسع الدولي",
    },
    journey: {
      eyebrow: "رحلة العمر",
      title: "رفيق في كل مرحلة من مراحل الحياة",
      stages: [
        {
          title: "الطفولة",
          tone: "orange",
          items: [
            "اكتشاف الاهتمامات",
            "تطوير المهارات",
            "التعرف على المهن",
          ],
        },
        {
          title: "التعليم الثانوي",
          tone: "blue",
          items: [
            "استكشاف الشعب والمسالك",
            "مقارنة المسارات الدراسية",
            "الاستعداد لقرارات التوجيه",
          ],
        },
        {
          title: "التعليم العالي",
          tone: "slate",
          items: [
            "التوجيه الجامعي",
            "اكتشاف التكوينات",
            "البحث عن الدورات والتداريب",
          ],
        },
        {
          title: "الحياة المهنية",
          tone: "orange",
          items: [
            "إنشاء وتحسين السيرة الذاتية",
            "الاستعداد لمقابلات العمل",
            "البحث عن الوظائف والفرص",
          ],
        },
      ],
    },
    discovery: {
      eyebrow: "التوجيه والاستكشاف",
      title: "استكشف المهن، ثم جربها عملياً",
      waysLabel: "طريقتان للاكتشاف",
      ways: [
        {
          title: "اقتراحات تلقائية",
          description: "بناءً على ملف المستخدم وتطوره",
          tone: "orange",
        },
        {
          title: "بحث حر",
          description: "لاستكشاف المهن التي تهمه بحرية",
          tone: "blue",
        },
      ],
      profileCard: {
        title: "تشمل كل بطاقة مهنة",
        items: [
          "وصف المهنة والمهام الرئيسية",
          "المهارات المطلوبة",
          "الدراسات والتكوينات الممكنة",
          "الآفاق المهنية وفرص التطور",
          "الفرص في المغرب وعلى المستوى الدولي",
        ],
      },
      activitiesCard: {
        title: "أنشطة للتجربة",
        items: [
          "مشاريع تطبيقية صغيرة",
          "فيديوهات وموارد تعليمية",
          "محاكاة للمهن",
          "تمارين تفاعلية",
        ],
      },
      caption: "شروحات مبسطة للصغار، وأكثر عمقاً وتفصيلاً مع التقدم في العمر.",
    },
    howItWorks: {
      eyebrow: "آلية العمل",
      title: "حلقة تتكرر وتزداد ثراءً",
      steps: [
        "إنشاء الحساب والموافقة الأبوية",
        "إعداد الملف الشخصي",
        "جمع المعلومات الدراسية",
        "تحليل النتائج",
        "الاهتمامات والمهارات",
        "بناء الملف وتحديثه",
        "اقتراح المهن والتكوينات",
        "أنشطة الاستكشاف",
        "متابعة الأهداف والتقدم",
        "المواكبة الجامعية والمهنية",
      ],
      caption: "تتكرر هذه الخطوات وتتطور طوال المسار التعليمي والمهني.",
    },
    aiSection: {
      eyebrow: "الذكاء الاصطناعي",
      title: "قلب المشروع النابض",
      centerTitle: "ذكاء اصطناعي معياري",
      centerSubtitle: "عدة وحدات متخصصة تعمل بتكامل",
      leftItems: [
        "تحليل النتائج الدراسية",
        "رصد الاتجاهات والتقدم",
        "الفهم التدريجي للاهتمامات",
        "تحديث الملف الشخصي باستمرار",
      ],
      rightItems: [
        "اقتراح المهن والتكوينات",
        "تكييف الشروحات مع العمر",
        "اقتراح أنشطة استكشافية",
        "دعم القرارات والانتقال للعمل",
      ],
      note: "سيتم حسم الخيارات النهائية لمحرك الذكاء الاصطناعي والبنية التقنية في المرحلة التاسعة.",
    },
    tracking: {
      eyebrow: "المتابعة والتقارير",
      title: "لوحات القيادة والتقارير",
      childDashboard: {
        title: "لوحة تحكم الطفل",
        description: "المسار، النتائج، الأهداف، الاهتمامات والتوصيات.",
      },
      parentDashboard: {
        title: "لوحة تحكم الوالدين",
        description: "المعلومات والتقارير المصرح بالاطلاع عليها فقط.",
      },
      reports: {
        title: "ثلاثة أنواع من التقارير",
        types: ["شهرية", "نصف سنوية", "سنوية"],
      },
      bottomCards: [
        "سجل زمني للأحداث وأرشيف التقارير",
        "أهداف يحددها الطفل ويستكملها الذكاء الاصطناعي",
        "إشعارات مخصصة للطفل والوالدين",
      ],
    },
    accessibility: {
      eyebrow: "إمكانية الوصول",
      title: "للجميع، في كل مكان، بطريقتهم الخاصة",
      languagesTitle: "اللغات",
      platformsTitle: "المنصات",
      platforms: ["الويب", "أندرويد", "آيفون"],
      modesTitle: "أنماط التفاعل",
      modes: ["دردشة مكتوبة", "تفاعل صوتي", "أنشطة تفاعلية"],
      footerNote:
        "يختار المستخدم واجهته بحرية مع بقاء المحتوى مناسباً لعمره. ألوان قابلة للتخصيص.",
      accentLabel: "معاينة ألوان الواجهة :",
    },
    security: {
      eyebrow: "الأمان وحماية البيانات",
      title: "حماية البيانات تأتي أولاً",
      items: [
        "مصادقة آمنة وحمايات متقدمة",
        "مصادقة ثنائية اختيارية",
        "وصول مقصور على الطفل والوالد المصرح له",
        "عدم نقل البيانات تلقائياً لأي طرف ثالث",
        "المشاركة فقط بموافقة صريحة",
        "نسخ احتياطي تلقائي",
        "إمكانية التصدير اليدوي للبيانات",
        "حقوق الحذف والتحكم وفق العمر والقوانين",
      ],
      banner:
        "استخدام البيانات الشخصية لتدريب نموذج ذكاء اصطناعي مشترك يتطلب موافقة منفصلة وصريحة.",
    },
    scope: {
      eyebrow: "النطاق والمستقبل",
      title: "من المغرب نحو العالم",
      moroccoTitle: "نقطة البداية: المغرب",
      moroccoItems: [
        "المنظومة التعليمية المغربية",
        "المواد والمستويات الدراسية",
        "الشعب والتكوينات المتاحة",
        "المؤسسات وخيارات الدراسة",
        "سوق الشغل المغربي",
      ],
      moroccoFooter: "+ معلومات حول المهن والتكوينات على المستوى الدولي",
      evolutionsTitle: "تطورات مستقبلية ممكنة",
      evolutionsItems: [
        "دمج منصات مدرسية جديدة",
        "إضافة لغات جديدة",
        "دعم أنظمة تعليمية إضافية",
        "تطوير وحدات الذكاء الاصطناعي",
        "إضافة أنشطة تفاعلية جديدة",
        "إثراء قاعدة بيانات المهن",
        "التوسع نحو بلدان وأسواق عمل جديدة",
      ],
    },
    conclusion: {
      eyebrow: "الخلاصة",
      statement:
        "لا يسعى المشروع إلى تحديد مهنة الطفل بشكل نهائي، بل يمنحه المعلومات والتجارب والمواكبة اللازمة لبناء اختياراته بحرية.",
      highlight:
        "اكتشف قدراتك اليوم، استكشف إمكانياتك غداً، وابنِ مستقبلك بكل حرية.",
      backToTop: "العودة للأعلى",
      exploreSpaces: "استكشاف الفضاءات",
      footerTagline: "وجهة · دليل التوجيه الذكي — مسارك، دليلنا",
    },
  },
};
