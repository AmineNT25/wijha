import { StyleSheet, View } from "react-native";

import type { Career } from "@/src/api/contracts";
import { careerCopy } from "@/src/data/careerCopy";
import { translate, type Language } from "@/src/i18n";
import { AppText, Card, makeProgressStyle, usePalette } from "@/src/components/Ui";

export function CareerCard({
  career,
  language,
}: {
  career: Career;
  language: Language;
}) {
  const palette = usePalette();
  const copy = careerCopy(career, language);

  return (
    <Card>
      <View style={styles.topLine}>
        <AppText language={language} style={[styles.category, { color: palette.muted }]}>
          {copy.category}
        </AppText>
        <AppText language={language} style={[styles.match, { color: palette.text }]}>
          {career.match}%
        </AppText>
      </View>
      <AppText language={language} style={styles.title}>
        {copy.title}
      </AppText>
      <AppText language={language} style={[styles.description, { color: palette.muted }]}>
        {copy.description}
      </AppText>
      <View style={[styles.progressTrack, { backgroundColor: palette.soft }]}>
        <View style={makeProgressStyle(career.match, palette.accent)} />
      </View>
      <AppText language={language} style={[styles.study, { color: palette.muted }]}>
        {career.studyYears} {translate(language, "studyYears")}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  topLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  category: {
    fontSize: 12,
    fontWeight: "600",
    flex: 1,
  },
  match: {
    fontSize: 13,
    fontWeight: "800",
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    lineHeight: 24,
  },
  description: {
    minHeight: 44,
    fontSize: 14,
    lineHeight: 21,
  },
  progressTrack: {
    height: 7,
    borderRadius: 999,
    overflow: "hidden",
  },
  study: {
    fontSize: 12,
  },
});
