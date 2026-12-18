# 🌱 WIJHA — AI Career Guide

<p align="center">
  <img src="web/public/wijha-logo.jpg" alt="WIJHA Logo" width="170" />
</p>

<h3 align="center">Discover Your Potential. Shape Your Future.</h3>

<p align="center">
  An AI-powered educational and career guidance platform helping young people discover their interests, develop their skills, and shape their future.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-In%20Development-C8E028?style=for-the-badge" />
  <img src="https://img.shields.io/badge/AI-Qwen-6366F1?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Platforms-Web%20%26%20Mobile-0E1E4A?style=for-the-badge" />
</p>

---

## ✨ About WIJHA

**WIJHA** is an intelligent career and educational guidance platform that accompanies young people throughout their academic journey, from discovering their interests to preparing for professional life.

By combining artificial intelligence, personalized assessments, educational resources, and career exploration, WIJHA aims to make guidance more accessible and personalized.

> AI guides, supports, and inspires — but never decides for the child.

### 🎯 Our objectives

- 🧭 Discover individual interests and potential.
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
    subgraph CLIENTS["CLIENT APPLICATIONS"]
        WEB["🌐 WEB APPLICATION<br/>Next.js · React · TypeScript"]
        MOBILE["📱 MOBILE APPLICATION<br/>React Native · Expo"]
    end

    subgraph SERVER["SHARED BACKEND"]
        API["⚙️ Python Backend<br/>REST API"]
        AI["🤖 Qwen LLM<br/>AI Guidance"]
        LOGIC["Business Logic<br/>Data Processing"]
    end

    WEB --> API
    MOBILE --> API
    API --> AI
    API --> LOGIC
