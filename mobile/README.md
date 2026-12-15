# WIJHA Mobile

React Native + Expo Router application for iOS and Android. The project reuses
the WIJHA brand and the web client's currently documented API paths; it does not
create a separate backend, database, authentication service, or AI provider.

## Requirements

- Node.js 24+
- npm
- Expo Go for a quick preview, or Android Studio / Xcode for native development
- An HTTPS backend origin for live data; see the API limitations in the root
  [README](../README.md#backend-contract-needed-for-production)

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

The repository currently has no backend source or documented authentication
contract. The app can consume the web client's dashboard, school-report upload,
and assistant routes when configured. Login/registration, parent-child
permissions, validated report results, server-backed careers/goals/reports, and
remote push notification delivery remain blocked on shared backend endpoints.
See the root README for the endpoint checklist.
