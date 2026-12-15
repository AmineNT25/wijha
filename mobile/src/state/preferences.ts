import AsyncStorage from "@react-native-async-storage/async-storage";
import { getLocales } from "expo-localization";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { Language } from "@/src/i18n";
import type { ThemeMode } from "@/src/theme";

interface PreferencesState {
  language: Language;
  theme: ThemeMode;
  onboardingComplete: boolean;
  hasHydrated: boolean;
  setLanguage: (language: Language) => void;
  setTheme: (theme: ThemeMode) => void;
  setOnboardingComplete: (complete: boolean) => void;
  setHasHydrated: (hydrated: boolean) => void;
}

function getDeviceLanguage(): Language {
  const languageCode = getLocales()[0]?.languageCode;
  if (languageCode === "ar" || languageCode === "fr") {
    return languageCode;
  }
  return "en";
}

export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      language: getDeviceLanguage(),
      theme: "light",
      onboardingComplete: false,
      hasHydrated: false,
      setLanguage: (language) => set({ language }),
      setTheme: (theme) => set({ theme }),
      setOnboardingComplete: (onboardingComplete) =>
        set({ onboardingComplete }),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
    }),
    {
      name: "wijha-preferences",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        language: state.language,
        theme: state.theme,
        onboardingComplete: state.onboardingComplete,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
