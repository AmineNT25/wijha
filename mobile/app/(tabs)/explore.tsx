import { Feather } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";

import { careerApi } from "@/src/api/client";
import { careerCopy } from "@/src/data/careerCopy";
import { CareerCard } from "@/src/components/CareerCard";
import { AppText, Screen, usePalette } from "@/src/components/Ui";
import { translate } from "@/src/i18n";
import { usePreferences } from "@/src/state/preferences";

export default function ExploreScreen() {
  const language = usePreferences((state) => state.language);
  const palette = usePalette();
  const [query, setQuery] = useState("");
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
        <AppText language={language} style={{ color: palette.muted }}>
          {translate(language, "loading")}
        </AppText>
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
        <CareerCard career={career} key={career.id} language={language} />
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
});
