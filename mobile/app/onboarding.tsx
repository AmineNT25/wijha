import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { Image, Pressable, StyleSheet, View } from "react-native";

import { ActionButton, AppText, Screen, usePalette } from "@/src/components/Ui";
import { isRtl, translate, type Language } from "@/src/i18n";
import { usePreferences } from "@/src/state/preferences";
import { colors } from "@/src/theme";

const languageOptions: { code: Language; label: string }[] = [
  { code: "fr", label: "Français" },
  { code: "ar", label: "العربية" },
  { code: "en", label: "English" },
];

export default function WelcomeScreen() {
  const palette = usePalette();
  const language = usePreferences((state) => state.language);
  const setLanguage = usePreferences((state) => state.setLanguage);
  const completeOnboarding = usePreferences(
    (state) => state.setOnboardingComplete,
  );
  const start = () => {
    completeOnboarding(true);
    router.replace("/home");
  };

  return (
    <Screen
      language={language}
      contentContainerStyle={styles.content}
      scrollEnabled={false}
    >
      <View style={styles.hero}>
        <View style={[styles.logoFrame, { backgroundColor: colors.lime }]}>
          <Image
            accessibilityLabel="WIJHA — Ton parcours, notre guide"
            resizeMode="contain"
            source={require("../assets/images/wijha-logo.jpg")}
            style={styles.logo}
          />
        </View>
        <AppText language={language} style={styles.brandLabel}>
          WIJHA · AI CAREER GUIDE
        </AppText>
        <AppText language={language} style={styles.title}>
          {translate(language, "welcome")}
        </AppText>
        <AppText language={language} style={[styles.description, { color: palette.muted }]}>
          {translate(language, "introduction")}
        </AppText>
      </View>

      <View style={styles.languageSection}>
        <AppText language={language} style={styles.sectionTitle}>
          {translate(language, "chooseLanguage")}
        </AppText>
        <View style={styles.languageList}>
          {languageOptions.map((option) => {
            const selected = language === option.code;
            return (
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                key={option.code}
                onPress={() => setLanguage(option.code)}
                style={[
                  styles.languageOption,
                  {
                    borderColor: selected ? colors.navy : palette.border,
                    backgroundColor: selected ? palette.soft : palette.surface,
                  },
                  isRtl(language) && styles.rtl,
                ]}
              >
                <Feather
                  color={selected ? colors.navy : palette.muted}
                  name={selected ? "check-circle" : "circle"}
                  size={20}
                />
                <AppText language={language} style={styles.languageLabel}>
                  {option.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        <ActionButton onPress={start}>{translate(language, "getStarted")}</ActionButton>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: "space-between",
    paddingTop: 36,
    paddingBottom: 28,
  },
  hero: {
    alignItems: "center",
    gap: 12,
    paddingTop: 22,
  },
  logoFrame: {
    width: 184,
    height: 112,
    padding: 8,
    borderTopLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  logo: {
    width: "100%",
    height: "100%",
  },
  brandLabel: {
    marginTop: 14,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  title: {
    marginTop: 8,
    maxWidth: 350,
    textAlign: "center",
    fontSize: 30,
    lineHeight: 38,
    fontWeight: "800",
  },
  description: {
    maxWidth: 330,
    textAlign: "center",
    fontSize: 16,
    lineHeight: 25,
  },
  languageSection: {
    gap: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  languageList: {
    gap: 9,
  },
  languageOption: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  rtl: {
    flexDirection: "row-reverse",
  },
  languageLabel: {
    fontWeight: "600",
  },
});
