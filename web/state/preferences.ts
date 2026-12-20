"use client";

import { useSyncExternalStore } from "react";
import type { Language } from "@/types/career";

export type ThemeMode = "light" | "dark";

interface Preferences {
  language: Language;
  theme: ThemeMode;
}

const LANGUAGE_KEY = "wijha-language";
const THEME_KEY = "wijha-theme";
const CHANGE_EVENT = "wijha-preferences-change";
const DEFAULT_SNAPSHOT: Preferences = { language: "fr", theme: "light" };

function getSnapshot(): string {
  try {
    const language = window.localStorage.getItem(LANGUAGE_KEY);
    const theme = window.localStorage.getItem(THEME_KEY);
    return JSON.stringify({
      language:
        language === "en" || language === "fr" || language === "ar"
          ? language
          : DEFAULT_SNAPSHOT.language,
      theme: theme === "light" || theme === "dark" ? theme : DEFAULT_SNAPSHOT.theme,
    } satisfies Preferences);
  } catch (error) {
    console.error("Could not read WIJHA preferences.", error);
    return JSON.stringify(DEFAULT_SNAPSHOT);
  }
}

function getServerSnapshot(): string {
  return JSON.stringify(DEFAULT_SNAPSHOT);
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function updatePreference(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch (error) {
    console.error("Could not save WIJHA preferences.", error);
  }
}

export function useWijhaPreferences() {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const preferences = JSON.parse(snapshot) as Preferences;

  return {
    ...preferences,
    setLanguage: (language: Language) =>
      updatePreference(LANGUAGE_KEY, language),
    setTheme: (theme: ThemeMode) => updatePreference(THEME_KEY, theme),
  };
}