```

**Architecture principles**

- One shared backend for both applications.
- Centralized business logic and authorization.
- Shared AI integration.
- No separate backend or AI service owned by either client.
- Backend-controlled authentication, permissions, and parental consent.

---

## 🛠️ Technology Stack

### 🌐 Web Application

<p align="center">
  <img src="https://skillicons.dev/icons?i=nextjs,react,ts,tailwind,vercel" alt="Next.js, React, TypeScript, Tailwind CSS and Vercel" />
</p>

| Technology | Purpose |
|---|---|
| Next.js 16 | Web application framework |
| React 19 | User interface |
| TypeScript | Type safety |
| Tailwind CSS 4 | Styling |
| Vercel | Deployment and hosting |

### 📱 Mobile Application

<p align="center">
  <img src="https://skillicons.dev/icons?i=react,ts" alt="React and TypeScript" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React%20Native-Mobile%20Framework-61DAFB?style=flat-square&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Expo-Development%20%26%20Build-000020?style=flat-square&logo=expo" />
  <img src="https://img.shields.io/badge/EAS-Build-000020?style=flat-square&logo=expo" />
</p>

| Technology | Purpose |
|---|---|
| React Native | Native mobile application |
| Expo | Mobile development environment |
| Expo Router | Application navigation |
| TypeScript | Type safety |
| EAS Build | Android and iOS builds |
| Expo Updates | Over-the-air updates |

### ⚙️ Backend & Artificial Intelligence

<p align="center">
  <img src="https://skillicons.dev/icons?i=python" alt="Python" />
  <img src="https://img.shields.io/badge/Qwen-Large%20Language%20Model-6C5CE7?style=flat-square" />
</p>

| Technology | Purpose |
|---|---|
| Python | Backend development |
| REST API | Client-server communication |
| Qwen | Large Language Model for AI guidance |

The backend handles centralized data processing, AI requests, authentication, authorization, and application business logic.

### 🎨 Design & Development Tools

<p align="center">
  <img src="https://skillicons.dev/icons?i=figma,github,vscode" alt="Figma, GitHub and VS Code" />
</p>

| Tool | Purpose |
|---|---|
| Claude Design | UI/UX design and visual exploration |
| Figma | Design workflows |
| GitHub | Version control and collaboration |
| Visual Studio Code | Development environment |

---

## 📂 Repository Structure

```text
WIJHA/
│
├── web/                         # Next.js application
│   ├── app/                     # App Router
│   ├── public/                  # Static assets
│   ├── services/                # API integration
│   ├── types/                   # TypeScript definitions
│   ├── data/                    # Demo data
│   └── package.json
│
├── mobile/                      # React Native / Expo
│   ├── app/                     # Expo Router screens
│   ├── assets/                  # Images and fonts
│   ├── components/              # Reusable components
│   ├── services/                # Backend API client
│   ├── hooks/                   # Custom hooks
│   ├── app.json
│   ├── eas.json
│   └── package.json
│
└── README.md
```

*The Python backend is maintained separately from this frontend repository.*

---

## 🚀 Deployment

WIJHA uses different deployment workflows for its web and mobile applications.

<p align="center">
  <img src="https://skillicons.dev/icons?i=vercel" alt="Vercel" width="55" />
  &nbsp;&nbsp;&nbsp;
  <img src="https://img.shields.io/badge/Expo-EAS%20Build-000020?style=for-the-badge&logo=expo" />
</p>

| Component | Platform |
|---|---|
| Next.js Web Application | Vercel |
| Mobile Web Export | Vercel |
| Android APK / AAB | Expo EAS |
| iOS Application | Expo EAS |
| Python Backend | Backend hosting environment |

### 🌐 Web deployment

- Hosting: Vercel
- Project root: `web/`
- Framework: Next.js
- Build command: `npm run build`

### 📱 Mobile deployment

From the `mobile/` directory:

```bash
npm ci
npx eas-cli login
npx eas-cli build --profile preview --platform android
```

Production Android build:

```bash
npx eas-cli build --profile production --platform android
```

iOS build:

```bash
npx eas-cli build --profile production --platform ios
```

### 🔗 Mobile Web Deployment

The Expo application can also be exported for web:

```bash
npx expo export --platform web
```

The generated `dist/` directory is deployed separately through Vercel.

**Mobile Web Deployment:** [Open WIJHA Mobile](https://wijha-mobile-frontend-ahmed-amine-nammats-projects.vercel.app)

---

## ⚙️ Local Development

### Prerequisites

- Node.js 24
- npm
- Python (backend development)
- Expo EAS CLI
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

Configure environment variables:

```powershell
Copy-Item .env.example .env
```

Start Expo:

```bash
npm start
```

### 4. Configure the API connection

Both applications must communicate with the same backend.

**Web — `.env.local`**

```env
NEXT_PUBLIC_API_BASE_URL=https://your-backend-domain.com
```

**Mobile — `.env`**

```env
EXPO_PUBLIC_API_BASE_URL=https://your-backend-domain.com
```

> 🔒 Never expose API keys, passwords, private tokens, or backend credentials through public frontend environment variables.

---

## 🤖 AI-Powered Guidance

WIJHA integrates **Qwen** as its Large Language Model to support personalized educational and career guidance.

Potential AI capabilities include:

- 🎯 Personalized career recommendations.
- 🎓 Educational path exploration.
- 🧠 Interest and skills analysis.
- 💬 Interactive AI career assistant.
- 📈 Guidance based on academic progress.

AI recommendations are designed to support decision-making, not replace human judgment.

---

## 🔐 Privacy & Child Protection

Because WIJHA is designed for children and young people, privacy and responsible AI are fundamental principles.

The production backend must enforce:

- Secure authentication and authorization.
- Age-appropriate consent management.
- Parent-child account relationships.
- Permission-based access to children's information.
- Secure academic report handling.
- Data export and account deletion.
- Protection of personal information.

**Important:** Frontend role selection alone must never grant parental access. All permissions and consent checks must be validated by the backend.

---

## 📋 Development Roadmap

- [x] Project concept and identity.
- [x] Web application development.
- [x] Next.js deployment on Vercel.
- [x] Mobile application architecture.
- [x] Expo mobile development setup.
- [x] Mobile web export deployment.
- [x] AI technology selection.
- [ ] Complete shared Python backend integration.
- [ ] Production authentication and authorization.
- [ ] Parent-child linking and consent management.
- [ ] Complete AI guidance integration.
- [ ] Academic report processing and validation.
- [ ] Push notification integration.
- [ ] Android and iOS production releases.

*Roadmap items represent project milestones, not necessarily completed production capabilities.*

---

## 🌱 Our Vision

We believe every child has unique potential.

WIJHA aims to make educational and career guidance more accessible, personalized, and understandable by combining technology with responsible, human-centered AI.

<h3 align="center">WIJHA — Your Potential. Your Path. Your Future.</h3>

<p align="center">
  Made with 💚 for the next generation.
</p>

<p align="center">
  <b>WIJHA © 2026</b>
</p>
