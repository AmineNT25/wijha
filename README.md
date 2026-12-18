# 🌱 WIJHA — AI Career Guide

\<p align="center">
&#x20; \<img src="web/public/wijha-logo.jpg" alt="WIJHA Logo" width="180" />
\</p>

\<h3 align="center">Discover Your Potential. Shape Your Future.\</h3>

\<p align="center">
&#x20; An AI-powered educational and career guidance platform designed to help children and young people discover their interests, develop their skills, and make informed decisions about their future.
\</p>

\<p align="center">
&#x20; \<img src="[https://img.shields.io/badge/Status-In%20Development-C8E028?style=for-the-badge](https://img.shields.io/badge/Status-In%20Development-C8E028?style=for-the-badge)" />
&#x20; \<img src="[https://img.shields.io/badge/AI-Qwen-6366F1?style=for-the-badge](https://img.shields.io/badge/AI-Qwen-6366F1?style=for-the-badge)" />
&#x20; \<img src="[https://img.shields.io/badge/Platform-Web%20%26%20Mobile-0E1E4A?style=for-the-badge](https://img.shields.io/badge/Platform-Web%20%26%20Mobile-0E1E4A?style=for-the-badge)" />
\</p>

---

## ✨ About WIJHA

**WIJHA** is an intelligent career and educational guidance platform that accompanies young people throughout their academic journey, from discovering their interests to preparing for professional life.

The platform combines artificial intelligence, personalized assessments, educational resources, and career exploration to provide meaningful recommendations.

Its philosophy is simple:

> AI guides, supports, and inspires — but never decides for the child.

### 🎯 Our objectives

- 🧭 Help children discover their interests and potential.
- 🧠 Identify strengths, skills, and areas for improvement.
- 🎓 Explore educational paths and career opportunities.
- 🤖 Provide personalized AI-powered guidance.
- 📊 Track academic progress and personal development.
- 👨‍👩‍👧 Encourage responsible parental involvement.

---

## 🖥️📱 Platform Architecture

WIJHA consists of two client applications connected to one shared backend.

```mermaid
flowchart TB
    subgraph Clients["🌐 Client Applications"]
        WEB["🖥️ Web Application<br/>Next.js + React"]
        MOBILE["📱 Mobile Application<br/>React Native + Expo"]
    end

    subgraph Backend["⚙️ Shared Backend"]
        API["Python Backend<br/>REST API"]
        AI["🤖 Qwen LLM<br/>AI Guidance"]
        DATA["Data & Business Logic"]
    end

    WEB --> API
    MOBILE --> API
    API --> AI
    API --> DATA
```

**Architecture principles:**

- One shared backend for both applications.
- Centralized business logic and authorization.
- Shared AI integration.
- No independent database or AI service owned by either client.
- Backend-controlled authentication, permissions, and parental consent.

---

## 🛠️ Technology Stack

### 🌐 Web Application

\<p>
&#x20; \<img src="[https://skillicons.dev/icons?i=nextjs,react,ts,tailwind,vercel](https://skillicons.dev/icons?i=nextjs,react,ts,tailwind,vercel)" />
\</p>

| Technology     | Purpose                   |
| -------------- | ------------------------- |
| Next.js        | Web application framework |
| React          | User interface            |
| TypeScript     | Type safety               |
| Tailwind CSS 4 | Styling                   |
| Vercel         | Web deployment            |

