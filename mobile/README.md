# WIJHA Mobile

React Native + Expo Router application for iOS and Android. It connects to the
shared FastAPI backend and supports French, English, Arabic RTL, and light/dark
themes.

## Requirements

- Node.js 24+
- npm
- Expo Go for a quick preview, or Android Studio / Xcode for native development
- An HTTPS backend origin for deployed builds; see the root
  [README](../README.md#local-development)

## Install and run

```powershell
npm ci
Copy-Item .env.example .env
npm start
```

Use `a` from the Expo terminal for Android or `i` for the iOS simulator (iOS
simulator builds require macOS). `npm run web` starts Expo's web preview.

The app must clearly identify demo content when no API origin is configured.
With a configured origin, it calls only documented endpoints and surfaces
backend errors instead of substituting successful-looking responses.

## Type-check and builds

```powershell
npm run typecheck
npx expo-doctor
```

After an Expo account/project is configured and `eas init` has added its
project ID:

```powershell
npx eas-cli build --profile preview --platform android
npx eas-cli build --profile production --platform android
npx eas-cli build --profile production --platform ios
```

An iOS App Store build can be created from Windows by EAS, but simulator
testing and some credential workflows require macOS. EAS builds are not store
submissions; configure app-store accounts and review before submitting.

## Current integration boundary

The repository includes an authenticated backend and a separate Ollama-based
AI service. Configure `EXPO_PUBLIC_API_BASE_URL` with the backend origin and
configure the backend's private `LLM_API_BASE_URL` with the LLM service URL.
Supabase sign-in/sign-up, password recovery, and sign-out are implemented.
Configure both public Supabase variables above. Report review/confirmation,
server-backed goals, and remote push notification delivery remain separate
features. Parent/child
authorization must remain enforced by the backend, not inferred from a local
role choice. See the root README and `backend/README.md`.
