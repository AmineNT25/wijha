import { Feather } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { careerApi } from "@/src/api/client";
import type { Career } from "@/src/api/contracts";
import { careerCopy } from "@/src/data/careerCopy";
import { CareerCard } from "@/src/components/CareerCard";
import {
  ActionButton,
  AppText,
  Card,
  Screen,
  usePalette,
} from "@/src/components/Ui";
import { translate } from "@/src/i18n";
import { usePreferences } from "@/src/state/preferences";
import { WijhaLoader } from "@/src/components/WijhaLoader";

export default function ExploreScreen() {
  const language = usePreferences((state) => state.language);
  const palette = usePalette();
  const [query, setQuery] = useState("");
  const [selectedCareer, setSelectedCareer] = useState<Career | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const dashboard = useQuery({
    queryKey: ["dashboard"],
    queryFn: careerApi.getDashboard,
  });

  const filteredCareers = useMemo(
    () =>
      (dashboard.data?.data.careers ?? []).filter((career) =>
        `${careerCopy(career, language).title} ${careerCopy(career, language).category}`
          .toLocaleLowerCase()
          .includes(query.trim().toLocaleLowerCase()),
      ),
    [dashboard.data?.data.careers, language, query],
  );

  if (selectedCareer) {
    const career = careerCopy(selectedCareer, language);
    return (
      <Screen language={language}>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setSelectedCareer(null);
            setIsFavorite(false);
          }}
          style={styles.backButton}
        >
          <Feather color={palette.text} name="arrow-left" size={17} />
          <AppText language={language} style={styles.backText}>
            {language === "fr" ? "Retour" : language === "ar" ? "رجوع" : "Back"}
          </AppText>
        </Pressable>
        <View style={styles.heading}>
          <AppText language={language} style={styles.title}>
            {career.title}
          </AppText>
          <AppText language={language} style={[styles.subtitle, { color: palette.muted }]}>
            {career.category}
          </AppText>
        </View>
        <Card style={styles.matchCard}>
          <AppText language={language} style={[styles.matchLabel, { color: palette.muted }]}>
            {language === "fr" ? "Meilleure compatibilité" : language === "ar" ? "أفضل توافق" : "Best match"}
          </AppText>
          <AppText language={language} style={styles.matchValue}>
            {selectedCareer.match}%
          </AppText>
          <View style={[styles.progressTrack, { backgroundColor: palette.soft }]}>
            <View style={[styles.matchProgress, { width: `${selectedCareer.match}%`, backgroundColor: palette.text }]} />
          </View>
        </Card>
        <Card>
          <AppText language={language} style={styles.detailHeading}>
            {language === "fr" ? "Pourquoi ce métier te correspond" : language === "ar" ? "لماذا تناسبك هذه المهنة" : "Why it may fit you"}
          </AppText>
          <AppText language={language} style={[styles.subtitle, { color: palette.muted }]}>
            {career.description}
          </AppText>
        </Card>
        <Card>
          <AppText language={language} style={styles.detailHeading}>
            {language === "fr" ? "Parcours conseillé" : language === "ar" ? "المسار المقترح" : "Suggested pathway"}
          </AppText>
          {[
            language === "fr" ? "Baccalauréat" : language === "ar" ? "الثانوية" : "High school",
            language === "fr" ? "Études supérieures spécialisées" : language === "ar" ? "دراسات عليا متخصصة" : "Specialized higher education",
            `${selectedCareer.studyYears} ${translate(language, "studyYears")}`,
          ].map((step, index) => (
            <View key={step} style={styles.pathStep}>
              <AppText language={language} style={[styles.stepNumber, { color: palette.orange }]}>
                0{index + 1}
              </AppText>
              <AppText language={language} style={styles.stepText}>{step}</AppText>
            </View>
          ))}
        </Card>
        <ActionButton
          onPress={() => setIsFavorite((value) => !value)}
          variant={isFavorite ? "primary" : "secondary"}
        >
          {isFavorite
            ? language === "fr" ? "Ajouté aux favoris" : language === "ar" ? "أضيف إلى المفضلة" : "Added to favorites"
            : language === "fr" ? "Ajouter aux favoris" : language === "ar" ? "أضف إلى المفضلة" : "Add to favorites"}
        </ActionButton>
      </Screen>
    );
  }

  return (
    <Screen language={language}>
      <View style={styles.heading}>
        <AppText language={language} style={styles.title}>
          {translate(language, "exploreCareers")}
        </AppText>
        <AppText language={language} style={[styles.subtitle, { color: palette.muted }]}>
          {translate(language, "suggestionsOnly")}
        </AppText>
      </View>
      <View style={[styles.search, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <Feather color={palette.muted} name="search" size={18} />
        <TextInput
          accessibilityLabel={translate(language, "searchCareers")}
          onChangeText={setQuery}
          placeholder={translate(language, "searchCareers")}
          placeholderTextColor={palette.muted}
          returnKeyType="search"
          style={[styles.searchInput, { color: palette.text }]}
          value={query}
        />
      </View>
      <AppText language={language} style={[styles.preview, { color: palette.muted }]}>
        {translate(language, "preview")}
      </AppText>
      {dashboard.isPending && (
        <View style={{ alignItems: "center", paddingVertical: 24 }}>
          <WijhaLoader size={82} />
        </View>
      )}
      {dashboard.isError && (
        <AppText language={language} style={{ color: palette.orange }}>
          {dashboard.error.message}
        </AppText>
      )}
      {filteredCareers.length === 0 && (
        <AppText language={language} style={{ color: palette.muted }}>
          {translate(language, "emptyCareers")}
        </AppText>
      )}
      {filteredCareers.map((career) => (
        <CareerCard
          career={career}
          key={career.id}
          language={language}
          onSelect={setSelectedCareer}
        />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: {
    gap: 5,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 20,
  },
  search: {
    height: 50,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  searchInput: {
    flex: 1,
    minHeight: 44,
    fontSize: 14,
  },
  preview: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  backButton: {
    minHeight: 34,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  backText: {
    fontSize: 13,
    fontWeight: "700",
  },
  matchCard: {
    gap: 7,
  },
  matchLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  matchValue: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "900",
  },
  progressTrack: {
    height: 8,
    overflow: "hidden",
    borderRadius: 999,
  },
  matchProgress: {
    height: "100%",
    borderRadius: 999,
  },
  detailHeading: {
    fontSize: 16,
    fontWeight: "800",
  },
  pathStep: {
    minHeight: 34,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  stepNumber: {
    fontSize: 11,
    fontWeight: "800",
  },
  stepText: {
    flex: 1,
    fontSize: 13,
  },
});