**Deployment:** [WIJHA Web Application](https://www.nammat.dev)

### 📱 Mobile Application

\<p>
&#x20; \<img src="[https://skillicons.dev/icons?i=react,ts](https://skillicons.dev/icons?i=react,ts)" />
\</p>

\<p>
&#x20; \<img src="[https://img.shields.io/badge/React%20Native-Mobile%20Framework-61DAFB?style=flat-square&logo=react&logoColor=black](https://img.shields.io/badge/React%20Native-Mobile%20Framework-61DAFB?style=flat-square\&logo=react\&logoColor=black)" />
&#x20; \<img src="[https://img.shields.io/badge/Expo-Development%20%26%20Build-000020?style=flat-square&logo=expo](https://img.shields.io/badge/Expo-Development%20%26%20Build-000020?style=flat-square\&logo=expo)" />
\</p>

| Technology   | Purpose                        |
| ------------ | ------------------------------ |
| React Native | Native mobile application      |
| Expo         | Mobile development environment |
| Expo Router  | Application navigation         |
| TypeScript   | Type safety                    |
| EAS Build    | Android/iOS application builds |
| Expo Updates | Over-the-air updates           |

**Deployment:** Expo EAS for native mobile builds and Vercel for the mobile web export.

### ⚙️ Backend & Artificial Intelligence

\<p>
&#x20; \<img src="[https://skillicons.dev/icons?i=python](https://skillicons.dev/icons?i=python)" />
&#x20; \<img src="[https://img.shields.io/badge/Qwen-LLM-6C5CE7?style=flat-square](https://img.shields.io/badge/Qwen-LLM-6C5CE7?style=flat-square)" />
\</p>

| Technology | Purpose                                      |
| ---------- | -------------------------------------------- |
| Python     | Backend development                          |
| REST API   | Communication between clients and backend    |
| Qwen       | Large Language Model for AI-powered guidance |

The backend is responsible for centralized data processing, AI requests, authentication, authorization, and application business logic.

### 🎨 Design & Development Tools

\<p>
&#x20; \<img src="[https://skillicons.dev/icons?i=figma,github,vscode](https://skillicons.dev/icons?i=figma,github,vscode)" />
\</p>

| Tool               | Purpose                             |
| ------------------ | ----------------------------------- |
| Claude Design      | UI/UX design and visual exploration |
| Figma              | Design workflows                    |
| GitHub             | Source code management              |
| Visual Studio Code | Development environment             |

---

## 📂 Repository Structure

```text
WIJHA/
│
├── web/                         # Next.js web application
│   ├── app/                     # Next.js App Router
│   ├── public/                  # Static assets and images
│   ├── services/                # API integration
│   ├── types/                   # TypeScript definitions
│   ├── data/                    # Demo data
│   └── package.json
│
├── mobile/                      # React Native / Expo application
│   ├── app/                     # Expo Router screens
│   ├── assets/                  # Images, fonts and icons
│   ├── components/              # Reusable components
│   ├── services/                # Shared backend API client
│   ├── hooks/                   # Custom hooks
│   ├── app.json
│   ├── eas.json
│   └── package.json
│
└── README.md
```

*Note: The Python backend is maintained separately from this frontend repository.*

---

## 🚀 Deployment

WIJHA uses separate deployment workflows for its web and mobile applications.

| Component               | Deployment platform         |
| ----------------------- | --------------------------- |
| Next.js Web Application | Vercel                      |
| Mobile Web Export       | Vercel                      |
| Android APK / AAB       | Expo EAS Build              |
| iOS Application         | Expo EAS Build              |
| Python Backend          | Backend hosting environment |

### 🌐 Web deployment

The existing Next.js application is deployed through Vercel.

- Project root: `web/`
- Framework: Next.js
- Build command: `npm run build`

### 📱 Mobile deployment

The React Native application uses Expo and EAS.

From the `mobile/` directory:

```bash
npm ci
npx eas-cli login
npx eas-cli build --profile preview --platform android
```

For production Android builds:

```bash
npx eas-cli build --profile production --platform android
```

For iOS builds:

```bash
npx eas-cli build --profile production --platform ios
```

### 🔗 Mobile Web Export

The Expo application can also be exported for web deployment:

```bash
npx expo export --platform web
```

The generated `dist/` directory can be deployed through Vercel.

---

## ⚙️ Local Development

### Prerequisites

- Node.js 24
- npm
- Python (for backend development)
- Expo CLI / EAS CLI
- Git

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd WIJHA
```

### 2. Start the web application

```bash
cd web
npm ci
npm run dev
```

### 3. Start the mobile application

Open another terminal:

```bash
cd mobile
npm ci
```

Create your local environment file:

```powershell
Copy-Item .env.example .env
```

Start Expo:

```bash
npm start
```

### 4. Configure the API connection

The mobile and web applications must communicate with the same backend.

Web environment variable:

```env
NEXT_PUBLIC_API_BASE_URL=https://your-backend-domain.com
```

Mobile environment variable:

```env
EXPO_PUBLIC_API_BASE_URL=https://your-backend-domain.com
```

**Security:** Never expose API keys, passwords, private tokens, or backend credentials through public frontend environment variables.

---

## 🤖 AI-Powered Guidance

WIJHA integrates Qwen as its Large Language Model to support personalized educational and career guidance.

Potential AI capabilities include:

- Personalized career recommendations.
- Educational path exploration.
- Interest and skills analysis.
- Interactive AI career assistant.
- Guidance based on academic progress.

AI recommendations are intended to support decision-making, not replace human judgment.

---

## 🔐 Privacy & Child Protection

Because WIJHA is designed to support children and young people, privacy and responsible AI are fundamental design principles.

The production backend must enforce:

- Secure authentication and authorization.
- Age-appropriate consent management.
- Parent-child account relationships.
- Permission-based access to children's information.
- Secure handling of academic reports.
- Data export and account deletion.
- Appropriate protection of personal information.

**Important:** Frontend role selection alone must never grant parental access. All permissions and consent checks must be validated by the backend.

---

## 📋 Development Roadmap

- [x] WIJHA project concept and identity.
- [x] Web application development.
- [x] Next.js deployment on Vercel.
- [x] Mobile application architecture.
- [x] Expo mobile development setup.
- [x] Mobile web export deployment.
- [x] AI technology selection.
- [ ] Complete shared Python backend integration.
- [ ] Production authentication and authorization.
- [ ] Parent-child linking and consent management.
- [ ] Complete AI-powered guidance integration.
- [ ] Academic report processing and validation.
- [ ] Push notification integration.
- [ ] Android and iOS production releases.

*Roadmap items reflect project milestones, not necessarily completed production capabilities.*

---

## 🌱 Our Vision

We believe every child has unique potential.

WIJHA aims to make educational and career guidance more accessible, personalized, and understandable by combining technology with responsible human-centered AI.

**WIJHA — Your Potential. Your Path. Your Future.**

---

\<p align="center">   Made with 💚 for the next generation. \</p>

\<p align="center">   \<b>WIJHA © 2026\</b> \</p>
