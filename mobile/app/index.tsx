import { router } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { AppText, usePalette } from "@/src/components/Ui";
import { translate } from "@/src/i18n";
import { usePreferences } from "@/src/state/preferences";

export default function IndexRoute() {
  const language = usePreferences((state) => state.language);
  const hasHydrated = usePreferences((state) => state.hasHydrated);
  const onboardingComplete = usePreferences(
    (state) => state.onboardingComplete,
  );
  const palette = usePalette();

  useEffect(() => {
    if (hasHydrated) {
      router.replace(onboardingComplete ? "/home" : "/onboarding");
    }
  }, [hasHydrated, onboardingComplete]);

  return (
    <View style={[styles.loading, { backgroundColor: palette.background }]}>
      <ActivityIndicator color={palette.text} />
      <AppText language={language}>{translate(language, "loading")}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
});
